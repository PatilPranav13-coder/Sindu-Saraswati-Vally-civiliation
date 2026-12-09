'use strict';

const basinStudies=new WeakMap();
const waterPressurePerMetre=9.81;
const engineeringNumber=new Intl.NumberFormat(undefined,{maximumFractionDigits:2});

function basinEngineeringControls(id) {
  return '<details class="basin-engineering" id="'+id+'" hidden><summary>Engineering view</summary>'+
    '<div class="basin-engineering-controls">'+
    '<label>Water level <output data-level>50%</output><input type="range" min="0" max="100" step="5" value="50"></label>'+
    '<label><input type="checkbox" checked> Show wall cutaway</label></div>'+
    '<dl data-basin-results></dl>'+
    '<p class="canvas-note">Estimates use the schematic geometry and fresh water. Capacity subtracts submerged stairs. Pressure is shown at the basin floor.</p></details>';
}

function bindBasinEngineering(canvas,panel,draw) {
  if(!panel)return;
  const level=panel.querySelector('input[type=range]');
  const cutaway=panel.querySelector('input[type=checkbox]');
  basinStudies.set(canvas,{
    panel,level,cutaway,levelText:panel.querySelector('[data-level]'),
    results:panel.querySelector('[data-basin-results]')
  });
  panel.addEventListener('toggle',draw);
  level.addEventListener('input',draw);
  cutaway.addEventListener('change',draw);
}

function basinMetrics(boxes,pool,percent) {
  const depth=pool.rimHeight*Math.max(0,Math.min(100,percent))/100;
  const occupied=boxes.reduce((sum,part)=>{
    if(part.basinId!==pool.basinId || part.basinPart!=='step')return sum;
    return sum+part.w*part.d*Math.min(depth,part.h);
  },0);
  return {depth,volume:pool.w*pool.d*depth-occupied,pressure:waterPressurePerMetre*depth};
}

function basinStudyGeometry(boxes,percent,cutaway) {
  return boxes.flatMap(box=>{
    if(cutaway && box.basinPart==='cutaway')return [];
    if(!box.pool)return [box];
    if(percent===0)return [];
    return [{...box,h:box.rimHeight*percent/100}];
  });
}

function basinStudyBoxes(canvas,boxes,key) {
  const study=basinStudies.get(canvas);
  if(!study)return boxes;
  const {panel,level,cutaway,levelText,results}=study;
  if(study.key!==key) {
    study.key=key;
    study.pools=boxes?.filter(box=>box.pool)||[];
    study.variant=null;
    panel.hidden=!study.pools.length;
    panel.open=false;
    level.value=50;
    cutaway.checked=true;
  }
  if(panel.hidden || !panel.open)return boxes;

  const percent=+level.value;
  if(study.variant?.percent!==percent || study.variant.cutaway!==cutaway.checked) {
    levelText.textContent=percent+'%';
    results.innerHTML=study.pools.map((pool,index)=>{
      const {depth,volume,pressure}=basinMetrics(boxes,pool,percent);
      const f=value=>engineeringNumber.format(value);
      return '<div><dt>Basin '+(index+1)+' · '+f(pool.w)+' × '+f(pool.d)+' m</dt>'+
        '<dd>'+f(depth)+' m depth · '+f(volume)+' m³ water · '+f(pressure)+' kPa at floor</dd></div>';
    }).join('');
    study.variant={percent,cutaway:cutaway.checked,boxes:basinStudyGeometry(boxes,percent,cutaway.checked)};
  }
  return study.variant.boxes;
}
