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
  else if(key==='certification'){box.append(source.cloneNode(true));}
  else if(key==='contact'){box.append(source.querySelector('.contact-box>h2').cloneNode(true));box.append(source.querySelector('.contact-rows').cloneNode(true));}
  box.querySelectorAll('[data-reveal],svg,button').forEach(n=>{n.removeAttribute('data-reveal');if(n.tagName==='BUTTON')n.remove();});
  const title=key.charAt(0).toUpperCase()+key.slice(1);
  return '<h2>'+title+'</h2>'+box.innerHTML+'<a class="panel-more" href="#'+targetIds[key]+'">View full '+title+' section →</a>';
 }
 function open(key){const item=stationData.find(s=>s.name===key);if(!item)return;if(active&&active!==item)active.object.scale.setScalar(1);active=item;document.getElementById('panelContent').innerHTML=panelHtml(key);document.getElementById('sectionPanel').hidden=false;labels.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===key)));item.object.scale.setScalar(1.18);}
 function close(){if(active)active.object.scale.setScalar(1);active=null;document.getElementById('sectionPanel').hidden=true;labels.forEach(b=>b.removeAttribute('aria-pressed'));}
 labels.forEach(b=>{const go=()=>open(b.dataset.section);b.addEventListener('click',go);b.addEventListener('focus',go);b.addEventListener('mouseenter',go);});
 document.getElementById('closePanel')?.addEventListener('click',close);
 host.addEventListener('pointerdown',e=>{if(e.target===host&&!e.target.closest('.section-panel'))close();});
 function layout(){const w=host.clientWidth,h=host.clientHeight,scale=w<600?.62:1;stationData.forEach(s=>{s.group.position.x=s.basePosition.x*scale;s.group.position.z=s.basePosition.z*scale;s.position.set(s.group.position.x,1.24,s.group.position.z);});layoutPoints=stationData.map(s=>s.position.clone().project(camera));labels.forEach((b,i)=>{const p=layoutPoints[i];b.style.left=((p.x*.5+.5)*w)+'px';b.style.top=((-p.y*.5+.5)*h)+'px';});}
 function hitTest(rc){let hits=rc.intersectObjects(rayObjects,true);if(hits.length){const found=rayObjects.findIndex(o=>{let p=hits[0].object;while(p){if(p===o)return true;p=p.parent;}return false;});if(found>=0){open(rayNames[found]);return true;}}return false;}
 function update(){layoutPoints=stationData.map(s=>s.position.clone().project(camera));labels.forEach((b,i)=>{const p=layoutPoints[i];b.style.left=((p.x*.5+.5)*host.clientWidth)+'px';b.style.top=((-p.y*.5+.5)*host.clientHeight)+'px';});}
 const q=new URLSearchParams(location.search).get('open');if(q)open(q);
 return {open,close,layout,update,hitTest,get active(){return active;}};
}