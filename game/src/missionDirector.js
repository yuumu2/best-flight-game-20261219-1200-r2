import {createPlane, fly, goAround} from './flightPhysics.js';
import {createWinch, release, resetHook, swing} from './winchPendulum.js';
import {createWeather, advanceWeather} from './weatherEngine.js';
import {clamp, hurt} from './damageModel.js';
import {grade, touchdown} from './landingGrader.js';
import {createRecorder, event, record} from './telemetryRecorder.js';
import {sectors} from './sectorsData.js';
import {isTwin} from './aircraftData.js';

export function dispatch(sortie, airframe, loadout) {
  const refit = loadout.refit;
  const plane = createPlane(airframe, loadout.fuel, loadout.damage, refit, airframe.mass+(refit?.kg??0));
  const winch = createWinch(sortie.mass, sortie.kind !== 'snatch');
  const flight = {
    sortie, plane, winch, weather:createWeather(sortie), stage:0, gate:null,
    time:0, legTime:0, operation:null, success:false, bonus:true, featLock:false,
    result:null, patch:loadout.patch, log:createRecorder(), released:null, splash:0,
    radio:'MAREN LIND · KESTREL BASE / Fly the outbound marker.',
    target:{x:sortie.span,y:72,z:0}, waypoint:sectors[sortie.sector].landmarks[(sortie.tide+1)%4],
    runway:null, contact:null, hitstop:0,
    hints:{reel:false, latch:false}, stats:{lowPass:false, landedCrest:false, water:false, snatch:false, drop:false},
  };
  resetHook(winch,plane);
  return flight;
}

function announce(f, message) {
  f.radio = 'MAREN LIND · KESTREL BASE / '+message;
}

function gate(f, next, name) {
  f.gate = {next,name};
  event(f.log,f.time,name);
}

function siteTarget(f) {
  const moving = f.sortie.sector === 0;
  const fire = f.operation === 'fire';
  const y = f.operation === 'dip' ? 0.5 : fire ? 14 : moving ? 5 : 9;
  return {x:f.siteX+(fire ? 430 : 0)+(moving ? f.legTime*3.1 : 0),
    y,z:f.siteZ+(moving ? Math.sin(f.legTime*0.19)*13 : 0)};
}

export function capture(f) {
  if (f.stage !== 1 || !f.target || f.released) return {ok:false,range:Infinity};
  const w = f.winch;
  const t = f.target;
  const range = Math.hypot(w.x-t.x,w.z-t.z);
  const height = w.y-t.y;
  const extra = f.plane.refit?.effect === 'capture' ? f.plane.refit.gain : 0;
  const radius = (f.operation === 'dip' ? 46 : f.operation === 'fire' ? 44 : 29)+extra;
  const drop = f.operation === 'drop' || f.operation === 'fire';
  const lead = drop ? Math.min(0.55,Math.sqrt(Math.max(0,height)/4.905)) : 0;
  const predicted = Math.hypot(w.x+w.vx*lead-t.x,w.z+w.vz*lead-t.z);
  return {ok:Math.min(range,predicted)<radius && height>-13 && height<(drop ? 25 : 14)
    && f.plane.speed < 50,range,height,radius,drop};
}

export function choose(f, choice, credits) {
  const g = f.gate;
  if (!g) return 0;
  const p = f.plane;
  let cost = 0;
  if (g.next === 1) {
    if (choice === 0 && credits >= 120) {
      cost = 120;
      f.weather.distance += 480;
      f.weather.pressure += 6;
    } else {
      f.winch.mass += 45;
    }
    f.stage = 1;
    f.legTime = 0;
    f.siteX = p.x + 370;
    f.siteZ = p.z + f.sortie.cross*5;
    f.operation = f.sortie.kind === 'fire' ? 'dip' : f.sortie.kind;
    f.target = siteTarget(f);
    announce(f, f.operation === 'dip' ? 'Dip the bucket into the lake, then climb for the fire.'
      : f.operation === 'snatch' ? 'Match the hook to the marker. SPACE to snatch.'
      : 'Put the crate over the ring. SPACE when it turns green.');
  } else {
    if (choice === 0 && credits >= 100) {
      cost = 100;
      p.fuel = Math.min(f.tank ?? p.airframe.tank,p.fuel+8);
    } else {
      f.featLock = true;
    }
    f.stage = 2;
    f.legTime = 0;
    f.winch.length = Math.max(3,f.winch.length);
    const z = p.z+f.sortie.cross*3;
    f.runway = {x:p.x+Math.max(650,p.y*6.2),y:0,z,length:460,width:46};
    f.target = f.runway;
    announce(f,'RWY 27. Reel in, line up, then slow for touchdown. Hold B on rollout.');
  }
  f.gate = null;
  return cost;
}

function finish(f, crashed, reason) {
  if (crashed) {
    hurt(f.plane.damage,4,0.48);
    hurt(f.plane.damage,3,0.25);
    hurt(f.plane.damage,0,0.13);
    if (isTwin(f.plane.airframe)) hurt(f.plane.damage,1,0.12);
  }
  const rollout = {distance:f.contact ? Math.abs(f.plane.x-f.runway.x-f.contact.along) : 0,braked:!!f.braked};
  f.result = {...grade(f.contact,rollout,crashed), crashed,reason};
  event(f.log,f.time,reason);
  record(f.log,f);
}

