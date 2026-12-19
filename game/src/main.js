import {aircraft,isTwin} from './aircraftData.js';
import {sorties} from './sortiesData.js';
import {sectorFront} from './sectorsData.js';
import {refits,settle,radioCards} from './campaignData.js';
import {freshDamage,patchDamage,repairPrice} from './damageModel.js';
import {step} from './flightPhysics.js';
import {capture,choose,dispatch,tick} from './missionDirector.js';
import {palettes} from './palettes.js';
import {cameraRig} from './cameraRig.js';
import {drawWorld,drawRunway,vessel,lights,oval,line,poly} from './worldRenderer.js';
import {drawAircraft} from './aircraftRenderer.js';
import {cable,payload,plumb} from './cableRenderer.js';
import {cockpit,cockpitGlass,wiper} from './cockpitRenderer.js';
import {particles,rain,waterSpray} from './particles.js';
import {drawHud} from './hud.js';
import {title,hangar,radio,debrief} from './screens.js';
import {audioEngine} from './audioEngine.js';
import {bindInput} from './input.js';
import {qaScene} from './qaScenes.js';

const canvas=document.querySelector('canvas');
const ctx=canvas.getContext('2d',{alpha:false});
const audio=audioEngine();
const fixture=qaScene(new URLSearchParams(location.search).get('scene'));
const hits=[];
const storageKey='slingline-r1';
const options={mouse:false,invert:false};
const campaign={
  aircraft:0,sortie:0,credits:1450,refit:null,fuel:54,reserves:aircraft.map((a,i)=>i===1?72:Math.round(a.tank*.75)),
  fleet:aircraft.map(()=>freshDamage()),owned:[],completed:[],feats:[],patch:false,notice:'',
};
let state='TITLE';
let flight=null;
let ledger=null;
let cockpitView=false;
let last=0;
let accumulator=0;

load();
const input=bindInput(canvas,onInput,audio.unlock);
requestAnimationFrame(frame);

function load() {
  try {
    const saved=JSON.parse(localStorage.getItem(storageKey));
    if(saved?.version!==1) return;
    Object.assign(campaign,saved.campaign,{notice:''});
    campaign.reserves=aircraft.map((a,i)=>campaign.reserves?.[i]??(i===1?72:Math.round(a.tank*.75)));
    campaign.fleet=aircraft.map((a,i)=>campaign.fleet?.[i]??freshDamage());
    Object.assign(options,saved.options);
  } catch {
    // Local storage can be disabled when the game is embedded.
  }
}

function save() {
  try {
    localStorage.setItem(storageKey,JSON.stringify({version:1,campaign,options}));
  } catch {
    // A session can continue in memory.
  }
}

function tank() {
  return aircraft[campaign.aircraft].tank+(refits[campaign.refit]?.litres??0);
}

function service() {
  campaign.fleet[campaign.aircraft]=patchDamage(campaign.fleet[campaign.aircraft]);
  campaign.fuel=Math.max(campaign.fuel,28);
  campaign.patch=true;
  campaign.notice='Emergency service applied · 40% condition minimum · reserve fuel · reduced pay.';
}

function startFlight() {
  if(campaign.fuel<15 || campaign.fleet[campaign.aircraft][0]<.25) service();
  flight=dispatch(sorties[campaign.sortie],aircraft[campaign.aircraft],{
    fuel:campaign.fuel,damage:campaign.fleet[campaign.aircraft],refit:refits[campaign.refit],patch:campaign.patch,
  });
  flight.tank=tank();
  state='FLIGHT';
  cockpitView=false;
  input.reset();
}

