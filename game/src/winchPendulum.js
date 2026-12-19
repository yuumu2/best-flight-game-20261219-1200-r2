import {clamp, hurt} from './damageModel.js';

export function createWinch(mass, attached) {
  const length = attached ? 12 : 3;
  return {length, attached, mass, x:-1, y:72-length, z:0,
    vx:39, vy:0, vz:0, heat:0, tension:0, peak:0, snapped:false, overload:0, spool:0, previous:null};
}

export function resetHook(w, p) {
  const drop=Math.sqrt(w.length*w.length-.8*.8);
  Object.assign(w, {x:p.x-.8,y:p.y-1-drop,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz,previous:null});
}

export function swing(w, p, weather, reel, dt) {
  const start = w.previous ?? [p.x-p.vx*dt, p.y-p.vy*dt, p.z-p.vz*dt];
  const end = [p.x,p.y,p.z];
  const sub = dt / 8;
  const kg = w.attached ? w.mass : 14;
  const mass = p.mass + p.fuel * 0.73;
  const limit = 10400 * (0.48 + p.damage[2] * 0.52 + (p.refit?.effect === 'drum' ? p.refit.gain : 0));
  let demand = 0;
  for (let i=1; i<=8; i++) {
    const reelSpeed=w.tension>.77?5:11;
    const previousLength=w.length;
    const leadIn = Math.sqrt(Math.max(0,w.length-3)*9);
    const requested = reel<0 ? -Math.min(reelSpeed,leadIn) : reel*reelSpeed;
    const acceleration = reel ? 12 : 38;
    w.spool += clamp(requested-w.spool,-acceleration*sub,acceleration*sub);
    w.length = clamp(w.length + w.spool*sub,3,120);
    if(w.length===3 || w.length===120) w.spool=0;
    const ax = start[0] + (end[0]-start[0])*i/8;
    const ay = start[1] + (end[1]-start[1])*i/8 - 1;
    const az = start[2] + (end[2]-start[2])*i/8 + Math.sin(p.roll)*0.8;
    const fairlead = Math.max(0,1-(w.length-3)/8);
    const damping = fairlead*sub*4.5;
    w.vx += (p.vx-w.vx)*damping;
    w.vy += (p.vy-w.vy)*damping;
    w.vz += (p.vz-w.vz)*damping;
    w.vx += (-1.6 + (p.vx-w.vx)*0.29) * sub;
    w.vy += (-9.81 - w.vy*0.18) * sub;
    w.vz += (weather.wind*0.19 + (p.vz-w.vz)*0.22) * sub;
    w.x += w.vx*sub;
    w.y += w.vy*sub;
    w.z += w.vz*sub;
    const dx = w.x-ax;
    const dy = w.y-ay;
    const dz = w.z-az;
    const dist = Math.hypot(dx,dy,dz);
    if (dist <= w.length) continue;
    const nx = dx/dist;
    const ny = dy/dist;
    const nz = dz/dist;
    const extra = dist-w.length;
    const lengthRate=(w.length-previousLength)/sub;
    const radial = Math.max(0,(w.vx-p.vx)*nx+(w.vy-p.vy)*ny+(w.vz-p.vz)*nz-lengthRate);
    const impulse = clamp(Math.max(radial,extra/sub*.16),0,0.85);
    const share = mass/(mass+kg);
    w.x -= nx*extra;
    w.y -= ny*extra;
    w.z -= nz*extra;
    w.vx -= nx*impulse*share;
    w.vy -= ny*impulse*share;
    w.vz -= nz*impulse*share;
    p.roll += clamp(nz*impulse*(1-share)*0.035,-0.008,0.008);
    p.pitch += clamp(nx*impulse*(1-share)*0.025,-0.006,0.006);
    p.vy += clamp(ny*impulse*(1-share)*0.07,-0.08,0.08);
    demand += Math.min(impulse*kg*share/sub,limit*1.65)/8;
  }
  if(w.length<4 && reel<0) {
    const snug=dt*5;
    w.x += (p.x-.8-w.x)*snug;
    w.y += (p.y-1-w.length-w.y)*snug;
    w.z += (p.z-w.z)*snug;
  }
  w.previous = end;
  w.tension += (demand/limit - w.tension)*Math.min(1,dt*4.2);
  w.peak = Math.max(w.peak,w.tension);
  w.heat = clamp(w.heat + dt * (Math.max(0,w.tension-0.49)*0.34 + Math.abs(reel)*w.tension*0.065 - 0.033),0,1);
  w.overload = Math.max(0,w.overload+(w.tension>=1?dt:-dt*2));
  if (w.attached && (w.heat >= 1 || w.overload >= .28)) {
    hurt(p.damage,2,0.32);
    w.snapped = true;
    w.heat = 0.74;
  }
}

export function release(w) {
  w.attached = false;
  w.snapped = false;
  w.overload = 0;
  return {x:w.x,y:w.y,z:w.z,vx:w.vx,vy:w.vy,vz:w.vz};
}
