export function createStations(T,scene,camera,host,stationData){
 const labels=[...document.querySelectorAll('[data-section]')],rayObjects=stationData.map(s=>s.object),rayNames=stationData.map(s=>s.name),raycaster=new T.Raycaster();
 let active=null,layoutPoints=[];
 const targetIds={experience:'work',projects:'projects',skills:'stack',education:'stack',certification:'certification',contact:'contact'};
 function panelHtml(key){
  const title=key.charAt(0).toUpperCase()+key.slice(1),box=document.createElement('div');
  if(key==='experience'){
   document.querySelectorAll('#work .tl-item').forEach(item=>{const c=item.cloneNode(true);c.querySelectorAll('.bullets li:nth-child(n+3)').forEach(n=>n.remove());c.querySelectorAll('.tl-marker').forEach(n=>n.remove());box.append(c);});
  }else if(key==='projects'){
   document.querySelectorAll('#projects .feature-copy,#projects .card').forEach(n=>box.append(n.cloneNode(true)));
  }else if(key==='skills'){
   document.querySelectorAll('#stack .layer').forEach(n=>box.append(n.cloneNode(true)));
  }else if(key==='education'){
   const source=document.querySelector('#stack .edu:not(.certification)');if(source)box.append(source.cloneNode(true));
  }else if(key==='certification'){
   const source=document.getElementById('certification');if(source)box.append(source.cloneNode(true));
  }else if(key==='contact'){
   const heading=document.querySelector('#contact .contact-box>h2'),rows=document.querySelector('#contact .contact-rows');
   if(heading)box.append(heading.cloneNode(true));if(rows)box.append(rows.cloneNode(true));
  }
  box.querySelectorAll('[data-reveal]').forEach(n=>n.removeAttribute('data-reveal'));
  box.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
  box.querySelectorAll('button').forEach(n=>n.remove());
  return '<h2>'+title+'</h2>'+box.innerHTML+'<a class="panel-more" href="#'+targetIds[key]+'">View full '+title.toLowerCase()+' section →</a>';
 }
 function open(key){
  const item=stationData.find(s=>s.name===key);if(!item||active===item)return;active=item;
  document.getElementById('panelContent').innerHTML=panelHtml(key);
  document.getElementById('sectionPanel').hidden=false;
  labels.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.section===key)));
 }
 function close(){active=null;document.getElementById('sectionPanel').hidden=true;labels.forEach(b=>b.removeAttribute('aria-pressed'));}
 labels.forEach(b=>{const go=()=>open(b.dataset.section);b.addEventListener('click',go);b.addEventListener('focus',go);b.addEventListener('mouseenter',go);});
 document.getElementById('closePanel')?.addEventListener('click',close);
 document.addEventListener('pointerdown',e=>{
  if(!active||e.pointerType!=='touch')return;
  if(!host.contains(e.target)){close();return;}
  if(e.target===document.getElementById('robotCanvas')||e.target.closest('.station-labels,.section-panel'))return;
  close();
 });
 function placeLabels(){
  const w=host.clientWidth,h=host.clientHeight;layoutPoints=stationData.map(s=>s.position.clone().project(camera));
  labels.forEach((b,i)=>{const p=layoutPoints[i];b.style.left=((p.x*.5+.5)*w)+'px';b.style.top=((-p.y*.5+.5)*h)+'px';});
 }
 function layout(){
  const mobile=host.clientWidth<600,scale=mobile?.55:1;
  stationData.forEach(s=>{s.group.position.x=s.basePosition.x*scale;s.group.position.z=s.basePosition.z*scale;s.position.set(s.group.position.x,s.group.position.y+s.object.position.y,s.group.position.z);});
  placeLabels();
 }
 function hitTest(rc){
  const hits=rc.intersectObjects(rayObjects,true);if(!hits.length)return false;
  let node=hits[0].object,found=-1;while(node&&found<0){found=rayObjects.indexOf(node);node=node.parent;}
  if(found>=0){open(rayNames[found]);return true;}return false;
 }
 function update(landed){
  stationData.forEach(s=>{
   const selected=active===s,goal=selected?1.18:1,targetY=selected?1.58:1.24;
   s.object.scale.x+=(goal-s.object.scale.x)*.1;s.object.scale.y+=(goal-s.object.scale.y)*.1;s.object.scale.z+=(goal-s.object.scale.z)*.1;
   s.object.position.y+=(targetY-s.object.position.y)*.1;if(selected)s.object.rotation.y+=.006;
   if(selected)s.ring.material.emissiveIntensity=2.8;else if(landed)s.ring.material.emissiveIntensity=2.4;
   s.position.set(s.group.position.x,s.group.position.y+s.object.position.y,s.group.position.z);
  });
  placeLabels();
 }
 const forced=new URLSearchParams(location.search).get('open');if(forced)open(forced);
 return {open,close,layout,update,hitTest,get active(){return active;}};
}