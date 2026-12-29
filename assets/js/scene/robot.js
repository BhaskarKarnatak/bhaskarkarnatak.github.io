export function createRobot(T,scene){
 const root=new T.Group();scene.add(root);
 const white=new T.MeshStandardMaterial({color:'#e8eeee',metalness:.72,roughness:.26}),blue=new T.MeshStandardMaterial({color:'#174f6c',metalness:.75,roughness:.29}),dark=new T.MeshStandardMaterial({color:'#07151e',metalness:.65,roughness:.38}),orange=new T.MeshStandardMaterial({color:'#ff995e',metalness:.52,roughness:.27,emissive:'#a9421c',emissiveIntensity:.65}),core=new T.MeshStandardMaterial({color:'#55c9df',metalness:.32,roughness:.2,emissive:'#21a9cb',emissiveIntensity:2});
 const sphere=(par,mat,pos,scale,rot)=>{const m=new T.Mesh(new T.SphereGeometry(1,28,20),mat);m.position.set(...pos);m.scale.set(...scale);if(rot)m.rotation.set(...rot);m.castShadow=true;m.receiveShadow=true;par.add(m);return m;};
 const plate=(par,mat,pos,scale)=>sphere(par,mat,pos,scale);
 const joint=(par,pos,r=.2)=>sphere(par,dark,pos,[r,r,r]);
 const body=new T.Group();root.add(body);
 sphere(body,blue,[0,2.55,0],[.66,.66,.4]);sphere(body,white,[0,2.86,.02],[.82,.48,.46]);sphere(body,dark,[0,2.02,.02],[.42,.28,.34]);
 // Sculpted chest keel and lit reactor.
 const chest=new T.Mesh(new T.LatheGeometry([new T.Vector2(0,0),new T.Vector2(.23,.08),new T.Vector2(.31,.23),new T.Vector2(.25,.48),new T.Vector2(.12,.65),new T.Vector2(0,.7)],24),core);chest.position.set(0,2.37,.4);body.add(chest);
 for(let k=0;k<5;k++){const vent=new T.Mesh(new T.BoxGeometry(.16,.035,.045),orange);vent.position.set((k-2)*.17,2.26,.435);vent.rotation.z=-.12;body.add(vent);}
 const neck=joint(body,[0,3.33,0],.18),head=new T.Group();head.position.set(0,3.48,0);body.add(head);
 sphere(head,white,[0,.08,0],[.43,.4,.38]);sphere(head,dark,[0,.04,.33],[.34,.1,.08]);const visor=sphere(head,core,[0,.08,.405],[.3,.045,.04]);
 for(const s of [-1,1]){plate(head,blue,[s*.39,.19,-.04],[.13,.3,.13],[0,0,-s*.4]);}
 const arms=[],legs=[],wings=[];
 for(const s of [-1,1]){
  const shoulder=new T.Group();shoulder.position.set(s*.82,3.02,0);body.add(shoulder);joint(shoulder,[0,0,0],.28);
  plate(shoulder,white,[s*.1,-.04,0],[.43,.34,.37],[0,0,-s*.15]);plate(shoulder,orange,[s*.1,.08,.31],[.17,.1,.05]);
  const upper=new T.Group();upper.position.set(s*.12,-.22,0);shoulder.add(upper);plate(upper,blue,[0,-.31,0],[.2,.42,.2]);joint(upper,[0,-.68,0],.18);
  const fore=new T.Group();fore.position.set(0,-.72,0);upper.add(fore);plate(fore,white,[0,-.28,.01],[.18,.36,.19]);joint(fore,[0,-.63,.03],.14);
  const palm=new T.Group();palm.position.set(0,-.7,.06);fore.add(palm);plate(palm,dark,[0,0,0],[.16,.16,.14]);sphere(palm,core,[0,0,.16],[.065,.065,.035]);
  const fingers=[];for(let f=0;f<3;f++){const finger=new T.Group();finger.position.set((f-1)*.1,-.08,.09);palm.add(finger);plate(finger,white,[0,-.1,0],[.045,.13,.05]);plate(finger,dark,[0,-.2,.02],[.035,.08,.04]);fingers.push(finger);}
  arms.push({shoulder,upper,fore,palm,fingers});
  const hip=new T.Group();hip.position.set(s*.38,1.86,0);body.add(hip);joint(hip,[0,0,0],.21);plate(hip,white,[0,-.36,0],[.23,.43,.24]);
  const knee=new T.Group();knee.position.set(0,-.72,0);hip.add(knee);joint(knee,[0,0,0],.18);plate(knee,blue,[0,-.28,0],[.18,.36,.2]);plate(knee,orange,[0,-.12,.19],[.1,.1,.035]);
  const ankle=new T.Group();ankle.position.set(0,-.62,.04);knee.add(ankle);joint(ankle,[0,0,0],.13);
  plate(ankle,dark,[0,-.08,.19],[.24,.13,.4]);for(let c=0;c<3;c++){plate(ankle,white,[(c-1)*.13,-.13,.48],[.06,.12,.16]);}
  const jet=new T.Mesh(new T.CylinderGeometry(.1,.17,.22,16),core);jet.rotation.x=Math.PI/2;jet.position.set(0,-.12,-.12);ankle.add(jet);
  legs.push({hip,knee,ankle,foot:ankle});
  const wing=new T.Group();wing.position.set(s*.62,3.08,-.2);body.add(wing);
  for(let b=0;b<3;b++){const blade=plate(wing,b===1?blue:white,[s*(.5+b*.32),.48+b*.31,-.06],[.58,.14,.19],[0,0,-s*.28]);const edge=new T.Mesh(new T.BoxGeometry(1.06,.025,.035),core);edge.position.set(s*(.5+b*.32),.48+b*.31,.13);wing.add(edge);}
  wings.push(wing);
 }
 let idleClock=0,nextMove=9,lastMove=-1,move=-1,moveAge=0;const clamp=v=>Math.max(0,Math.min(1,v));
 function poseCrouch(v){legs.forEach((l,i)=>{const s=i?1:-1;l.hip.rotation.z=s*v*.42;l.knee.rotation.z=-v*.82;l.ankle.rotation.z=v*.4;});arms.forEach((a,i)=>{const s=i?1:-1;a.shoulder.rotation.z=s*(.12+v*.25);a.upper.rotation.z=-s*v*.65;a.fore.rotation.z=-v*.7;});body.rotation.x=v*.12;body.position.y=-v*.42;}
 return {root,body,head,arms,legs,wings,visor,poseCrouch,update(dt,pointer,active){const t=performance.now()*.001;root.rotation.y+=(pointer.x*.1-root.rotation.y)*Math.min(1,dt*2);head.rotation.y=pointer.x*.2;head.rotation.x=-pointer.y*.12;body.position.y+=((Math.sin(t*1.55)*.025)-body.position.y)*Math.min(1,dt*1.8);wings.forEach((w,i)=>{w.rotation.z+=(Math.sin(t*1.1+i)*.018-w.rotation.z)*Math.min(1,dt);});}};
}