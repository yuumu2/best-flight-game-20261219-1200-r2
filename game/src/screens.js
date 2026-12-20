import {aircraftPoint,drawAircraft} from './aircraftRenderer.js';
import {hash,line,oval,poly} from './worldRenderer.js';
import {words,amber,muted,ivory,crimson} from './hud.js';
import {aircraft,isTwin} from './aircraftData.js';
import {barometers,sectors} from './sectorsData.js';
import {operationNames,sorties} from './sortiesData.js';
import {refits,radioCards} from './campaignData.js';
import {parts,repairPrice} from './damageModel.js';

const manifest='12 SORTIES  /  36 STAGES  /  4 AIRCRAFT  /  5 FRONTS  /  24 REFITS  /  24 FEATS';
const mono={mono:true};
const green='#9dcbab';
const ink='#121a22';

function field(ctx,x,y,w,h,color) {
  ctx.fillStyle=color;
  ctx.fillRect(x,y,w,h);
}

function button(ctx,hits,id,label,x,y,w,h,bright=false) {
  poly(ctx,[[x,y],[x+w-11,y],[x+w,y+11],[x+w,y+h],[x,y+h]],bright?'#b7c9c9':'#24343f',bright?'#e2e9df':'#526975',1);
  words(ctx,label,x+w/2,y+h*.64,13,bright?'#13232c':ivory,{align:'center',mono:true});
  hits.push({id,x,y,w,h});
}

export function title(ctx,hits) {
  const veil=ctx.createLinearGradient(0,0,980,0);
  veil.addColorStop(0,'#101c29f5');
  veil.addColorStop(.59,'#101c29b0');
  veil.addColorStop(1,'#101c2900');
  field(ctx,0,0,1280,720,veil);
  line(ctx,[[67,116],[115,116]],'#c2d2cf',2);
  words(ctx,'BASALT REACH  /  NORTH ATLANTIC  /  1974',67,145,15,'#beced0',mono);
  words(ctx,'SLINGLINE',61,278,118,ivory,{weight:900});
  words(ctx,'Bush freight. Live sling. Crosswind recovery.',72,328,23,'#d7e1df');
  words(ctx,manifest,73,384,12,'#a7bcc1',mono);
  button(ctx,hits,'hangar','OPEN HANGAR  ↗',72,434,224,52,true);
  words(ctx,'SPACE / ENTER TO CONTINUE',73,518,11,muted,mono);
}

function blueprint(ctx) {
  const gradient=ctx.createLinearGradient(0,0,1280,720);
  gradient.addColorStop(0,'#273740');
  gradient.addColorStop(1,'#111b27');
  field(ctx,0,0,1280,720,gradient);
  for(let x=0;x<1280;x+=24) line(ctx,[[x,0],[x,720]],x%120===0?'#6079843f':'#526f7b23',1);
  for(let y=0;y<720;y+=24) line(ctx,[[0,y],[1280,y]],y%120===0?'#6079843f':'#526f7b23',1);
  for(let i=0;i<23;i++){
    const y=100+i*17;
    line(ctx,[[65,y],[i%5===0?83:73,y]],'#728a9467',1);
  }
}

function refitIcon(ctx,kind,x,y) {
  if(kind==='drum'){
    oval(ctx,x,y,27,23,'#324956','#9db5bc',2);
    oval(ctx,x,y,17,15,null,'#9db5bc',1);
    oval(ctx,x,y,7,6,'#a7bdc0');
    line(ctx,[[x+22,y+13],[x+39,y+21],[x+41,y+32]],'#a7bdc0',2);
  } else if(kind==='tank'){
    poly(ctx,[[x-29,y+15],[x-24,y-18],[x+21,y-18],[x+29,y-9],[x+29,y+18],[x-22,y+18]],'#394e59','#a7bdc0',2);
    poly(ctx,[[x+8,y-18],[x+8,y-25],[x+19,y-25],[x+19,y-18]],'#809da8');
    line(ctx,[[x-15,y-16],[x-15,y+16],[x+11,y+16],[x+11,y-16]],'#829ea7',2);
  } else {
    poly(ctx,[[x-37,y+10],[x-21,y-13],[x+32,y-18],[x+39,y-8],[x+25,y+9],[x-26,y+17]],'#3b505c','#a7bdc0',2);
    line(ctx,[[x-29,y+8],[x+29,y-11]],'#9ab2b8',2);
  }
}

