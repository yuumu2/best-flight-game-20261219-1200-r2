import {clamp} from './damageModel.js';

export function touchdown(p, runway) {
  const along = p.x-runway.x;
  const offset = Math.abs(p.z-runway.z);
  const sink = Math.max(0,-p.vy);
  const crab = Math.abs(p.heading)*180/Math.PI;
  const contact = Math.abs(p.roll)<0.28 && p.pitch>-0.17 && p.pitch<0.32;
  const tolerance = 3.6 + p.damage[4]*2.3 + (p.refit?.effect === 'gear' ? p.refit.gain*5 : 0);
  return {along,offset,sink,crab,contact,speed:p.speed,
    safe:along>=-30 && along<runway.length-25 && offset<runway.width/2 && contact && sink<tolerance};
}

export function grade(contact, rollout, crashed = false) {
  if (!contact || crashed || !contact.safe) return {letter:'F',score:0,contact,rollout};
  const score = Math.round(clamp(104 - contact.sink*8 - contact.offset*1.1
    - contact.crab*0.75 - Math.max(0,contact.speed-25)*1.2
    - Math.max(0,contact.along-95)*0.10 - rollout.distance*0.08 + (rollout.braked ? 3 : -7),0,100));
  const letter = score>=92 ? 'S' : score>=83 ? 'A' : score>=71 ? 'B' : score>=59 ? 'C' : score>=46 ? 'D' : score>=30 ? 'E' : 'F';
  return {letter,score,contact,rollout};
}