function activate(id) {
  if(fixture || !id) return;
  if(id==='hangar'){
    state='HANGAR';
    campaign.notice='';
    return;
  }
  if(state==='RADIO_DECISION' && id.startsWith('radio:')){
    const n=Number(id.slice(6));
    const card=radioCards[flight.gate.next]?.[n];
    if(!card || card.cost>campaign.credits) return;
    campaign.credits-=choose(flight,n,campaign.credits);
    state='FLIGHT';
    save();
    return;
  }
  if(state!=='HANGAR') return;
  campaign.notice='';
  switch(id){
    case 'dispatch':startFlight();break;
    case 'aircraft':
      campaign.reserves[campaign.aircraft]=campaign.fuel;
      campaign.aircraft=(campaign.aircraft+1)%aircraft.length;
      campaign.fuel=Math.min(tank(),campaign.reserves[campaign.aircraft]);
      break;
    case 'prev':campaign.sortie=(campaign.sortie+sorties.length-1)%sorties.length;break;
    case 'next':campaign.sortie=(campaign.sortie+1)%sorties.length;break;
    case 'scheme':options.mouse=!options.mouse;break;
    case 'invert':options.invert=!options.invert;break;
    case 'emergency':service();break;
    case 'repair':{
      const price=repairPrice(campaign.fleet[campaign.aircraft]);
      if(campaign.credits<price) campaign.notice='Insufficient kr for a full repair. Emergency service is available.';
      else {
        campaign.credits-=price;
        campaign.fleet[campaign.aircraft]=freshDamage();
        campaign.patch=false;
      }
      break;
    }
    case 'fuel':{
      const amount=Math.max(0,Math.min(12,Math.floor(campaign.credits/3),Math.ceil(tank()-campaign.fuel)));
      campaign.credits-=amount*3;
      campaign.fuel=Math.min(tank(),campaign.fuel+amount);
      if(!amount) campaign.notice=campaign.fuel>=tank()?'Tank full.':'Insufficient kr for fuel.';
      break;
    }
    default:{
      if(!id.startsWith('refit:')) return;
      const i=Number(id.slice(6));
      if(campaign.refit===i) campaign.refit=null;
      else if(campaign.owned.includes(i)) campaign.refit=i;
      else if(campaign.credits>=refits[i].price){
        campaign.credits-=refits[i].price;
        campaign.owned.push(i);
        campaign.refit=i;
      } else campaign.notice='Insufficient kr for this refit.';
      campaign.fuel=Math.min(campaign.fuel,tank());
    }
  }
  save();
}

function onInput(code,x,y) {
  if(fixture) return;
  if(code==='pointer') {
    activate(hits.findLast(b=>x>=b.x && x<=b.x+b.w && y>=b.y && y<=b.y+b.h)?.id);
  } else if(code==='KeyM'){
    const muted=audio.toggle();
    campaign.notice=muted?'Audio muted.':'Audio enabled.';
  } else if(code==='KeyV' && (state==='FLIGHT'||state==='RADIO_DECISION')){
    cockpitView=!cockpitView;
  } else if((state==='TITLE' && (code==='Enter'||code==='Space')) || (state==='DEBRIEF' && code==='Enter')){
    activate('hangar');
  } else if(state==='HANGAR' && code==='Enter'){
    activate('dispatch');
  } else if(state==='RADIO_DECISION' && (code==='Digit1'||code==='Digit2')){
    activate(code==='Digit1'?'radio:0':'radio:1');
  }
}

function frame(now) {
  const dt=last ? Math.min(.12,(now-last)/1000) : 0;
  last=now;
  if(!fixture && (state==='FLIGHT'||state==='RADIO_DECISION')){
    accumulator+=dt;
    while(accumulator>=step){
      tick(flight,input.sample(step,options),step);
      accumulator-=step;
      if(flight.result){
        ledger=settle(flight,campaign,campaign.sortie);
        campaign.patch=false;
        if(!flight.result.crashed) campaign.sortie=(campaign.sortie+1)%sorties.length;
        state='DEBRIEF';
        save();
        accumulator=0;
        break;
      }
      state=flight.gate?'RADIO_DECISION':'FLIGHT';
    }
  } else accumulator=0;
  const audible=state==='FLIGHT'||state==='RADIO_DECISION';
  audio.update(flight,audible);
  render();
  if(!fixture) requestAnimationFrame(frame);
}

const titleArt=qaScene('cover');

function render() {
  hits.length=0;
  const screen=fixture?.state??state;
  if(screen==='TITLE'){
    drawFlight(titleArt.flight,titleArt,true);
    title(ctx,hits);
  } else if(screen==='HANGAR'){
    hangar(ctx,hits,fixture?.campaign??campaign,options);
  } else if(screen==='DEBRIEF'){
    debrief(ctx,hits,fixture?.flight??flight,fixture?.ledger??ledger);
  } else {
    drawFlight(fixture?.flight??flight,fixture??{cockpit:cockpitView,index:campaign.sortie});
    if(screen==='RADIO_DECISION') radio(ctx,hits,flight,campaign.credits);
  }
}

