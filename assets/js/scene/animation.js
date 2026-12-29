export function createTimeline({robot,stage,effects,reduced}){
 let time=0;
 const ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
 const clamp=x=>Math.max(0,Math.min(1,x));
 function apply(t){
  const descend=clamp((t-1.2)/2);
  // Keep the robot above the frame through the complete empty-platform beat.
  robot.root.position.y=t<1.2?7.9:7.7*(1-ease(descend))+.2;
  const impact=clamp((t-3.15)/.35);
  const crouch=t<3.15?0:t<4.65?1:t<6?1-ease(clamp((t-4.65)/1.35)):0;
  robot.poseCrouch(crouch);
  // Head lifts before the torso begins to stand.
  robot.head.rotation.x=t<4.3?-.35:t<4.68?-.35*(1-ease(clamp((t-4.3)/.38))):0;
  robot.visor.material.emissiveIntensity=t<4.3?.45:t<5.05?.45+1.8*ease(clamp((t-4.3)/.75)):2.25;
  robot.wings.forEach((w,i)=>{
   const start=4.65+i*.18,fold=clamp((t-start)/(6-start)),sign=i?1:-1;
   w.rotation.z=t<3.2?sign*.82:t<6?sign*(.82*(1-ease(fold))):sign*.06;
  });
  // Empty-stage pulse, overhead arrival glow, warm deck and thruster spill.
  const pulse=.88+.12*(.5+.5*Math.sin(t*4.4));
  stage.lights[0].intensity=95*pulse;
  stage.lights[1].intensity=t<3.2?28:22;
  stage.lights[2].intensity=t<1.2?26*ease(t/1.2):t<3.2?26*(1-ease(clamp((t-1.2)/2))):0;
  stage.orange.emissiveIntensity=t<1.2?1.15:t<3.2?1.15+1.1*ease(descend):t<3.5?2.25:1.9;
  robot.thrusters.forEach(light=>{
   const arrival=clamp((t-1.2)/.25),fade=1-clamp((t-2.9)/.42);
   light.intensity=t>=1.2&&t<3.35?17*arrival*fade:(t>=6.2?1.4:0);
  });
  effects.setImpact(impact,t);
  stage.stations.forEach((station,i)=>{station.ring.material.emissiveIntensity=t>=6+i*.12?2.4:.12;});
 }
 return {
  get time(){return time;},
  update(dt){time=Math.min(7,time+dt);apply(time);return time>=7;},
  seek(t){time=t;apply(t);},
  skip(){time=7;apply(7);effects.reset();robot.root.position.y=.2;robot.poseCrouch(0);},
  replay(){time=0;robot.root.position.y=7.9;apply(0);}
 };
}