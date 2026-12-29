export function createEffects(T,scene,deck){
 const ringMat=new T.MeshBasicMaterial({color:'#ff9f68',transparent:true,opacity:.9,side:T.DoubleSide}),rings=[];
 for(let i=0;i<3;i++){const m=new T.Mesh(new T.RingGeometry(.8+i*.25,.86+i*.25,64),ringMat.clone());m.rotation.x=-Math.PI/2;m.position.y=.53+i*.008;m.visible=false;scene.add(m);rings.push(m);}
 const count=48,geo=new T.BufferGeometry(),positions=new Float32Array(count*3),vel=[];
 for(let i=0;i<count;i++){positions[i*3]=0;positions[i*3+1]=-100;positions[i*3+2]=0;vel.push(new T.Vector3());}
 geo.setAttribute('position',new T.BufferAttribute(positions,3));const points=new T.Points(geo,new T.PointsMaterial({color:'#ffb27a',size:.055,transparent:true,opacity:.9}));scene.add(points);
 let burst=0,baseCameraX=camera.position.x,baseCameraY=camera.position.y;
 function setImpact(v,t){if(v>.01&&!burst){burst=t;for(let i=0;i<count;i++){const a=Math.random()*Math.PI*2,s=.8+Math.random()*3;vel[i].set(Math.cos(a)*s,1+Math.random()*2,Math.sin(a)*s);positions[i*3]=Math.cos(a)*.5;positions[i*3+1]=.6;positions[i*3+2]=Math.sin(a)*.5;}}rings.forEach((r,i)=>{const p=Math.max(0,Math.min(1,(t-3.2-i*.06)/.75));r.visible=p>0&&p<1;r.scale.setScalar(.4+p*4.5);r.material.opacity=(1-p)*.65;});}
 function update(dt,t){if(burst){for(let i=0;i<count;i++){positions[i*3]+=vel[i].x*dt;positions[i*3+1]+=vel[i].y*dt;positions[i*3+2]+=vel[i].z*dt;vel[i].y-=3*dt;if(positions[i*3+1]<0){positions[i*3+1]=-100;}}geo.attributes.position.needsUpdate=true;}}
 return {setImpact,update,setCount(){}};
}