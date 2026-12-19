export const sorties = [
  {name:'Gannet Freight', sector:0, tide:0, kind:'drop', site:'Trawler Svale', mass:350, pay:760, cross:2, span:760},
  {name:'Helga Pickup', sector:0, tide:1, kind:'snatch', site:'Wreck of Helga', mass:245, pay:810, cross:-3, span:890},
  {name:'Anvil Water Run', sector:1, tide:1, kind:'fire', site:'Anvil Lake', mass:95, pay:880, cross:4, span:930},
  {name:'Hrafn Approach', sector:1, tide:2, kind:'drop', site:'Hrafn Ledge', mass:510, pay:960, cross:-5, span:980},
  {name:'Borealis Lift', sector:2, tide:3, kind:'snatch', site:'Rig Borealis-7', mass:420, pay:1050, cross:6, span:1040},
  {name:'White Line Relay', sector:2, tide:3, kind:'fire', site:'Rime Lake', mass:120, pay:1150, cross:-7, span:1140},
  {name:'Narrow Passage', sector:0, tide:2, kind:'drop', site:'Trawler Eider', mass:380, pay:1200, cross:7, span:1000},
  {name:'Cold Current', sector:1, tide:2, kind:'snatch', site:'Sable Shoal', mass:335, pay:1250, cross:-6, span:1050},
  {name:'Ember Sound', sector:1, tide:3, kind:'fire', site:'Mirror Tarn', mass:110, pay:1300, cross:8, span:1100},
  {name:'Northbound Stores', sector:2, tide:1, kind:'drop', site:'Rig Polaris-4', mass:480, pay:1360, cross:-8, span:1150},
  {name:'Breakwater Rescue', sector:0, tide:3, kind:'snatch', site:'Cormorant Reef', mass:395, pay:1430, cross:9, span:1180},
  {name:'Last Light Relay', sector:2, tide:3, kind:'fire', site:'Glacier Pool', mass:130, pay:1500, cross:-10, span:1240},
];

export const stageNames = ['Outbound','Sling operation','Recovery'];

export const operationNames = {
  drop:'Precision Sling Drop',
  snatch:'Skyhook Snatch',
  fire:'Lake-Scoop Fire Relay',
};
