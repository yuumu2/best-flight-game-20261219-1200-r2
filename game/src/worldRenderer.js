import {clamp} from './damageModel.js';

export function poly(ctx, points, fill, stroke, width = 1) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

export function line(ctx, points, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

export function oval(ctx,x,y,rx,ry,fill,stroke,width=1) {
  ctx.beginPath();
  ctx.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

export const hash = (i) => {
  const n = Math.sin(i*127.1+311.7)*43758.5453;
  return n-Math.floor(n);
};

const hull = [[.02,.38],[.30,.36],[.62,.35],[.84,.33],[.97,.28],[1,.34],[.97,.48],[.90,.60],
  [.78,.68],[.50,.72],[.22,.70],[.06,.62],[.01,.52],[.01,.42]];
const edge = hull.slice(0,5);
const cabin = [[.58,.35],[.61,.13],[.75,.115],[.80,.33]];
const waterline = [[.02,.47],[.33,.46],[.62,.43],[.84,.394],[.984,.407]];

function bowBeam(station) {
  const shoulder=edge[2][0];
  const stem=edge.at(-1)[0];
  return Math.min(1,Math.max(0,(stem-station)/(stem-shoulder)));
}

export function vessel(ctx,x,y,w,time,active=false) {
  ctx.save();
  ctx.translate(x,y);
  const h = w*0.36;
  const near = (points) => points.map(([a,b])=>[a*w,b*h]);
  const far = (points) => points.map(([a,b])=>{
    const beam=bowBeam(a);
    return [(a+(.065-a*.1)*beam)*w,(b-.15*beam)*h];
  });
  line(ctx,near([[-.02,.54],[-.16,.58],[-.33,.53],[-.51,.45]]),'#91b1b5b0',Math.max(1,w*.006));
  line(ctx,near([[-.02,.58],[-.16,.70],[-.33,.76],[-.51,.79]]),'#91b1b5b0',Math.max(1,w*.006));
  poly(ctx,near(hull),'#1b3039','#142931',1.5);
  poly(ctx,near([...waterline,[.951,.491],[.885,.581],[.773,.645],[.49,.69],[.19,.659],[.05,.579]]),'#344e55');
  poly(ctx,near([[.84,.33],[.97,.28],[1,.34],[.984,.407],[.873,.452]]),'#40575b');
  line(ctx,near(waterline),'#81999a',Math.max(1,w*.005));
  line(ctx,near([[.01,.53],[.06,.63],[.22,.71],[.50,.73],[.78,.69],[.90,.61],[.97,.49]]),
    '#c3d9d5b8',Math.max(1,w*.008));
  poly(ctx,[...near(edge),...far(edge.slice(0,-1)).reverse()],'#778782','#bac3b5',1.2);
  poly(ctx,far(cabin),'#a5adaa');
  poly(ctx,[...near(cabin.slice(1,3)),...far(cabin.slice(1,3)).reverse()],'#bec7bd');
  poly(ctx,near(cabin),'#788d8b','#253d45',1.4);
  poly(ctx,near([[.62,.16],[.741,.15],[.769,.234],[.611,.244]]),'#1a3743');
  line(ctx,near([[.663,.158],[.659,.241]]),'#a5adaa',Math.max(1,w*.007));
  line(ctx,near([[.703,.15],[.716,.235]]),'#a5adaa',Math.max(1,w*.007));
  poly(ctx,near([[.523,.28],[.532,.095],[.568,.095],[.579,.27]]),'#263d44');
  line(ctx,near([[.68,.13],[.675,-.15],[.72,-.17]]),'#304b54',Math.max(1,w*.007));
  line(ctx,near([[.62,-.035],[.735,-.046]]),'#38545b',Math.max(1,w*.004));
  oval(ctx,w*.72,h*-.17,w*.009,w*.007,'#f4e1b0');
  for (const path of [near,far]) {
    const rail = [[.05,.37],[.22,.36],[.39,.354],[.53,.351]];
    line(ctx,path(rail.map(([a,b])=>[a,b-.062])),'#849898',1.3);
    for (const [a,b] of rail) line(ctx,path([[a,b],[a,b-.062]]),'#9badab',1.2);
  }
  oval(ctx,w*.28,h*.29,w*.105,h*.071,null,'#5a4e2d',Math.max(2,w*.013));
  oval(ctx,w*.28,h*.29,w*.105,h*.071,null,active?'#c3f1a7':'#f1c66d',Math.max(1,w*.006));
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  poly(ctx,near([[.72,-.17],[.18,.23],[.41,.35]]),'#e1e2bb32');
  ctx.restore();
  ctx.restore();
  return {x:x+w*.28,y:y+h*.29};
}

function ridge(ctx, shift, horizon, palette, layer, side) {
  const base = horizon + (layer===0 ? 39 : 99);
  const scale = layer===0 ? .73 : 1;
  const shape = [[0,18],[67,35],[124,73],[167,56],[218,122],[266,151],[316,112],[346,123],[409,63],
    [442,77],[492,37],[530,47],[575,17],[632,0],[710,-12]];
  const origin = side>0 ? 898+shift : 402+shift;
  const points = shape.map(([x,y],i)=>[origin+side*x*scale,base-(y+(hash(i+layer*9)-.4)*12)*scale]);
  poly(ctx,[[origin,base+35],...points,[origin+side*720,base+110]],palette.rock[layer===0?0:1]);
  for (let i=0;i<points.length-2;i+=2) {
    const a = points[i];
    const b = points[i+1];
    const c = points[i+2];
    const toe = [b[0]+side*(25+hash(i+24)*70),base+18+hash(i+2)*22];
    poly(ctx,[a,b,c,toe,[a[0]+side*16,base+24]],palette.rock[layer===0?1:(i%4===0?2:0)]);
    poly(ctx,[b,c,[toe[0]+side*39,toe[1]+6],toe],palette.rock[layer===0?1:2]);
  }
}

export function drawWorld(ctx, camera, palette, weather, options={}) {
  const {horizon,roll,time,shift} = camera;
  const sky = ctx.createLinearGradient(0,0,0,horizon+150);
  sky.addColorStop(0,palette.sky[1]);
  sky.addColorStop(.88,palette.sky[0]);
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,1280,720);
  ctx.save();
  ctx.translate(640,360);
  ctx.rotate(roll);
  ctx.translate(-640,-360);
  const h = horizon;
  oval(ctx,1044,h-101,58,58,'#d3e1df12');
  oval(ctx,1044,h-101,46,46,'#d3e1df25');
  oval(ctx,1044,h-101,36,36,'#d1d9d6');
  ctx.fillStyle = palette.sea;
  ctx.fillRect(-550,h,2400,1180);
  for (let i=0;i<13;i++) {
    const y = h+8+i*i*3.7;
    poly(ctx,[[-500,y],[1790,y+i*2],[1790,y+3+i*3],[-500,y+4+i*2]],i%2?'#244450':'#203c49');
  }
  ctx.globalAlpha = .48;
  ridge(ctx,shift*-.08,h,palette,0,1);
  ridge(ctx,shift*-.08+120,h+10,palette,0,-1);
  ctx.globalAlpha = 1;
  const wall = clamp(1-weather.distance/3200,0,1);
  for (let i=0;i<12;i++) {
    const x = ((i*197-shift*.25)%2200+2200)%2200-490;
    const y = h-63-hash(i+8)*161;
    const w = 230+hash(i)*350;
    poly(ctx,[[x,y+21],[x+w*.21,y],[x+w*.53,y+5],[x+w*.68,y-24],[x+w,y+13],[x+w*.66,y+31],[x+w*.15,y+32]],
      i%2 ? '#536c7b68' : '#c1cdd05c');
  }
  ctx.globalAlpha = .17+wall*.47;
  poly(ctx,[[-520,h+6],[-520,h-53],[180,h-76],[394,h-58],[595,h-81],[865,h-63],[1670,h-94],[1800,h+6]],'#283745');
  ctx.globalAlpha = 1;
  for (let i=0;i<8;i++) {
    const x = 100+i*180+hash(i+700)*75-shift*.25-(time*23)%160;
    const width=35+hash(i+740)*95;
    const top=h-140-hash(i+780)*70;
    const shaft=ctx.createLinearGradient(0,top,0,h+20);
    shaft.addColorStop(0,'#aac5cc00');
    shaft.addColorStop(.48,`rgba(170,197,204,${.16+weather.crest*.12})`);
    shaft.addColorStop(1,'#aac5cc00');
    poly(ctx,[[x,top],[x+width,top],[x+width-18,h+20],[x-35,h+20]],shaft);
  }
  ctx.globalAlpha = 1;
  const haze = ctx.createLinearGradient(0,h-25,0,h+62);
  haze.addColorStop(0,'#ffffff00');
  haze.addColorStop(.34,palette.haze+'98');
  haze.addColorStop(1,'#ffffff00');
  ctx.fillStyle = haze;
  ctx.fillRect(-550,h-25,2400,90);
  ridge(ctx,-shift*.42-91,h,palette,1,1);
  ridge(ctx,-shift*.42+69,h+15,palette,1,-1);
  for (let i=0;i<250;i++) {
    const depth = hash(i+410)**2;
    const y = h+6+depth*688;
    const x = ((hash(i+700)*2400-shift*(.3+depth)-(time*17*depth))%2400+2400)%2400-440;
    const w = 5+depth*77*hash(i+110);
    poly(ctx,[[x,y],[x+w*.78,y-1],[x+w,y],[x+w*.21,y+1+depth*2]],
      i%9===0?'#becdcb81':i%3===0?'#75959d66':'#4a74815e');
  }
  for(let i=0;i<34;i++) {
    const depth=(i+1)/35;
    const x=1044+(hash(i+990)-.5)*(16+depth*145);
    const y=h+10+depth*depth*490;
    const width=4+hash(i+1050)*(7+depth*37);
    line(ctx,[[x,y],[x+width,y-1]],i%3?'#c4d9d650':'#e1eae38c',1+depth);
  }
  ctx.restore();
}

export function drawRunway(ctx,f,c,qa=false) {
  const r=f.runway;
  const lamps=[];
  if(!r) return lamps;
  const p=(a,b)=> {
    if(!qa) return c.bank(c.project({x:r.x+a,z:r.z+b,y:.1}));
    const t=a/r.length;
    const half=221*Math.exp(-3.1*t);
    return {x:640+35*t+b/r.width*half*2,y:484-171*(1-Math.exp(-3*t)),visible:true,depth:100+a};
  };
  const flatten=(list)=>list.map(q=>[q.x,q.y]);
  const start=qa?0:Math.max(0,f.plane.x-r.x-(c.cockpit?-15:-34));
  if(start>=r.length-1) return lamps;
  const ground=[p(start,-190),p(r.length+175,-210),p(r.length+175,190),p(start,185)];
  if(ground.every(q=>q.visible)) {
    poly(ctx,flatten(ground),'#435456');
    poly(ctx,flatten([p(start,-190),p(r.length+175,-210),p(r.length+175,-105),p(start,-44)]),'#596a65');
    poly(ctx,flatten([p(start,72),p(r.length+175,99),p(r.length+175,190),p(start,185)]),'#384a4d');
  }
  const slab=[p(start,-r.width/2),p(r.length,-r.width/2),p(r.length,r.width/2),p(start,r.width/2)];
  if(!slab.every(q=>q.visible)) return lamps;
  poly(ctx,flatten(slab),'#35404a','#9ca7a6',1.4);
  const mark=(a,b,d,e,color='#dbe0cf')=>poly(ctx,flatten([p(a,b),p(d,b),p(d,e),p(a,e)]),color);
  for(let a=Math.max(72,Math.ceil(start/36)*36);a<r.length-13;a+=36) mark(a,-.9,a+13,.9);
  for(let a=Math.ceil(start/28)*28;a<=r.length;a+=28){
    for(const side of [-1,1]){
      const q=p(a,side*(r.width/2+1));
      oval(ctx,q.x,q.y,a===0?3:1.8,a===0?2:1.4,'#f6e6c2');
      lamps.push({...q,color:a===0?'#f5d7a6':'#f0dbb5',strength:a===0?15:8});
    }
  }
  if(start===0){
    for(const z of [-17,-12,-7,5,10,15]) mark(4,z,15,z+2);
    const word=p(25,0);
    ctx.save();
    ctx.translate(word.x,word.y);
    ctx.rotate(qa?-.079:c.roll);
    ctx.scale(1,.58);
    ctx.fillStyle='#e4e4d8';
    ctx.font=`800 ${qa?45:clamp(3400/word.depth,9,65)}px system-ui`;
    ctx.textAlign='center';
    const width2=ctx.measureText('2').width;
    const width7=ctx.measureText('7').width;
    const gap=Math.max(width2,width7)*.3;
    ctx.fillText('2',-(width7+gap)/2,5);
    ctx.fillText('7',(width2+gap)/2,5);
    ctx.restore();
    const slope=(f.plane.y-2)/Math.max(1,r.x-f.plane.x);
    const reds=qa?2:slope<.067?4:slope<.085?3:slope<.113?2:slope<.14?1:0;
    for(let i=0;i<4;i++){
      const q=p(35,-r.width*.68-i*r.width*.12);
      const color=i<reds?'#ff6571':'#fff0ce';
      oval(ctx,q.x,q.y,qa?4:2.7,qa?2.6:2,color);
      lamps.push({...q,color,strength:qa?25:15,beam:true});
    }
    const socks=p(83,r.width*.76);
    line(ctx,[[socks.x,socks.y],[socks.x,socks.y-22]],'#b5c1bb',1.4);
    const sign=Math.sign(f.weather.wind);
    poly(ctx,[[socks.x,socks.y-22],[socks.x+22*sign,socks.y-19],[socks.x+15*sign,socks.y-15],[socks.x,socks.y-17]],'#d9d9b7');
  }
  return lamps;
}

export function lights(ctx,list) {
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  for(const {x,y,color,strength,beam} of list){
    if(beam) poly(ctx,[[x-1,y],[x-16,y+strength*2.1],[x+16,y+strength*2.1],[x+1,y]],color+'18');
    const glow=ctx.createRadialGradient(x,y,0,x,y,strength);
    glow.addColorStop(0,color+'af');
    glow.addColorStop(.28,color+'52');
    glow.addColorStop(1,color+'00');
    oval(ctx,x,y,strength,strength,glow);
  }
  ctx.restore();
}