function handleLoad(f, input, dt) {
  const w = f.winch;
  if ((input.jettison || w.snapped) && (w.attached || f.stage < 2)) {
    f.released = release(w);
    if(f.sortie.kind!=='fire' || !f.success) f.bonus = false;
    const reason=input.jettison ? 'Jettison' : 'Cable failure';
    if(f.stage<2) gate(f,2,reason);
    else{
      event(f.log,f.time,reason);
      announce(f,`${reason}. Continue recovery, RWY 27.`);
    }
    return;
  }
  if (f.stage !== 1 || f.gate) return;
  const aim = capture(f);
  const t = f.target;
  if (input.latch && aim.ok && (f.operation === 'snatch' || f.operation === 'dip')) {
    f.hints.latch = true;
    f.hitstop = 0.06;
    if (f.operation === 'snatch') {
      w.attached = true;
      w.vy = Math.max(w.vy,-1.5);
      f.stats.snatch = true;
      f.success = true;
      gate(f,2,'Cargo snatched');
    } else {
      w.mass += 230;
      f.stats.water = true;
      f.operation = 'fire';
      event(f.log,f.time,'Bucket filled');
      announce(f,'Bucket full. Climb clear and dump over the fire marker.');
    }
  } else if (w.attached && aim.drop && ((input.latch && aim.ok) || input.release)) {
    f.hints.latch = true;
    if (f.operation === 'fire') {
      f.splash = 1;
      f.success = aim.ok;
      w.mass -= 230;
      if (aim.ok) {
        gate(f,2,'Fire knocked down');
      } else {
        f.operation = 'dip';
        f.stats.water = false;
        f.legTime = 0;
        f.siteX = f.plane.x+370;
        f.siteZ = f.plane.z+f.sortie.cross*5;
        announce(f,'Water missed. New lake pass ahead.');
      }
    } else {
      f.released = {...release(w),valid:aim.ok,dropTime:0,target:{...t}};
      event(f.log,f.time,'Release');
    }
  }
  if (f.released?.target) {
    const crate = f.released;
    if (crate.valid) {
      crate.vx += (crate.target.x-crate.x)*dt*14 - crate.vx*dt*4;
      crate.vz += (crate.target.z-crate.z)*dt*14 - crate.vz*dt*4;
    }
    crate.x += crate.vx*dt;
    crate.z += crate.vz*dt;
    crate.vy -= 9.81*dt;
    crate.y += crate.vy*dt;
    crate.dropTime += dt;
    if (crate.y <= crate.target.y || crate.dropTime > 4) {
      f.success = crate.valid && Math.hypot(crate.x-crate.target.x,crate.z-crate.target.z)<33;
      f.stats.drop = f.success;
      f.bonus = f.success;
      gate(f,2,f.success ? 'Deck delivery' : 'Cargo missed');
    }
  }
  if (f.plane.x>t.x+180 && !f.released && !f.gate && !f.turnCall) {
    announce(f,'Marker behind you. Bank around for another pass, or double J to recover.');
    f.turnCall = true;
  }
}

export function tick(f, input, dt) {
  if (f.result) return;
  if (f.hitstop > 0) {
    f.hitstop -= dt;
    return;
  }
  dt *= f.gate ? 0.15 : 1;
  f.time += dt;
  f.legTime += dt;
  f.splash = Math.max(0,f.splash-dt*0.85);
  advanceWeather(f.weather,dt);
  const p = f.plane;
  const w = f.winch;
  if (input.go && f.stage === 2 && !p.grounded) {
    goAround(p);
    announce(f,'Go around. Climb, circle back, and rejoin RWY 27.');
  }
  fly(p,input,f.weather,w,dt);
  swing(w,p,f.weather,input.reel,dt);
  if (input.reel) f.hints.reel = true;
  if (p.y > f.weather.ceiling) hurt(p.damage,3,dt*0.006);
  if (f.stage === 1 && !f.gate) f.target = siteTarget(f);
  if (w.y < 0.35) {
    if (w.attached && w.y < -2 && f.operation !== 'dip') {
      w.heat = clamp(w.heat+dt*0.22,0,1);
    }
    w.y = 0.35;
    w.vy = Math.max(0,w.vy);
  }
  if (!f.gate) {
    if (f.stage === 0 && p.x > f.target.x-55) gate(f,1,'Outbound complete');
    else handleLoad(f,input,dt);
  }
  if (f.stage === 1 && p.y < 25) f.stats.lowPass = true;
  if (p.y <= 1.65 && !p.grounded) {
    if (!f.runway) {
      finish(f,true,'Water impact');
    } else {
      f.contact = touchdown(p,f.runway);
      if (f.contact.safe) {
        p.grounded = true;
        p.y = 1.65;
        f.stats.landedCrest = f.weather.crest > 0.5;
        event(f.log,f.time,'Touchdown');
        if (f.contact.sink>3.4) hurt(p.damage,4,0.12);
      } else {
        finish(f,true,'Landing incident');
      }
    }
  } else if (p.grounded) {
    f.braked ||= input.brake;
    if (Math.abs(p.z-f.runway.z)>f.runway.width/2+4 || p.x>f.runway.x+f.runway.length) finish(f,true,'Runway excursion');
    else if (p.stopped) finish(f,false,'Full stop');
  }
  record(f.log,f);
}
