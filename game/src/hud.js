import {line,oval,poly} from './worldRenderer.js';
import {lookAhead} from './weatherEngine.js';
import {capture} from './missionDirector.js';
import {stageNames} from './sortiesData.js';

export const ivory='#e8ede6';
export const amber='#ffb347';
export const muted='#a0b4bc';
export const crimson='#f46776';

export function words(ctx,value,x,y,size=15,color=ivory,options={}) {
  ctx.save();
  ctx.fillStyle=color;
  ctx.font=`${options.weight ?? 650} ${size}px ${options.mono ? 'ui-monospace, monospace' : 'system-ui, sans-serif'}`;
  ctx.textAlign=options.align ?? 'left';
  ctx.fillText(value,x,y);
  ctx.restore();
}

function meter(ctx,x,y,w,value,color=amber){
  ctx.fillStyle='#1d2b35';
  ctx.fillRect(x,y,w,4);
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w*Math.max(0,Math.min(1,value)),4);
}

export function drawHud(ctx,f,options={}) {
  const p=f.plane;
  const w=f.winch;
  const target=f.target;
  const cockpit=options.cockpit;
  const cover=options.cover;
  const label=(s,x,y,c=muted)=>words(ctx,s,x,y,11,c,{mono:true});
  const value=(s,x,y,c=ivory)=>words(ctx,s,x,y,21,c,{mono:true});
  ctx.fillStyle='#101c26df';
  ctx.fillRect(30,28,235,68);
  label(`SORTIE ${String(options.index+1).padStart(2,'0')} / STAGE ${String(f.stage+1).padStart(2,'0')}`,45,49);
  value(stageNames[f.stage].toUpperCase(),45,77);
  const heading=(270+p.heading*180/Math.PI+360)%360;
  ctx.fillStyle='#101c26d9';
  ctx.fillRect(469,28,342,48);
  for(let i=-4;i<=4;i++){
    const x=640+i*39;
    const h=(Math.round(heading/10)*10+i*10+360)%360;
    line(ctx,[[x,34],[x,i%2?43:48]],i===0?amber:muted,1);
    if(i%2===0) words(ctx,String(h).padStart(3,'0'),x,64,12,i===0?amber:ivory,{align:'center',mono:true});
  }
  const bearing=target ? Math.atan2(target.z-p.z,target.x-p.x) : 0;
  const delta=Math.atan2(Math.sin(bearing-p.heading),Math.cos(bearing-p.heading));
  const marker=640+Math.max(-155,Math.min(155,delta*130));
  poly(ctx,[[marker,76],[marker+6,82],[marker,88],[marker-6,82]],null,amber,1.5);
  const distance=target ? Math.hypot(target.x-p.x,target.z-p.z) : 0;
  words(ctx,`${options.targetName ?? (f.stage===2?'RWY 27':f.stage===1?f.sortie.site:f.waypoint)}  /  ${Math.round(distance)} M`,
    640,107,12,ivory,{align:'center',mono:true});
  ctx.fillStyle='#101c26df';
  ctx.fillRect(1005,28,245,96);
  label('STORM WALL',1020,49);
  value(f.weather.distance>0?`${Math.ceil(f.weather.distance/f.weather.advance)} S`:'FRONT OVERHEAD',1020,73,f.weather.distance>0?ivory:crimson);
  words(ctx,`${f.weather.pressure} hPa`,1236,48,11,muted,{align:'right',mono:true});
  for(let i=0;i<24;i++){
    const wave=lookAhead(f.weather,i*.5);
    ctx.fillStyle=wave>.18?'#c4d3db':'#607988';
    ctx.fillRect(1020+i*9,101-wave*15,6,2+wave*15);
  }
  label('NOW',1020,116);
  words(ctx,'+12 S',1236,116,10,muted,{align:'right',mono:true});
  if(!cockpit){
    ctx.fillStyle='#101c26df';
    ctx.fillRect(30,506,188,129);
    label('IAS       ALTITUDE',45,529);
    value(`${Math.round(p.speed*1.94)} KT`,45,554,p.stall?crimson:ivory);
    value(`${Math.round(p.y*3.281)}′`,128,554);
    label(`FUEL  ${p.fuel.toFixed(1)} L`,45,580,p.fuel<8?crimson:muted);
    meter(ctx,45,589,156,p.fuel/(f.tank??p.airframe.tank));
    label(`POWER ${Math.round(p.throttle*100)}%  CHT ${Math.round(p.cht)}°`,45,617,p.cht>226?crimson:muted);
    ctx.fillStyle='#101c26df';
    ctx.fillRect(1050,506,200,129);
    label('WINCH / LIVE LOAD',1065,529);
    value(`${Math.round(w.length)} M`,1065,554);
    value(`${Math.round(w.tension*100)}%`,1166,554,w.tension>.75?crimson:ivory);
    label(`DRUM HEAT   ${Math.round(w.heat*100)}%`,1065,581,w.heat>.7?crimson:muted);
    meter(ctx,1065,589,169,w.heat,w.heat>.7?crimson:amber);
    label(w.attached?`${Math.round(w.mass)} KG ON HOOK`:'HOOK CLEAR',1065,617);
  }
  if (!cover && !cockpit) {
    const hint = f.stage===2 ? 'B  BRAKE  /  G  GO AROUND' : f.stage===1
      ? capture(f).ok ? 'SPACE  '+(capture(f).drop?'RELEASE':'LATCH')
        : f.hints.reel ? 'ALIGN THE HOOK WITH THE RING' : 'SCROLL OR R/F  /  REEL'
      : 'W/S  POWER  /  ARROWS OR MOUSE  /  FLY MARKER';
    words(ctx,hint,640,627,13,ivory,{align:'center',mono:true});
  }
  if(options.hold>0 && w.attached && !cover && f.stage===1) {
    ctx.beginPath();
    ctx.arc(982,608,17,-Math.PI/2,-Math.PI/2+Math.PI*2*Math.min(1,options.hold/.35));
    ctx.strokeStyle=amber;
    ctx.lineWidth=3;
    ctx.stroke();
  }
  ctx.fillStyle='#101c26ed';
  ctx.fillRect(30,653,1220,39);
  line(ctx,[[30,653],[1250,653]],'#718995',1);
  words(ctx,f.radio,48,678,14,ivory,{mono:true});
  if (!cover) words(ctx,'V VIEW   M MUTE',1232,677,11,muted,{mono:true,align:'right'});
}
