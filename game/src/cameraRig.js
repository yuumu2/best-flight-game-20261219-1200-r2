import {clamp} from './damageModel.js';

export function cameraRig(flight, cockpit) {
  const p = flight.plane;
  const w = flight.winch;
  const roll = cockpit ? -p.roll : -p.roll*0.55;
  const horizon = (cockpit ? 300 : 234) + p.pitch*260 - (cockpit ? 0 : w.length*0.32);
  const angle = p.heading;
  const focal = cockpit ? 650 : 590;
  const eye = cockpit ? p.y+1.4 : p.y+38+w.length*0.22;
  const lead = cockpit ? -2 : 57;
  function project(point) {
    const dx = point.x-p.x;
    const dz = point.z-p.z;
    const depth = dx*Math.cos(angle)+dz*Math.sin(angle)+lead;
    const side = dz*Math.cos(angle)-dx*Math.sin(angle);
    const scale = focal/Math.max(12,depth);
    return {x:640+side*scale,y:horizon+(eye-point.y)*scale,scale,visible:depth>12,depth};
  }
  const hero = {x:560,y:clamp(330-w.length*0.65,225,330),width:235,tilt:p.roll*0.64-p.pitch*0.25};
  const hook = project(w);
  const payload = {
    x:hero.x+clamp((hook.x-640)*0.58,-350,380)+w.length*0.5,
    y:hero.y+27+w.length*2.22+clamp((p.y-w.y-w.length)*3,-65,22),
    size:clamp(38-w.length*0.12,21,38),
  };
  function bank(point) {
    const x=point.x-640;
    const y=point.y-360;
    return {...point,x:640+x*Math.cos(roll)-y*Math.sin(roll),y:360+x*Math.sin(roll)+y*Math.cos(roll)};
  }
  return {roll,horizon,project,bank,hero,payload,eye,cockpit,shift:p.z+p.heading*650,time:flight.time};
}