function drawFlight(f,scene,hideHud=false) {
  const view=!!scene.cockpit;
  const cover=!!scene.cover;
  const p=f.plane;
  const w=f.winch;
  const palette=palettes[cover?0:scene.approach?2:sectorFront(f.sortie,f.weather.distance)];
  const c=cameraRig(f,view);
  if(cover){c.roll=-.072;c.horizon=284;}
  if(scene.approach){c.roll=-.029;c.horizon=298;}
  drawWorld(ctx,c,palette,f.weather,{cover});
  const lamps=drawRunway(ctx,f,c,scene.approach);
  if(view) cockpitGlass(ctx);
  const ready=capture(f).ok;
  let hero={...c.hero,width:c.hero.width*(isTwin(p.airframe)?1.16:1)};
  let hook=c.payload;
  let ring=null;
  if(cover){
    hero={x:434,y:270,tilt:-.151,width:366};
    hook={x:724,y:455,size:55};
    ring=vessel(ctx,599,485,440,f.time,false);
    lamps.push({x:916,y:458,color:'#f5e3b9',strength:28,beam:true});
  } else if(f.stage===1 && !view){
    const t=c.project(f.target);
    const workDistance=Math.hypot(f.target.x-w.x,f.target.z-w.z);
    const close=Math.max(0,1-workDistance/176);
    const q=c.bank(t);
    const x=(1-close)*q.x+close*(hook.x+(f.target.z-w.z)*2.15);
    const y=(1-close)*q.y+close*(hook.y+Math.max(20,(w.y-f.target.y)*2.05));
    if((q.visible || close>.35) && x>-240 && x<1480 && y>120 && y<765){
      if(f.sortie.sector===0){
        const width=Math.min(359,Math.max(85,t.scale*23,close*303));
        ring=vessel(ctx,x-width*.28,y-width*.1044,width,f.time,ready);
        if(width>180) lamps.push({x:x+width*.44,y:y-width*.166,color:'#f5e3b9',strength:17,beam:true});
      } else {
        const width=48+close*118;
        poly(ctx,[[x-width,y+6],[x-width*.56,y-21],[x+width*.73,y-24],[x+width,y-2],[x+width*.74,y+19]],'#516b72','#90a4a6',1.2);
        oval(ctx,x,y,width*.28,10,'#243f47',ready?'#c3f1a7':'#e6c473',2.8);
        if(f.operation==='fire') {
          for(let i=0;i<5;i++){
            const xx=x+34+i*12;
            const top=y-38-Math.sin(f.time*8+i)*12;
            poly(ctx,[[xx-10,y],[xx,top],[xx+8,y-17],[xx+16,y]],i%2?'#d5a053':'#aa5644');
          }
        }
        ring={x,y};
      }
      if(ring) waterSpray(ctx,ring,f.splash,f.time);
    }
  }
  if(!view){
    const anchor={x:hero.x+7,y:hero.y+15};
    const shadowY=cover?581:Math.min(704,hero.y+77+p.y*1.08);
    const shadowX=cover?467:hero.x+24;
    const shadow=ctx.createRadialGradient(shadowX,shadowY,5,shadowX,shadowY,hero.width*.43);
    shadow.addColorStop(0,'#071a258a');
    shadow.addColorStop(1,'#071a2500');
    oval(ctx,shadowX,shadowY,hero.width*.5,14+p.y*.032,shadow);
    if(ring && !cover) plumb(ctx,hook,ring,ready);
    if(cover) {
      oval(ctx,ring.x,ring.y+1,29,7,'#17272a68');
      line(ctx,[[hook.x+1,hook.y+37],[ring.x,ring.y]],'#e7dab774',1);
    }
    cable(ctx,anchor,hook,w.tension,f.time,cover?.26:1);
    payload(ctx,hook,w.attached?(f.sortie.kind==='fire'?'fire':'crate'):'hook');
    if(f.released?.target && f.stage===1){
      const crate=c.bank(c.project(f.released));
      const t=ring??crate;
      const blend=Math.min(1,f.released.dropTime*.9);
      payload(ctx,{x:hook.x+(t.x-hook.x)*blend,y:hook.y+(t.y-hook.y)*blend,size:hook.size},'crate',false);
    }
    particles(ctx,f,c,hero);
    drawAircraft(ctx,{...hero,color:palette.hero,time:f.time,twin:isTwin(p.airframe)});
    lamps.push({x:hero.x+hero.width*.12,y:hero.y+hero.width*.23,color:'#dbece9',strength:cover?14:10+Math.pow(Math.max(0,Math.sin(f.time*7)),12)*14});
  } else {
    particles(ctx,f,c,hero);
    if(p.damage[0]<.69) lamps.push({x:134,y:386,color:'#cbdde8',strength:39});
  }
  lights(ctx,lamps);
  rain(ctx,f,view);
  if(view){
    wiper(ctx,f.time);
    cockpit(ctx,f);
  }
  if(!hideHud) drawHud(ctx,f,{...scene,hold:fixture?0:input.hold});
}
