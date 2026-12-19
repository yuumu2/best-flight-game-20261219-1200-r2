import {aircraft} from './aircraftData.js';
import {sorties} from './sortiesData.js';
import {dispatch} from './missionDirector.js';
import {freshDamage} from './damageModel.js';

function shot(index,vehicle=0) {
  return dispatch(sorties[index],aircraft[vehicle],{fuel:48,damage:[1,1,1,1,1],refit:null,patch:false});
}

function cover() {
  const flight=shot(0);
  Object.assign(flight,{time:38.65,stage:1,operation:'drop',radio:'MAREN LIND · KESTREL BASE / Crate over the ring. Drop on my mark.'});
  Object.assign(flight.plane,{x:951,z:0,y:82,speed:36,throttle:.57});
  Object.assign(flight.winch,{length:63,tension:.66,heat:.32,mass:350,x:977,z:21,y:13});
  Object.assign(flight.weather,{time:38.65,distance:1320,crest:.13});
  flight.target={x:988,z:21,y:5};
  return {state:'FLIGHT',index:0,flight,cover:true};
}

function cockpitShot() {
  const flight=shot(3,1);
  Object.assign(flight,{time:101.6,stage:2,radio:'MAREN LIND · KESTREL BASE / RWY 27. Two red, two white. Hold the centreline.'});
  Object.assign(flight.plane,{x:2000,z:-4,y:38,speed:29,throttle:.43,cht:216});
  flight.plane.damage=[.46,.8,.93,.86,.95];
  Object.assign(flight.winch,{length:3,attached:false,tension:.09,heat:.16});
  Object.assign(flight.weather,{time:101.6,distance:510,crest:.88,wind:-13});
  flight.runway={x:2366,z:0,y:0,width:46,length:460};
  flight.target=flight.runway;
  return {state:'FLIGHT',index:3,flight,cockpit:true,approach:true};
}

function hangarShot() {
  return {state:'HANGAR',campaign:{aircraft:0,sortie:0,credits:1840,fuel:49,
    fleet:aircraft.map((a,i)=>i===0?[.57,1,.76,.97,.94]:freshDamage()),refit:null,owned:[],feats:[],notice:''}};
}

function debriefShot() {
  const flight=shot(3);
  flight.time=132;
  flight.log.samples=Array.from({length:265},(_,i)=>{
    const time=i/2;
    const altitude=time<27?47+time*1.32:time<55?84-(time-27)*1.65
      :time<87?38+(time-55)*2.1:Math.max(1.65,106-(time-87)*2.65);
    const tension=time<88?.2+Math.abs(Math.sin(time*.13)*Math.sin(time*.044+1.4))*.64:.055;
    return {time,altitude:altitude+Math.sin(time*.21)*Math.min(5,altitude*.16),tension};
  });
  flight.log.events=[
    {time:25,label:'Outbound gate'},{time:51,label:'Rig approach'},{time:69,label:'Deck delivery'},
    {time:89,label:'Recovery gate'},{time:126,label:'Touchdown'},
  ];
  flight.result={letter:'A',reason:'Full stop',contact:{sink:1.4,offset:2.3,crab:3.5},rollout:{distance:103}};
  return {state:'DEBRIEF',flight,ledger:{newly:['Ring True'],rows:[
    ['Dispatch pay',1280],['Payload bonus',538],['Landing premium',150],['Feat bonus',50],
  ]}};
}

export function qaScene(name) {
  const scenes={cover,cockpit:cockpitShot,hangar:hangarShot,debrief:debriefShot};
  return Object.hasOwn(scenes,name)?scenes[name]():null;
}
