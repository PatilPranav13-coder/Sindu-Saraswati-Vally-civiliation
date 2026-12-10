'use strict';

const modelCameras=new WeakMap();
const cameraIdleDelay=3000;
const idleDegreesPerMillisecond=.006;

function modelCameraExtras(id) {
  return '<label>Zoom<input id="'+id+'Zoom" type="range" min=".5" max="2" step=".05" value="1"></label>'+
    modelOrbitButton(id+'Orbit');
}

function modelOrbitButton(id) {
  return '<button type="button" class="model-orbit" id="'+id+'" aria-pressed="false">Auto-rotate</button>';
}

function bindIdleCamera(canvas,{yaw,zoom,orbit,pitch,draw}) {
  const events=new AbortController();
  const options={signal:events.signal};
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const held=new Set();
  let rotating=!reduced.matches, visible=false, timer=null, lastTick=null, angle=+yaw.value;
  let pinchZoom=+zoom.value, lastInput=performance.now();

  const setButton=()=>orbit.setAttribute('aria-pressed',String(rotating));
  const cancel=()=>{clearTimeout(timer);timer=null;};
  const queue=delay=>{cancel();timer=setTimeout(tick,delay);};
  const touch=()=>{
    lastInput=performance.now();
    lastTick=null;
    angle=+yaw.value;
    pinchZoom=+zoom.value;
    if(!held.size)queue(cameraIdleDelay);
  };
  const tick=()=>{
    timer=null;
    if(held.size || document.hidden)return;
    const now=performance.now(), remaining=cameraIdleDelay-(now-lastInput);
    if(remaining>0){queue(remaining);return;}
    let changed=+zoom.value!==1;
    if(changed)zoom.value=1;
    pinchZoom=+zoom.value;
    if(rotating && visible) {
      angle=rotationAfterDrag(angle,(lastTick===null?0:Math.min(120,now-lastTick))*idleDegreesPerMillisecond);
      lastTick=now;
      yaw.value=Math.round(angle*10)/10;
      changed=true;
      queue(45);
    } else lastTick=null;
    if(changed)draw();
  };
  const activity=e=>{
    held.add(e.pointerId);
    touch();
    cancel();
  };
  const release=e=>{
    if(held.delete(e.pointerId))touch();
  };
  const sliders=[yaw,zoom,pitch].filter(Boolean);
  for(const element of [canvas,...sliders])element.addEventListener('pointerdown',activity,options);
  for(const slider of sliders) {
    slider.addEventListener('input',()=>{touch();draw();},options);
    slider.addEventListener('keydown',touch,options);
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(name,release,options);
  window.addEventListener('blur',()=>{held.clear();touch();},options);
  document.addEventListener('visibilitychange',()=>{lastTick=null;if(!document.hidden)queue(0);},options);
  orbit.addEventListener('click',()=>{
    rotating=!rotating;
    setButton();
    touch();
  },options);
  reduced.addEventListener('change',e=>{rotating=!e.matches;setButton();touch();},options);

  const observer=new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    lastTick=null;
    if(!held.size)queue(0);
  });
  observer.observe(canvas);
  setButton();
  queue(cameraIdleDelay);
  const camera={
    zoom,touch,
    pinch(factor) {
      pinchZoom=Math.max(+zoom.min,Math.min(+zoom.max,pinchZoom*factor));
      const previous=zoom.value;
      zoom.value=pinchZoom;
      if(zoom.value!==previous)draw();
    },
    cleanup() {
      cancel();
      observer.disconnect();
      events.abort();
      modelCameras.delete(canvas);
    }
  };
  modelCameras.set(canvas,camera);
  return camera;
}