function refitBenefit(refit) {
  const percent=Math.round(refit.gain*100);
  switch(refit.effect) {
    case 'drum': return `DRUM LIMIT +${percent}%`;
    case 'range': return `FUEL BURN -${percent}%`;
    case 'stall': return `BASE STALL -${refit.gain} M/S`;
    case 'cool': return `CHT TARGET -${refit.gain} C`;
    case 'trim': return `ROLL RESPONSE +${refit.gain}/S`;
    case 'gear': return `SINK TOLERANCE +${Number((refit.gain*5).toFixed(2))} M/S`;
    case 'capture': return `CAPTURE +${refit.gain} M`;
    default: return '';
  }
}

export function hangar(ctx,hits,c,options) {
  blueprint(ctx);
  const a=aircraft[c.aircraft];
  const sortie=sorties[c.sortie];
  const s=sectors[sortie.sector];
  const damage=c.fleet[c.aircraft];
  const kit=c.refit===null?null:refits[c.refit];
  const signed=(n)=>n>=0?`+${n}`:String(n);
  field(ctx,0,0,1280,72,'#111a23');
  words(ctx,'SLINGLINE  /  HANGAR',47,44,22,ivory,{weight:850});
  words(ctx,`${c.credits.toLocaleString('en')} KR`,811,43,20,amber,mono);
  oval(ctx,954,36,21,21,'#222f37','#738994',1.4);
  line(ctx,[[954,36],[944+sortie.tide*5,24]],amber,2);
  words(ctx,`${barometers[sortie.tide]} hPa`,983,41,14,ivory,mono);
  button(ctx,hits,'aircraft',`↔  ${a.name.toUpperCase()}`,1090,17,144,36);
  words(ctx,a.name.toUpperCase(),104,151,58,ivory,{weight:850});
  words(ctx,a.type,107,179,14,muted,mono);
  words(ctx,`${Math.round(a.mass+(kit?.kg??0)+c.fuel*.73)} KG  /  ${c.fuel.toFixed(0)} L`,107,205,14,ivory,mono);
  const tank=a.tank+(kit?.litres??0);
  field(ctx,107,219,140,5,'#111b24');
  field(ctx,107,219,140*c.fuel/tank,5,'#b9d0ca');
  const airframeView={x:684,y:245,width:546,tilt:-.095,technical:true,twin:isTwin(a),time:1.85};
  drawAircraft(ctx,airframeView);
  const faults=damage.map((v,i)=>({v,i})).filter(({v})=>v<.95).sort((x,y)=>x.v-y.v).slice(0,2);
  faults.forEach(({v,i},n)=>{
    const x=994;
    const y=144+n*76;
    const localPoints=[[.105,.32],[.32,.28],[.489,.459],[.81,.30],[.46,.57]];
    const joints=localPoints.map(([px,py])=>{
      const point=aircraftPoint(airframeView,[px,.4+(py-.4)*1.47]);
      return [point.x,point.y];
    });
    const radius=i===0?7:9;
    oval(ctx,...joints[i],radius,radius,crimson);
    words(ctx,String(n+1),joints[i][0],joints[i][1]+4,i===0?10:12,'#ffffff',{align:'center',weight:800});
    oval(ctx,x-17,y-6,9,9,crimson);
    words(ctx,String(n+1),x-17,y-2,12,'#ffffff',{align:'center',weight:800});
    const name=i===0&&!isTwin(a)?'ENGINE':parts[i][0];
    words(ctx,`${name}  ${Math.round(v*100)}%`,x,y,16,crimson,mono);
    words(ctx,parts[i][1],x,y+20,12,ivory);
  });
  button(ctx,hits,'prev','‹',48,378,38,37);
  button(ctx,hits,'next','›',384,378,37,37);
  words(ctx,`${String(c.sortie+1).padStart(2,'0')}  ${sortie.name.toUpperCase()}`,97,394,17,ivory,{weight:800});
  words(ctx,`${operationNames[sortie.kind]} / ${sortie.site}`,98,412,12,muted);
  words(ctx,s.name.toUpperCase(),106,246,12,muted,mono);
  const refitRailY=429;
  words(ctx,'SELECT ONE REFIT',640,refitRailY-7,13,muted,{...mono,align:'center'});
  field(ctx,49,refitRailY,1182,163,'#12202ad9');
  refitCards(ctx,hits,c,signed);
  serviceRail(ctx,hits,c,options,damage);
}

