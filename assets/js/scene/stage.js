export function createStage(T,scene){
 const hemi=new T.HemisphereLight('#d5e4e6','#06161e',1.55);scene.add(hemi);
 const envCanvas=document.createElement('canvas');envCanvas.width=1024;envCanvas.height=512;const envCtx=envCanvas.getContext('2d');envCtx.fillStyle='#07151d';envCtx.fillRect(0,0,1024,512);
 const envBand=envCtx.createLinearGradient(0,0,0,512);envBand.addColorStop(0,'#24454e');envBand.addColorStop(.24,'#0e252e');envBand.addColorStop(.5,'#879696');envBand.addColorStop(.56,'#142e37');envBand.addColorStop(1,'#06131a');envCtx.fillStyle=envBand;envCtx.fillRect(0,0,1024,512);
 envCtx.fillStyle='rgba(255,178,122,.55)';envCtx.fillRect(120,95,180,14);envCtx.fillStyle='rgba(88,196,202,.48)';envCtx.fillRect(690,130,210,18);
 const envTexture=new T.CanvasTexture(envCanvas);envTexture.mapping=T.EquirectangularReflectionMapping;envTexture.colorSpace=T.SRGBColorSpace;scene.environment=envTexture;
 const key=new T.DirectionalLight('#dce8e8',3.1);key.position.set(-7,11,8);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.camera.left=-12;key.shadow.camera.right=12;key.shadow.camera.top=12;key.shadow.camera.bottom=-12;scene.add(key);
 const rim=new T.PointLight('#4bcbd2',95,23);rim.position.set(0,5,-6);scene.add(rim);const warm=new T.PointLight('#ff9b57',28,12);warm.position.set(0,1,3);scene.add(warm);const overhead=new T.PointLight('#4fcbd2',0,24,2);overhead.position.set(0,10,0);scene.add(overhead);
 const glowCanvas=document.createElement('canvas');glowCanvas.width=512;glowCanvas.height=512;const glowCtx=glowCanvas.getContext('2d');
 const gradient=glowCtx.createRadialGradient(256,220,12,256,256,245);gradient.addColorStop(0,'rgba(25,126,124,.76)');gradient.addColorStop(.28,'rgba(11,70,77,.48)');gradient.addColorStop(.68,'rgba(4,20,27,.12)');gradient.addColorStop(1,'rgba(4,20,27,0)');
 glowCtx.fillStyle=gradient;glowCtx.fillRect(0,0,512,512);const glowTexture=new T.CanvasTexture(glowCanvas);glowTexture.colorSpace=T.SRGBColorSpace;
 const backdrop=new T.Mesh(new T.PlaneGeometry(31,21),new T.MeshBasicMaterial({map:glowTexture,transparent:true,depthWrite:false,toneMapped:false}));
 backdrop.position.set(0,5.2,-10);scene.add(backdrop);
 const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:'#071a21',metalness:.5,roughness:.36}));floor.rotation.x=-Math.PI/2;floor.position.y=-.12;floor.receiveShadow=true;scene.add(floor);const grid=new T.GridHelper(100,100,'#16424a','#0d3038');grid.position.y=-.105;grid.material.transparent=true;grid.material.opacity=.14;grid.material.depthWrite=false;scene.add(grid);
 const metal=new T.MeshStandardMaterial({color:'#162e37',metalness:.85,roughness:.3}),lightMetal=new T.MeshStandardMaterial({color:'#d8e3e3',metalness:.76,roughness:.24}),blue=new T.MeshStandardMaterial({color:'#174d69',metalness:.72,roughness:.27}),orange=new T.MeshStandardMaterial({color:'#ff9d62',emissive:'#ff783e',emissiveIntensity:1.9,metalness:.35,roughness:.25});
 const deck=new T.Group();scene.add(deck);
 function hex(r,y,h,mat){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,6),mat);m.rotation.y=Math.PI/6;m.position.y=y;m.castShadow=true;m.receiveShadow=true;deck.add(m);return m;}
 hex(4.55,.04,.42,metal);hex(3.98,.29,.13,lightMetal);hex(3.83,.39,.1,metal);
 const inset=new T.Mesh(new T.CylinderGeometry(3.72,3.72,.025,6),new T.MeshStandardMaterial({color:'#0d222b',metalness:.45,roughness:.48}));inset.position.y=.46;inset.rotation.y=Math.PI/6;deck.add(inset);
 const seam=new T.Mesh(new T.TorusGeometry(2.72,.025,8,96),orange);seam.rotation.x=Math.PI/2;seam.position.y=.49;deck.add(seam);
 const temp=new T.Object3D();
 const panelGeometry=new T.BoxGeometry(1.9,.035,.82),panelMaterial=new T.MeshStandardMaterial({color:'#213c44',metalness:.78,roughness:.34});
 const panels=new T.InstancedMesh(panelGeometry,panelMaterial,6);panels.castShadow=true;panels.receiveShadow=true;
 const ventGeometry=new T.BoxGeometry(.66,.018,.045),vents=new T.InstancedMesh(ventGeometry,blue,6);
 const bracketGeometry=new T.BoxGeometry(.12,.045,.5),brackets=new T.InstancedMesh(bracketGeometry,orange,12);brackets.castShadow=true;
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3;
  temp.position.set(Math.cos(a)*1.98,.5,Math.sin(a)*1.98);temp.rotation.set(0,-a,0);temp.scale.set(1,1,1);temp.updateMatrix();panels.setMatrixAt(i,temp.matrix);
  temp.position.set(Math.cos(a)*2.12,.53,Math.sin(a)*2.12);temp.rotation.set(0,-a,0);temp.updateMatrix();vents.setMatrixAt(i,temp.matrix);
  for(let j=0;j<2;j++){const side=j===0?-1:1;temp.position.set(Math.cos(a)*3.15,.53,Math.sin(a)*3.15+side*.29);temp.rotation.set(0,-a,0);temp.updateMatrix();brackets.setMatrixAt(i*2+j,temp.matrix);}
 }
 panels.instanceMatrix.needsUpdate=true;vents.instanceMatrix.needsUpdate=true;brackets.instanceMatrix.needsUpdate=true;
 panels.computeBoundingSphere();vents.computeBoundingSphere();brackets.computeBoundingSphere();deck.add(panels,vents,brackets);
 const positions=[[-5.8,0,3.8],[-6.3,0,-.2],[-4.35,0,-4.5],[4.35,0,-4.5],[6.3,0,-.2],[5.8,0,3.8]];
 const names=['certification','education','projects','skills','experience','contact'],stations=[];
 const mat=(color,metalness=.6,roughness=.28)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const add=(g,geo,m,x,y,z)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o;};
 positions.forEach((p,i)=>{const g=new T.Group();g.position.set(...p);scene.add(g);
  add(g,new T.CylinderGeometry(.82,.92,.42,6),metal,0,.22,0);add(g,new T.CylinderGeometry(.73,.78,.12,6),lightMetal,0,.49,0);
  const ringMaterial=orange.clone();ringMaterial.emissiveIntensity=.12;const ring=add(g,new T.TorusGeometry(.61,.034,8,48),ringMaterial,0,.58,0);ring.rotation.x=Math.PI/2;
  const obj=new T.Group();obj.position.y=1.24;g.add(obj);
  if(i===0){add(obj,new T.CylinderGeometry(.48,.48,.16,6),lightMetal,0,0,0);add(obj,new T.CylinderGeometry(.3,.3,.08,6),orange,0,.13,0);add(obj,new T.CylinderGeometry(.18,.18,.035,6),blue,0,.19,0);}
  else if(i===1){add(obj,new T.BoxGeometry(.68,.48,.48),lightMetal,0,.18,0);const roof=add(obj,new T.ConeGeometry(.55,.38,4),orange,0,.61,0);roof.rotation.y=Math.PI/4;}
  else if(i===2){[-.23,0,.23].forEach((x,k)=>add(obj,new T.BoxGeometry(.32,.32,.32),[lightMetal,blue,orange][k],x,.12,0));add(obj,new T.BoxGeometry(.32,.32,.32),lightMetal,0,.44,0);}
  else if(i===3){[.26,.42,.58].forEach((r,k)=>{const rr=add(obj,new T.TorusGeometry(r,.035,8,48),k===1?orange:lightMetal,0,.12+k*.09,0);rr.rotation.x=Math.PI/2;});add(obj,new T.SphereGeometry(.12,16,12),orange,0,.45,0);}
  else if(i===4){[.12,.23,.34].forEach((y,k)=>add(obj,new T.CylinderGeometry(.42-k*.06,.42-k*.06,.13,32),k===1?blue:lightMetal,0,y,0));add(obj,new T.SphereGeometry(.16,18,14),orange,0,.52,0);}
  else {const mast=add(obj,new T.CylinderGeometry(.035,.06,.8,12),lightMetal,0,.38,0);mast.rotation.z=-.25;const dish=add(obj,new T.SphereGeometry(.36,24,16,0,Math.PI*2,0,Math.PI*.55),lightMetal,0,.85,.08);dish.rotation.x=Math.PI*.82;dish.rotation.z=-.45;add(obj,new T.TorusGeometry(.35,.025,8,32),orange,0,.85,.08).rotation.x=Math.PI*.82;}
  stations.push({name:names[i],group:g,object:obj,position:new T.Vector3(p[0],p[1]+1.24,p[2]),basePosition:new T.Vector3(p[0],p[1],p[2]),ring});
 });
 // Forward-facing illuminated chevrons and floor connectors use instanced bars.
 const chevronGeometry=new T.BoxGeometry(.42,.045,.07),chevrons=new T.InstancedMesh(chevronGeometry,orange,6);
 for(let k=-1;k<=1;k++){temp.position.set(k*.62-.13,.13,4.36);temp.rotation.set(0,-.55,0);temp.updateMatrix();chevrons.setMatrixAt((k+1)*2,temp.matrix);temp.position.set(k*.62+.13,.13,4.36);temp.rotation.set(0,.55,0);temp.updateMatrix();chevrons.setMatrixAt((k+1)*2+1,temp.matrix);}
 chevrons.instanceMatrix.needsUpdate=true;chevrons.computeBoundingSphere();deck.add(chevrons);
 const stripGeometry=new T.BoxGeometry(.035,.02,2.5),strips=new T.InstancedMesh(stripGeometry,orange,positions.length);
 positions.forEach((p,i)=>{temp.position.set(p[0]*.58,.02,p[2]*.58);temp.rotation.set(0,Math.atan2(p[0],p[2]),0);temp.updateMatrix();strips.setMatrixAt(i,temp.matrix);});
 strips.instanceMatrix.needsUpdate=true;strips.computeBoundingSphere();scene.add(strips);
 return {deck,lights:[rim,warm,overhead],orange,stations,key};
}