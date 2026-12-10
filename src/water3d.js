'use strict';

const waterViews=new WeakMap();
const rippleDuration=2.5;

function waterControls(id) {
  return '<div id="'+id+'" class="water-controls" hidden><p class="canvas-note">Tap or click the water to make ripples.</p><button type="button">Make ripples</button></div>';
}

function bindWaterView(canvas,controls,draw,requestDraw) {
  const button=controls?.querySelector('button');
  const view={controls,button,ripples:[],surface:null};
  waterViews.set(canvas,view);
  let frame=null;
  const schedule=requestDraw||(()=>{
    if(frame!==null)return;
    frame=requestAnimationFrame(()=>{
      frame=null;
      draw();
      if(waterIsMoving(canvas))schedule();
    });
  });
  const splash=point=>{
    if(!point)return;
    view.ripples.push({...point,start:performance.now()});
    if(view.ripples.length>4)view.ripples.shift();
    schedule();
  };
  button?.addEventListener('click',()=>{
    modelCameras.get(canvas)?.touch();
    // Aim at the middle of the visible water, even when walls occlude the basin center.
    const {surface}=view;
    if(!surface)return;
    const {height}=surface;
    const middle=Math.floor(height/2);
    for(let offset=0;offset<=middle;offset++) {
      const point=nearestWaterOnRow(surface,middle+offset)||
        (offset>0?nearestWaterOnRow(surface,middle-offset):null);
      if(point){splash(point);return;}
    }
  });
  return {
    tap(event) {
      const {surface}=view;
      if(!surface)return;
      const rect=canvas.getBoundingClientRect();
      const x=Math.floor((event.clientX-rect.left)*surface.width/rect.width);
      const y=Math.floor((event.clientY-rect.top)*surface.height/rect.height);
      splash(waterPoint(surface,x,y));
    },
    cleanup() {
      if(frame!==null)cancelAnimationFrame(frame);
      waterViews.delete(canvas);
    }
  };
}

function nearestWaterOnRow(surface,y) {
  if(y<0 || y>=surface.height)return null;
  const middle=Math.floor(surface.width/2);
  for(let offset=0;offset<=middle;offset++) {
    const point=waterPoint(surface,middle+offset,y)||
      (offset>0?waterPoint(surface,middle-offset,y):null);
    if(point)return point;
  }
  return null;
}

function waterPoint(surface,x,y) {
  const {width,height,owners,depth,modelX,modelY}=surface;
  if(x<0 || y<0 || x>=width || y>=height)return null;
  const index=y*width+x, pool=owners[index];
  if(!pool)return null;
  const z=depth[index];
  return {pool,x:modelX(x,y,z),y:modelY(x,y,z)};
}

function clearWaterRipples(canvas) {
  const view=waterViews.get(canvas);
  if(view)view.ripples.length=0;
}

function waterIsMoving(canvas) {
  return Boolean(waterViews.get(canvas)?.ripples.length);
}

function beginWaterFrame(canvas,mesh,depth,axes,originX,originY,sx,sy) {
  const view=waterViews.get(canvas);
  if(!view)return null;
  if(view.mesh!==mesh) {
    view.mesh=mesh;
    view.ripples.length=0;
    view.surface=null;
    if(view.controls)view.controls.hidden=!mesh.pools?.length;
  }
  if(!mesh.pools?.length)return null;
  const [right,down,towardViewer]=axes;
  const modelCoordinate=i=>{
    const u=right[i]/sx, v=down[i]/sy, w=towardViewer[i];
    const offset=(.5-originX)*u+(.5-originY)*v;
    return (x,y,z)=>u*x+v*y+w*z+offset;
  };
  const owners=new Uint8Array(depth.length);
  view.surface={
    owners,depth,width:canvas.width,height:canvas.height,
    modelX:modelCoordinate(0),modelY:modelCoordinate(1)
  };
  return owners;
}

function waterWaveSources(ripple,pool,age) {
  const length=Math.max(pool.right-pool.left,pool.back-pool.front);
  const wavelength=Math.min(pool.right-pool.left,pool.back-pool.front)*.16;
  const radius=age*length*.67;
  const strength=Math.min(1,age*13)*Math.exp(-age*1.05)*(1-age/rippleDuration);
  const {x,y}=ripple;
  return [
    [x,y,1],[2*pool.left-x,y,.45],[2*pool.right-x,y,.45],
    [x,2*pool.front-y,.45],[x,2*pool.back-y,.45]
  ].map(([x,y,reflection])=>({
    x,y,radius,wavelength,strength:strength*reflection,
    inner:Math.max(0,radius-2.4*wavelength)**2
  }));
}

function waterWaveSlope(waves,x,y) {
  let slope=0;
  for(const {x:sx,y:sy,inner,radius,wavelength,strength} of waves) {
    const dx=x-sx, dy=y-sy, squared=dx*dx+dy*dy;
    if(squared<inner || squared>=radius*radius)continue;
    const distance=Math.sqrt(squared);
    const trail=(radius-distance)/wavelength;
    const envelope=Math.sin(Math.PI*trail/2.4);
    const lightDirection=(-.65*dx+.76*dy)/Math.max(distance,wavelength*.15);
    slope+=Math.sin(2*Math.PI*trail)*envelope*strength*(.65+.35*lightDirection);
  }
  return slope;
}

function paintWaterRipples(canvas,image,time) {
  const view=waterViews.get(canvas);
  if(!view?.surface)return;
  if(view.button)view.button.disabled=!view.surface.owners.some(owner=>owner>0);
  if(!view.ripples.length)return;
  view.ripples=view.ripples.filter(ripple=>(time-ripple.start)/1000<rippleDuration);
  if(!view.ripples.length)return;
  const wavesByPool=new Map();
  for(const ripple of view.ripples) {
    const pool=view.mesh.pools[ripple.pool-1];
    const waves=wavesByPool.get(ripple.pool)||[];
    waves.push(...waterWaveSources(ripple,pool,Math.max(0,(time-ripple.start)/1000)));
    wavesByPool.set(ripple.pool,waves);
  }
  const {owners,depth,modelX,modelY,width}=view.surface;
  for(let i=0;i<owners.length;i++) {
    if(!owners[i])continue;
    const waves=wavesByPool.get(owners[i]);
    if(!waves)continue;
    const x=i%width, y=Math.floor(i/width), z=depth[i];
    const shade=Math.max(-1,Math.min(1,waterWaveSlope(waves,modelX(x,y,z),modelY(x,y,z))));
    const offset=i*4;
    image.data[offset]+=108*shade;
    image.data[offset+1]+=125*shade;
    image.data[offset+2]+=138*shade;
  }
}