function refitCards(ctx,hits,c,signed) {
  for(let j=0;j<3;j++){
    const i=(c.sortie%8)*3+j;
    const r=refits[i];
    const x=55+j*395;
    const y=436;
    const active=c.refit===i;
    poly(ctx,[[x,y],[x+360,y],[x+377,y+17],[x+377,y+146],[x,y+146]],
      active?'#314640':'#22343f',active?green:'#5d7480',1.4);
    refitIcon(ctx,r.icon,x+57,y+63);
    words(ctx,r.name.toUpperCase(),x+113,y+35,19,ivory,{weight:800});
    words(ctx,refitBenefit(r),x+113,y+55,11,amber,mono);
    words(ctx,`MASS ${signed(r.kg)} KG`,x+113,y+79,12,r.kg<0?green:crimson,mono);
    words(ctx,`FUEL ${signed(r.litres)} L`,x+238,y+79,12,r.litres>0?green:crimson,mono);
    for(const [k,v,positive] of [[113,r.kg,r.kg<0],[238,r.litres,r.litres>0]]){
      field(ctx,x+k,y+87,104,6,'#121c25');
      field(ctx,x+k,y+87,Math.min(104,28+Math.abs(v)*2.05),6,positive?green:crimson);
    }
    words(ctx,active?'FITTED':c.owned.includes(i)?'IN STORES':`${r.price} KR`,x+113,y+118,13,amber,mono);
    hits.push({id:`refit:${i}`,x,y,w:377,h:146});
  }
}

function serviceRail(ctx,hits,c,options,damage) {
  button(ctx,hits,'repair',`REPAIR  ${repairPrice(damage)} KR`,49,609,174,42);
  button(ctx,hits,'fuel','+12 L  /  3 KR PER L',232,609,189,42);
  button(ctx,hits,'emergency','EMERGENCY SERVICE',430,609,189,42);
  button(ctx,hits,'scheme',options.mouse?'MOUSE YOKE':'KEY YOKE',628,609,128,42);
  button(ctx,hits,'invert',options.invert?'PITCH INVERTED':'INVERT PITCH',765,609,139,42);
  button(ctx,hits,'dispatch','DISPATCH  ↗',1010,603,221,49,true);
  words(ctx,c.notice||manifest,49,681,12,c.notice?amber:muted,mono);
  words(ctx,`${c.feats.length}/24 FEATS`,1231,681,12,muted,{align:'right',mono:true});
}

export function radio(ctx,hits,f,credits) {
  const shade=ctx.createRadialGradient(640,360,50,640,360,685);
  shade.addColorStop(0,'#11171b25');
  shade.addColorStop(1,'#080f17eb');
  field(ctx,0,0,1280,720,shade);
  field(ctx,328,227,624,256,'#14222cf5');
  line(ctx,[[328,227],[952,227]],amber,2);
  words(ctx,`KESTREL BASE  /  ${f.gate.name.toUpperCase()}`,355,265,16,amber,mono);
  const cards=radioCards[f.gate.next];
  cards.forEach((card,i)=>{
    const x=354+i*290;
    const y=305;
    const affordable=credits>=card.cost;
    field(ctx,x,y,276,132,affordable?'#273b46':'#202b35');
    words(ctx,`0${i+1}`,x+17,y+33,17,affordable?amber:muted,mono);
    words(ctx,card.title,x+17,y+63,14,affordable?ivory:muted,{weight:800});
    words(ctx,affordable?card.detail:'Insufficient kr',x+17,y+92,11,muted);
    hits.push({id:`radio:${i}`,x,y,w:276,h:132});
  });
}

