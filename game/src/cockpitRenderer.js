import {line,oval,poly} from './worldRenderer.js';
import {clamp} from './damageModel.js';
import {instruments} from './palettes.js';

const {console:consoleColor,amber,steel}=instruments;
const ivory='#f0e8cd';

function label(ctx,s,x,y,size=12,color=amber) {
  ctx.fillStyle=color;
  ctx.font=`700 ${size}px ui-monospace,monospace`;
  ctx.textAlign='center';
  ctx.fillText(s,x,y);
}

function dial(ctx,x,y,r,name,value,readout,warning=false) {
  oval(ctx,x,y,r+5,r+5,'#3a434e','#697684',2);
  oval(ctx,x,y,r,r,'#10151a','#0b0d0f',3);
  for(let i=0;i<=12;i++) {
    const a=Math.PI*.74+i/12*Math.PI*1.52;
    const compact=name==='VERTICAL'||name==='WINCH TENSION';
    const length=compact?(i%3===0?.84:.89):(i%3===0?.71:.81);
    line(ctx,[[x+Math.cos(a)*r*length,y+Math.sin(a)*r*length],[x+Math.cos(a)*r*.91,y+Math.sin(a)*r*.91]],
      warning && i>9?'#fa6473':amber,i%3===0?2:1);
  }
  const angle=Math.PI*.74+clamp(value,0,1)*Math.PI*1.52;
  line(ctx,[[x,y],[x+Math.cos(angle)*r*.74,y+Math.sin(angle)*r*.74]],ivory,2.5);
  oval(ctx,x,y,4,4,'#b6b4a1');
  label(ctx,name,x,y+r*.5,r>46?12:9);
  if(name==='WINCH TENSION') {
    ctx.fillStyle='#10151a';
    ctx.fillRect(x-r*.57,y+r*.57,r*1.14,r*.24);
  }
  label(ctx,readout,x,y+r*.74,r>46?11:9,ivory);
}

export function cockpitGlass(ctx) {
  ctx.save();
  ctx.fillStyle='#14253350';
  ctx.beginPath();
  ctx.rect(0,0,1280,720);
  ctx.ellipse(629,374,478,285,0,0,Math.PI*2);
  ctx.fill('evenodd');
  ctx.beginPath();
  ctx.ellipse(629,374,478,285,0,Math.PI*1.06,Math.PI*1.94);
  ctx.strokeStyle='#c5d5d91e';
  ctx.lineWidth=1;
  ctx.stroke();
  ctx.restore();
}

export function cockpit(ctx,f) {
  const p=f.plane;
  const w=f.winch;
  poly(ctx,[[0,0],[1280,0],[1280,48],[1000,42],[686,28],[380,35],[0,67]],consoleColor,'#4a5564',3);
  poly(ctx,[[0,15],[102,91],[224,488],[171,514],[70,193],[0,128]],consoleColor,'#566270',2);
  poly(ctx,[[1280,15],[1183,80],[1068,485],[1129,510],[1222,179],[1280,115]],consoleColor,'#566270',2);
  line(ctx,[[50,67],[172,488]],'#87929b65',3);
  line(ctx,[[1232,62],[1102,489]],'#87929b65',3);
  poly(ctx,[[0,548],[181,505],[356,495],[489,470],[788,470],[939,494],[1077,498],[1280,551],[1280,720],[0,720]],
    consoleColor,steel,4);
  poly(ctx,[[0,574],[190,527],[459,514],[747,509],[1077,523],[1280,576],[1280,720],[0,720]],'#20262e','#38424e',2);
  const gauges=[
    [190,602,42,'AIRSPEED',p.speed/70,`${Math.round(p.speed*1.94)} KT`],
    [292,594,42,'ALTITUDE',p.y/150,`${Math.round(p.y*3.281)} FT`],
    [394,595,39,'VERTICAL',.5+p.vy/20,`${p.vy.toFixed(1)} M/S`],
    [503,586,45,'RPM',p.throttle/1.1,`${Math.round(750+p.throttle*1940)}`],
    [654,566,63,'WINCH TENSION',w.tension,w.length<4?'CABLE STOWED':`${Math.round(w.length)} M / ${Math.round(w.tension*100)}%`,w.tension>.75],
    [790,588,44,'CHT',p.cht/260,`${Math.round(p.cht)} °C`,p.cht>226],
    [895,594,41,'FUEL',p.fuel/p.airframe.tank,`${p.fuel.toFixed(0)} L`],
  ];
  for(const gauge of gauges) dial(ctx,...gauge);
  poly(ctx,[[973,522],[1048,518],[1100,536],[1092,585],[983,589]],'#536371','#a6b0b4',2);
  poly(ctx,[[984,531],[1044,528],[1089,541],[1083,575],[992,580]],'#263d4a');
  line(ctx,[[992,559],[1047,542],[1086,549]],'#79969e',2);
  line(ctx,[[1042,536],[1042,555+w.length*.12]],'#e1e7db',1.5);
  oval(ctx,1043,556+w.length*.12,3,4,w.attached?'#f5c655':'#e1e7db');
  label(ctx,'BELLY HOOK',1036,606,12);
  if(p.damage[0]<.69) {
    poly(ctx,[[214,401],[335,401],[341,429],[212,429]],'#431e2a','#f05c6e',1.5);
    label(ctx,'PORT ENG',276,421,15,'#ffc7c5');
  }
}

export function wiper(ctx,time) {
  const angle=-1.35+Math.sin(time*1.8)*.23;
  const x=476+Math.cos(angle)*258;
  const y=486+Math.sin(angle)*258;
  line(ctx,[[476,486],[x,y]],'#28363f',4);
  line(ctx,[[x-23,y+62],[x+18,y-39]],'#18252e',5);
  line(ctx,[[x-22,y+62],[x+19,y-39]],'#84959b',1);
}
