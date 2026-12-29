export function createStations(T,scene,camera,host,stationData){
 const labels=[...document.querySelectorAll('[data-section]')],rayObjects=stationData.map(s=>s.object),rayNames=stationData.map(s=>s.name),raycaster=new T.Raycaster();let active=null,layoutPoints=[];
 const targetIds={experience:'work',projects:'projects',skills:'stack',education:'stack',certification:'certification',contact:'contact'};
 function panelHtml(key){
  const source=document.getElementById(targetIds[key]);if(!source)return '<h2>Section</h2>';
  const box=document.createElement('div');
  if(key==='experience'){box.append(source.querySelector('.sect-head').cloneNode(true));source.querySelectorAll('.tl-item').forEach(item=>{const c=item.cloneNode(true);c.querySelectorAll('.bullets li:nth-child(n+3)').forEach(n=>n.remove());c.querySelectorAll('.tl-marker').forEach(n=>n.remove());box.append(c);});}
  else if(key==='projects'){box.append(source.querySelector('.sect-head').cloneNode(true));source.querySelectorAll('.feature-copy,.card').forEach(n=>box.append(n.cloneNode(true)));}
  else if(key==='skills'){box.append(source.querySelector('.sect-head').cloneNode(true));source.querySelectorAll('.layer,.edu').forEach(n=>box.append(n.cloneNode(true)));}
  else if(key==='education'){box.append(source.querySelector('.edu').cloneNode(true));}
  else if(key==='certification'){box.append(source.querySelector('#certification').cloneNode(true));}
  else if(key==='contact'){box.append(source.querySelector('.contact-box>h2').cloneNode(true));box.append(source.querySelector('.contact-rows').cloneNode(true));}
  box.querySelectorAll('[data-reveal],svg,button').forEach(n=>{n.removeAttribute('data-reveal');if(n.tagName==='BUTTON')n.remove();});
  const title=key.charAt(0).toUpperCase()+key.slice(1);
  return '<h2>'+title+'</h2>'+box.innerHTML+'<a class="panel-more" href="#'+targetIds[key]+'">View full '+title+' section →</a>';
 }
 function open(key){const item=stationData.find(s=>s.name===key);if(!item)return;active=item;document.getElementById('panelContent').innerHTML=panelHtml(key);document.getElementById('sectionPanel').hidden=false;labels.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===key)));item.object.scale.setScalar(1.18);}
 function close(){active=null;document.getElementById('sectionPanel').hidden=true;labels.forEach(b=>b.removeAttribute('aria-pressed'));}
 labels.forEach(b=>{const go=()=>open(b.dataset.section);b.addEventListener('click',go);b.addEventListener('focus',go);b.addEventListener('mouseenter',go);});
 document.getElementById('closePanel')?.addEventListener('click',close);
 document.addEventListener('pointerdown',e=>{if(!active||e.pointerType!=='touch')return;if(!host.contains(e.target)){close();return;}if(e.target===document.getElementById('robotCanvas')||e.target.closest('.station-labels,.section-panel'))return;close();});
 function layout(){const w=host.clientWidth,h=host.clientHeight;layoutPoints=stationData.map(s=>s.position.clone().project(camera));labels.forEach((b,i)=>{const p=layoutPoints[i];b.style.left=((p.x*.5+.5)*w)+'px';b.style.top=((-p.y*.5+.5)*h)+'px';});}
 function hitTest(rc){let hits=rc.intersectObjects(rayObjects,true);if(hits.length){const found=rayObjects.findIndex(o=>{let p=hits[0].object;while(p){if(p===o)return true;p=p.parent;}return false;});if(found>=0){open(rayNames[found]);return true;}}return false;}
 function update(){stationData.forEach(s=>{const selected=active===s,goal=selected?1.18:1,targetY=selected?1.58:1.24;s.object.scale.x+=(goal-s.object.scale.x)*.1;s.object.scale.y+=(goal-s.object.scale.y)*.1;s.object.scale.z+=(goal-s.object.scale.z)*.1;s.object.position.y+=(targetY-s.object.position.y)*.1;if(selected){s.object.rotation.y+=.006;s.ring.material.emissiveIntensity=2.8;}else{s.ring.material.emissiveIntensity=.9;}s.position.set(s.group.position.x,s.group.position.y+s.object.position.y,s.group.position.z);});layoutPoints=stationData.map(s=>s.position.clone().project(camera));labels.forEach((b,i)=>{const p=layoutPoints[i];b.style.left=((p.x*.5+.5)*host.clientWidth)+'px';b.style.top=((-p.y*.5+.5)*host.clientHeight)+'px';});}
 const q=new URLSearchParams(location.search).get('open');if(q)open(q);
 return {open,close,layout,update,hitTest,get active(){return active;}};
}