function chart(ctx,f) {
  const x=57;
  const y=185;
  const w=848;
  const h=399;
  field(ctx,x,y,w,h,'#14242e');
  for(let i=1;i<7;i++){
    line(ctx,[[x,y+i*h/7],[x+w,y+i*h/7]],'#536a7477',1);
  }
  for(let i=1;i<9;i++){
    line(ctx,[[x+i*w/9,y],[x+i*w/9,y+h]],'#536a744e',1);
  }
  const ridge=[[x,y+h]];
  for(let i=0;i<=27;i++){
    const q=i/27;
    ridge.push([x+q*w,y+h-(.13+Math.sin(q*8.8)**2*.14+hash(i+311)*.14)*h]);
  }
  ridge.push([x+w,y+h]);
  poly(ctx,ridge,'#304752');
  poly(ctx,[ridge[0],...ridge.slice(1,-1).map(([a,b],i)=>[a,b+28+hash(i)*37]),ridge.at(-1)],'#243b46');
  const samples=f.log.samples;
  const end=Math.max(1,f.time,samples.at(-1)?.time??0);
  const altitude=Math.max(88,...samples.map(s=>s.altitude))*1.12;
  if(samples.length){
    const traces=[
      {points:samples.map(s=>[x+s.time/end*w,y+h-16-s.altitude/altitude*(h-44)]),color:amber,fill:'#ffb34720'},
      {points:samples.map(s=>[x+s.time/end*w,y+h-16-Math.min(1,s.tension)*(h-72)]),color:crimson,fill:'#f4677620'},
    ];
    for(const trace of traces){
      const fill=ctx.createLinearGradient(0,y,0,y+h);
      fill.addColorStop(0,trace.fill);
      fill.addColorStop(1,'#00000000');
      poly(ctx,[...trace.points,[trace.points.at(-1)[0],y+h-16],[trace.points[0][0],y+h-16]],fill);
      ctx.save();
      ctx.shadowColor=trace.color;
      ctx.shadowBlur=12;
      line(ctx,trace.points,trace.color,3);
      ctx.restore();
      line(ctx,trace.points,trace.color,2);
    }
  }
  for(const [i,pin] of f.log.events.entries()){
    const px=x+Math.max(5,Math.min(w-6,pin.time/end*w));
    line(ctx,[[px,y+10],[px,y+h]],'#b4c6c58e',1);
    oval(ctx,px,y+10,4,4,ivory);
    const right=px>x+w-165;
    words(ctx,pin.label.toUpperCase(),px+(right?-7:7),y+27+(i%3)*16,10,ivory,{...mono,align:right?'right':'left'});
  }
  words(ctx,`${Math.round(altitude)} M`,x+8,y+h-9,10,muted,mono);
  words(ctx,`${Math.round(end)} S`,x+w-11,y+h-9,10,muted,{...mono,align:'right'});
}

export function debrief(ctx,hits,f,ledger) {
  blueprint(ctx);
  field(ctx,0,0,1280,103,'#101b25');
  words(ctx,'FLIGHT RECORDER',54,67,48,ivory,{weight:900});
  words(ctx,`${f.sortie.name.toUpperCase()}  /  ${f.result.reason.toUpperCase()}`,57,132,15,ivory,mono);
  words(ctx,'━ ALTITUDE',58,167,12,amber,mono);
  words(ctx,'━ TENSION',186,167,12,crimson,mono);
  chart(ctx,f);
  ctx.save();
  ctx.translate(1070,217);
  ctx.rotate(-.13);
  const inkRed='#f17a82';
  poly(ctx,[[-136,-79],[137,-79],[137,81],[-136,81]],'#83343a55',inkRed,5);
  poly(ctx,[[-126,-69],[127,-69],[127,71],[-126,71]],null,inkRed,1.5);
  words(ctx,'LANDING GRADE',0,-38,18,inkRed,{...mono,align:'center'});
  words(ctx,f.result.letter,0,60,105,inkRed,{weight:950,align:'center'});
  for(let i=0;i<70;i++){
    const side=i%4;
    const position=hash(i+510);
    const px=side<2?-133+position*267:(side===2?-135:135);
    const py=side<2?(side===0?-79:81):-76+position*154;
    oval(ctx,px,py,1+hash(i+570)*2,1,'#29313b99');
  }
  ctx.restore();
  const brass=ctx.createLinearGradient(1018,312,1122,416);
  brass.addColorStop(0,'#7a633b');
  brass.addColorStop(.4,'#e3ce93');
  brass.addColorStop(.7,'#8d7547');
  brass.addColorStop(1,'#c0a873');
  oval(ctx,1070,364,52,52,brass,'#d6bf83',2);
  oval(ctx,1070,364,42,42,null,'#c5ae75',1);
  words(ctx,ledger.newly.length?'FEAT':'REACH',1070,360,15,'#eddb9e',{...mono,align:'center'});
  words(ctx,ledger.newly.length?`+${ledger.newly.length}`:'1974',1070,381,14,'#eddb9e',{...mono,align:'center'});
  if(ledger.newly.length) words(ctx,ledger.newly[0].toUpperCase(),1070,438,13,'#e7d8a5',{...mono,align:'center'});
  for(const [i,[name,value]] of ledger.rows.entries()){
    const y=471+i*28;
    line(ctx,[[934,y+9],[1208,y+9]],'#557079',1);
    words(ctx,name,937,y,14,ivory);
    words(ctx,`+${value} KR`,1208,y,14,ivory,{...mono,align:'right'});
  }
  const c=f.result.contact;
  words(ctx,c?`SINK ${c.sink.toFixed(1)} M/S  /  OFFSET ${c.offset.toFixed(1)} M  /  CRAB ${c.crab.toFixed(0)}°  /  ROLLOUT ${Math.round(f.result.rollout.distance)} M`:
    'NO RUNWAY CONTACT',57,628,13,muted,mono);
  button(ctx,hits,'hangar','RETURN TO HANGAR  ↗',960,616,247,45,true);
}
