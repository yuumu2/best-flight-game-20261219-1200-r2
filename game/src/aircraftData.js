export const aircraft = [
  {name:'Kelpie', type:'K-14 • SINGLE PROP', mass:980, span:14.6, tank:72, speed:53, stall:19, roll:1.35, burn:0.26, hook:0.48, twin:false},
  {name:'Skua', type:'S-28 • TWIN PROP', mass:1650, span:19.2, tank:106, speed:57, stall:22, roll:0.93, burn:0.36, hook:0.51, twin:true},
  {name:'Tern', type:'T-9 • STOL SINGLE', mass:830, span:12.8, tank:65, speed:48, stall:17, roll:1.48, burn:0.23, hook:0.45, twin:false},
  {name:'Albatross', type:'A-36 • AMPHIBIAN TWIN', mass:1950, span:21.4, tank:132, speed:55, stall:23, roll:0.82, burn:0.40, hook:0.55, twin:true},
];

export const isTwin = (airframe) => Boolean(airframe.twin);
