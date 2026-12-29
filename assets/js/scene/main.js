import * as THREE from 'three';
import { createStage } from './stage.js';
import { createRobot } from './robot.js';
import { createStations } from './stations.js';
import { createTimeline } from './animation.js';
import { createEffects } from './effects.js';

const host=document.getElementById('robotScene'),canvas=document.getElementById('robotCanvas');
if(host&&canvas){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const touch=matchMedia('(pointer: coarse)').matches;const hint=document.getElementById('robotHint');if(touch&&hint)hint.textContent='Tap an object to open that section.';
 let renderer;
 function fallback(){canvas.hidden=true;host.classList.add('loaded','ready','fallback');document.getElementById('sceneLoading')?.remove();document.getElementById('skipRobotIntro')?.remove();document.getElementById('replayRobotIntro')?.remove();}
 try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){fallback();}
 if(renderer){
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.88;renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  let quality={shadows:true,particles:44,pixelRatio:Math.min(devicePixelRatio||1,innerWidth<700?1.5:2)};
  const scene=new THREE.Scene();scene.background=new THREE.Color('#04141b');scene.fog=new THREE.FogExp2('#04141b',.025);
  const camera=new THREE.PerspectiveCamera(34,1,.1,100);camera.position.set(0,6.3,17.4);camera.lookAt(0,2.1,0);
  const stage=createStage(THREE,scene),robot=createRobot(THREE,scene),stations=createStations(THREE,scene,camera,host,stage.stations),effects=createEffects(THREE,scene,stage.deck,camera);
  const timeline=createTimeline({robot,stage,effects,reduced});
  const pointer=new THREE.Vector2(),raycaster=new THREE.Raycaster();let last=0,elapsed=0,done=reduced,rendering=true,heroVisible=true,sampleFrames=0,sampleStart=performance.now(),slow=0;
  const params=new URLSearchParams(location.search),freeze=params.has('t')&&Number.isFinite(Number(params.get('t'))),freezeAt=Math.max(0,Math.min(7,Number(params.get('t'))||0));
  const resize=()=>{const w=host.clientWidth,h=host.clientHeight;const phone=w<600;camera.aspect=w/Math.max(1,h);camera.fov=phone?48:34;camera.position.z=phone?23:17.4;camera.position.y=phone?7.5:6.3;camera.lookAt(0,2.1,0);camera.updateProjectionMatrix();effects.setCameraBase();renderer.setPixelRatio(quality.pixelRatio);renderer.setSize(w,h,false);stations.layout();};
  function finish(){done=true;host.classList.add('ready','stations-revealed','name-revealed');document.getElementById('skipRobotIntro').hidden=true;document.getElementById('replayRobotIntro').hidden=!!reduced;try{sessionStorage.setItem('robotIntroPlayed','1');}catch(e){}}
  function skip(){timeline.skip();finish();}
  document.getElementById('skipRobotIntro')?.addEventListener('click',skip);
  document.getElementById('replayRobotIntro')?.addEventListener('click',()=>{played=false;done=false;timeline.replay();host.classList.remove('ready','stations-revealed','name-revealed');document.getElementById('skipRobotIntro').hidden=false;document.getElementById('replayRobotIntro').hidden=true;});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!done)skip();else stations.close();}});
  window.addEventListener('scroll',()=>{if(!done)skip();},{passive:true,once:true});
  window.addEventListener('pointerdown',e=>{if(!done&&!e.target.closest('.robot-actions'))skip();},{passive:true});
  host.addEventListener('pointermove',e=>{if(e.target.closest('.robot-copy,.robot-actions,.station-labels,.section-panel'))return;const r=host.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));raycaster.setFromCamera(pointer,camera);stations.hitTest(raycaster);});
  host.addEventListener('pointerdown',e=>{if(e.target===canvas){const r=host.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-((e.clientY-r.top)/r.height*2-1));raycaster.setFromCamera(pointer,camera);}});
  host.addEventListener('click',e=>{if(e.target===canvas&&!stations.hitTest(raycaster))stations.close();});
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();rendering=false;fallback();});
  window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{rendering=heroVisible&&!document.hidden;});
  const observer=new IntersectionObserver(es=>{heroVisible=es[0].isIntersecting;rendering=heroVisible&&!document.hidden;});observer.observe(host);
  let played=false;try{played=sessionStorage.getItem('robotIntroPlayed')==='1';}catch(e){}
  if(reduced)timeline.skip();
  else if(freeze)timeline.seek(freezeAt);
  else if(played)timeline.skip();
  resize();
  const forcedOpen=params.get('open');if(forcedOpen)stations.open(forcedOpen);
  if(reduced||(played&&!freeze)||(freeze&&freezeAt>=7)){finish();}else if(!freeze){document.getElementById('skipRobotIntro').hidden=false;}if(freeze&&freezeAt>=6)host.classList.add('stations-revealed');if(freeze&&freezeAt>=6.65)host.classList.add('name-revealed');
  host.classList.add('loaded');
  function animate(now){requestAnimationFrame(animate);if(!rendering)return;const dt=Math.min((now-(last||now))/1000,.04);last=now;elapsed+=dt;
   if(!reduced&&!freeze&&!done){if(timeline.update(dt))finish();}
   else if(freeze)timeline.seek(freezeAt);
   if(!freeze&&!done&&timeline.time>=6)host.classList.add('stations-revealed');if(!freeze&&!done&&timeline.time>=6.65)host.classList.add('name-revealed');
   if(!freeze&&!reduced)robot.update(dt,pointer,done,stations.active,true);stations.update(done);if(!freeze&&!reduced)effects.update(dt,elapsed,done);if(done&&!freeze&&!reduced){camera.position.x+=(pointer.x*.22-camera.position.x)*Math.min(1,dt*.8);camera.position.y+=((innerWidth<600?7.5:6.3)+pointer.y*.12-camera.position.y)*Math.min(1,dt*.8);camera.lookAt(0,2.1,0);}renderer.render(scene,camera);
   sampleFrames++;if(sampleFrames>=90){const fps=sampleFrames*1000/Math.max(1,now-sampleStart);sampleFrames=0;sampleStart=now;if(fps<30)slow++;else slow=0;if(slow>=2){if(quality.shadows){quality.shadows=false;renderer.shadowMap.enabled=false;}else if(quality.particles>10){quality.particles=Math.max(10,Math.floor(quality.particles*.65));effects.setCount(quality.particles);}else if(quality.pixelRatio>.75){quality.pixelRatio=Math.max(.75,quality.pixelRatio*.85);renderer.setPixelRatio(quality.pixelRatio);}slow=0;}}
  }
  animate(0);
 }
}
