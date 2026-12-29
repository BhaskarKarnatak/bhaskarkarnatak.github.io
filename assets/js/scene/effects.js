export function createEffects(T,scene,deck,camera){
 let baseCameraX=camera.position.x,baseCameraY=camera.position.y,burst=0;
 const rings=[];
 for(let i=0;i<3;i++){
  const material=new T.MeshBasicMaterial({color:'#ff9f68',transparent:true,opacity:.9,side:T.DoubleSide,depthWrite:false});
  const ring=new T.Mesh(new T.RingGeometry(.8+i*.25,.86+i*.25,64),material);
  ring.rotation.x=-Math.PI/2;ring.position.y=.53+i*.008;ring.visible=false;scene.add(ring);rings.push(ring);
 }
 const count=48,geometry=new T.BufferGeometry(),positions=new Float32Array(count*3),velocities=[];
 for(let i=0;i<count;i++){positions[i*3]=0;positions[i*3+1]=-100;positions[i*3+2]=0;velocities.push(new T.Vector3());}
 geometry.setAttribute('position',new T.BufferAttribute(positions,3));
 const points=new T.Points(geometry,new T.PointsMaterial({color:'#ffb27a',size:.055,transparent:true,opacity:.9,depthWrite:false}));
 scene.add(points);
 function setImpact(v,t){
  if(v>.01&&t<=3.5&&!burst){
   burst=t;
   for(let i=0;i<count;i++){
    const angle=Math.random()*Math.PI*2,speed=.8+Math.random()*3;
    velocities[i].set(Math.cos(angle)*speed,1+Math.random()*2,Math.sin(angle)*speed);
    positions[i*3]=Math.cos(angle)*.5;positions[i*3+1]=.6;positions[i*3+2]=Math.sin(angle)*.5;
   }
   geometry.attributes.position.needsUpdate=true;
  }
  rings.forEach((ring,i)=>{
   const p=Math.max(0,Math.min(1,(t-3.2-i*.06)/.75));
   ring.visible=p>0&&p<1;ring.scale.setScalar(.4+p*4.5);ring.material.opacity=(1-p)*.65;
  });
  const shake=t>=3.18&&t<=3.62?Math.sin((t-3.18)/.44*Math.PI)*.055:0;
  camera.position.x=baseCameraX+Math.sin(t*96)*shake;
  camera.position.y=baseCameraY+Math.cos(t*81)*shake*.65;
 }
 function update(dt){
  if(!burst)return;
  for(let i=0;i<count;i++){
   positions[i*3]+=velocities[i].x*dt;positions[i*3+1]+=velocities[i].y*dt;positions[i*3+2]+=velocities[i].z*dt;
   velocities[i].y-=3*dt;if(positions[i*3+1]<0)positions[i*3+1]=-100;
  }
  geometry.attributes.position.needsUpdate=true;
 }
 function reset(){
  burst=0;
  for(let i=0;i<count;i++)positions[i*3+1]=-100;
  geometry.attributes.position.needsUpdate=true;
  rings.forEach(r=>{r.visible=false;r.material.opacity=0;});
  points.visible=true;camera.position.x=baseCameraX;camera.position.y=baseCameraY;
 }
 function setCameraBase(){baseCameraX=camera.position.x;baseCameraY=camera.position.y;}
 function setCount(n){geometry.setDrawRange(0,Math.max(0,Math.min(count,n)));}
 return {setImpact,update,reset,setCameraBase,setCount};
}