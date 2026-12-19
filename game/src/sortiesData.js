export const sorties = [
  {name:'Gannet Freight', sector:0, tide:0, kind:'drop', site:'Trawler Svale', mass:350, pay:760, cross:2, span:760},
  {name:'Helga Pickup', sector:0, tide:1, kind:'snatch', site:'Wreck of Helga', mass:245, pay:810, cross:-3, span:890},
  {name:'Anvil Water Run', sector:1, tide:1, kind:'fire', site:'Anvil Lake', mass:95, pay:880, cross:4, span:930},
  {name:'Hrafn Approach', sector:1, tide:2, kind:'drop', site:'Hrafn Ledge', mass:510, pay:960, cross:-5, span:980},
  {name:'Borealis Lift', sector:2, tide:3, kind:'snatch', site:'Rig Borealis-7', mass:420, pay:1050, cross:6, span:1040},
  {name:'White Line Relay', sector:2, tide:3, kind:'fire', site:'Rime Lake', mass:120, pay:1150, cross:-7, span:1140},
];

export const stageNames = ['Outbound','Sling operation','Recovery'];

export const operationNames = {
  drop:'Precision Sling Drop',
  snatch:'Skyhook Snatch',
  fire:'Lake-Scoop Fire Relay',
};
