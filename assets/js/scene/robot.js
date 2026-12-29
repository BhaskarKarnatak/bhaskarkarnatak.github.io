export function createRobot(T,scene){
 const root=new T.Group();scene.add(root);
 const white=new T.MeshStandardMaterial({color:'#e8eeee',metalness:.72,roughness:.26});
 const blue=new T.MeshStandardMaterial({color:'#174f6c',metalness:.75,roughness:.29});
 const dark=new T.MeshStandardMaterial({color:'#07151e',metalness:.65,roughness:.38});
 const orange=new T.MeshStandardMaterial({color:'#ff995e',metalness:.52,roughness:.27,emissive:'#a9421c',emissiveIntensity:.65});
 const core=new T.MeshStandardMaterial({color:'#55c9df',metalness:.32,roughness:.2,emissive:'#21a9cb',emissiveIntensity:2});
 const sphere=(parent,material,pos,scale,rotation)=>{const m=new T.Mesh(new T.SphereGeometry(1,28,20),material);m.position.set(...pos);m.scale.set(...scale);if(rotation)m.rotation.set(...rotation);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const armourShape=new T.Shape();
 armourShape.moveTo(-.78,-.72);armourShape.quadraticCurveTo(-.96,-.75,-1,-.48);armourShape.lineTo(-.86,.56);
 armourShape.quadraticCurveTo(-.82,.9,-.5,1);armourShape.lineTo(.5,1);armourShape.quadraticCurveTo(.82,.9,.86,.56);
 armourShape.lineTo(1,-.48);armourShape.quadraticCurveTo(.96,-.75,.78,-.72);armourShape.quadraticCurveTo(0,-.98,-.78,-.72);
 const armourGeometry=new T.ExtrudeGeometry(armourShape,{depth:.62,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.075,bevelThickness:.065,curveSegments:10});armourGeometry.computeVertexNormals();
 const plate=(parent,material,pos,scale,rotation)=>{const m=new T.Mesh(armourGeometry,material);m.position.set(...pos);m.scale.set(...scale);if(rotation)m.rotation.set(...rotation);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 const joint=(parent,pos,r=.2)=>sphere(parent,dark,pos,[r,r,r]);
 const body=new T.Group();root.add(body);
 // Core torso, sculpted chest shell and reactor.
 sphere(body,blue,[0,2.55,0],[.66,.66,.4]);
 plate(body,white,[0,2.86,.02],[.82,.48,.46]);
 plate(body,dark,[0,2.02,.02],[.42,.28,.34]);
 for(let rib=0;rib<4;rib++)plate(body,blue,[0,1.86+rib*.085,.31],[.34,.025,.08]);
 const chest=new T.Mesh(new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.23,.08),new T.Vector2(.31,.23),new T.Vector2(.25,.48),new T.Vector2(.12,.65),new T.Vector2(0,.7)],24),core);
 chest.position.set(0,2.37,.4);body.add(chest);
 const ventGeometry=new T.BoxGeometry(.16,.035,.045),chestVents=new T.InstancedMesh(ventGeometry,orange,5),ventTransform=new T.Object3D();
 for(let k=0;k<5;k++){ventTransform.position.set((k-2)*.17,2.26,.435);ventTransform.rotation.set(0,0,-.12);ventTransform.updateMatrix();chestVents.setMatrixAt(k,ventTransform.matrix);}
 chestVents.instanceMatrix.needsUpdate=true;chestVents.computeBoundingSphere();body.add(chestVents);
 const head=new T.Group();head.position.set(0,3.48,0);body.add(head);joint(body,[0,3.33,0],.18);
 sphere(head,white,[0,.08,0],[.43,.4,.38]);
 sphere(head,dark,[0,.04,.33],[.34,.1,.08]);
 const visor=sphere(head,core,[0,.08,.405],[.3,.045,.04]);
 for(const s of [-1,1])plate(head,blue,[s*.39,.19,-.04],[.13,.3,.13],[0,0,-s*.4]);
 const arms=[],legs=[],wings=[],thrusters=[];
 for(const s of [-1,1]){
  // Shoulder -> elbow -> wrist -> palm -> articulated fingers.
  const shoulder=new T.Group();shoulder.position.set(s*.82,3.02,0);body.add(shoulder);joint(shoulder,[0,0,0],.28);
  plate(shoulder,white,[s*.1,-.04,0],[.43,.34,.37]);plate(shoulder,orange,[s*.1,.08,.31],[.17,.1,.05]);
  const upper=new T.Group();upper.position.set(s*.12,-.22,0);shoulder.add(upper);plate(upper,blue,[0,-.31,0],[.2,.42,.2]);joint(upper,[0,-.68,0],.18);
  const fore=new T.Group();fore.position.set(0,-.72,0);upper.add(fore);plate(fore,white,[0,-.28,.01],[.18,.36,.19]);joint(fore,[0,-.63,.03],.14);
  const palm=new T.Group();palm.position.set(0,-.7,.06);fore.add(palm);plate(palm,dark,[0,0,0],[.16,.16,.14]);sphere(palm,core,[0,0,.16],[.065,.065,.035]);
  const fingers=[];for(let f=0;f<3;f++){const finger=new T.Group();finger.position.set((f-1)*.1,-.08,.09);palm.add(finger);plate(finger,white,[0,-.1,0],[.045,.13,.05]);plate(finger,dark,[0,-.2,.02],[.035,.08,.04]);fingers.push(finger);}
  arms.push({shoulder,upper,fore,palm,fingers});
  // Hip -> knee -> ankle -> taloned foot with a thruster nozzle.
  const hip=new T.Group();hip.position.set(s*.38,1.86,0);body.add(hip);joint(hip,[0,0,0],.21);plate(hip,white,[0,-.36,0],[.23,.43,.24]);
  const knee=new T.Group();knee.position.set(0,-.72,0);hip.add(knee);joint(knee,[0,0,0],.18);plate(knee,blue,[0,-.28,0],[.18,.36,.2]);plate(knee,orange,[0,-.12,.19],[.1,.1,.035]);
  const ankle=new T.Group();ankle.position.set(0,-.62,.04);knee.add(ankle);joint(ankle,[0,0,0],.13);
  plate(ankle,dark,[0,-.08,.19],[.24,.13,.4]);for(let c=0;c<3;c++)plate(ankle,white,[(c-1)*.13,-.13,.48],[.06,.12,.16]);
  const jet=new T.Mesh(new T.CylinderGeometry(.1,.17,.22,16),core);jet.rotation.x=Math.PI/2;jet.position.set(0,-.12,-.12);ankle.add(jet);const thruster=new T.PointLight('#55cce4',0,3.8,2);thruster.position.set(0,-.08,-.2);ankle.add(thruster);thrusters.push(thruster);
  legs.push({hip,knee,ankle,foot:ankle});
  // Two swept wing roots with three separate articulated blades each.
  const wing=new T.Group();wing.position.set(s*.62,3.08,-.2);body.add(wing);
  for(let b=0;b<3;b++){plate(wing,b===1?blue:white,[s*(.5+b*.32),.48+b*.31,-.06],[.58,.14,.19],[0,0,-s*.28]);const edge=new T.Mesh(new T.BoxGeometry(1.06,.025,.035),core);edge.position.set(s*(.5+b*.32),.48+b*.31,.13);wing.add(edge);}
  wings.push(wing);
 }
 const clamp=v=>Math.max(0,Math.min(1,v)),lerp=(a,b,k)=>a+(b-a)*Math.min(1,k);
 let idleClock=0,nextMove=9,lastMove=-1,move=-1,moveAge=0;
 function poseCrouch(v){
  const upperLength=.72,lowerLength=.62,reach=upperLength+lowerLength-.42*v;
  const cosine=Math.max(-1,Math.min(1,(reach*reach-upperLength*upperLength-lowerLength*lowerLength)/(2*upperLength*lowerLength)));
  const kneeAngle=Math.acos(cosine),hipAngle=-Math.atan2(lowerLength*Math.sin(kneeAngle),upperLength+lowerLength*Math.cos(kneeAngle));
  legs.forEach(l=>{l.hip.rotation.z=hipAngle;l.knee.rotation.z=kneeAngle;l.ankle.rotation.z=-hipAngle-kneeAngle;});
  arms.forEach((a,i)=>{if(i===1){a.shoulder.rotation.z=.05*v;a.upper.rotation.z=-.04*v;a.fore.rotation.z=-.06*v;a.palm.position.y=-.7+.2*v;}else{a.shoulder.rotation.z=-.22*v;a.upper.rotation.z=.52*v;a.fore.rotation.z=-.9*v;}});
  body.rotation.x=0;body.position.y=-v*.42;
 }
 function update(dt,pointer,landed,section,allowIdle=true){
  // Do not overwrite the timeline's solved descent, impact, crouch or stand poses.
  if(!landed)return;
  const t=performance.now()*.001;
  let wingFlare=0,palmRaise=0,scan=0,hover=0;
  if(section){move=-1;idleClock=0;}
  else if(allowIdle){
   idleClock+=dt;
   if(idleClock>=nextMove&&move<0){let pick=Math.floor(Math.random()*4);if(pick===lastMove)pick=(pick+1+Math.floor(Math.random()*3))%4;move=pick;lastMove=pick;moveAge=0;nextMove=8+Math.random()*6;}
   if(move>=0){moveAge+=dt;const phase=clamp(moveAge/2.8),amount=Math.sin(Math.PI*phase);if(move===0)wingFlare=amount;if(move===1)palmRaise=amount;if(move===2)scan=amount;if(move===3)hover=amount;if(phase>=1)move=-1;}
  }
  const sectionYaw=section?Math.atan2(section.position.x,section.position.z)*.22:0;
  body.rotation.y=lerp(body.rotation.y,section?sectionYaw:pointer.x*.09,dt*2.3);
  head.rotation.y=lerp(head.rotation.y,pointer.x*.16+scan*Math.sin(t*5)*.55+sectionYaw*.8,dt*3);
  head.rotation.x=lerp(head.rotation.x,-pointer.y*.1-(section?.08:0),dt*2.5);
  body.position.y=lerp(body.position.y,Math.sin(t*1.55)*.025+hover*.5,dt*2);
  root.position.y=lerp(root.position.y,.2+hover*.28,dt*2);
  wings.forEach((w,i)=>{const sign=i?1:-1;w.rotation.z=lerp(w.rotation.z,sign*(.06+wingFlare*.64+Math.sin(t*1.1+i)*.018),dt*3);});
  arms[1].shoulder.rotation.z=lerp(arms[1].shoulder.rotation.z,-palmRaise*.95-(section?.42:0),dt*2.4);
  arms[1].fore.rotation.z=lerp(arms[1].fore.rotation.z,-palmRaise*.35-(section?.18:0),dt*2.4);
  arms[1].palm.children[1].material.emissiveIntensity=.5+palmRaise*2.5;
 }
 return {root,body,head,arms,legs,wings,thrusters,visor,poseCrouch,update};
}