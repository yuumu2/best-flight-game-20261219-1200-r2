export const aircraft = [
  {name:'Kelpie', type:'K-14 • SINGLE PROP', mass:980, span:14.6, tank:72, speed:53, stall:19, roll:1.35, burn:0.26, hook:0.48},
  {name:'Skua', type:'S-28 • TWIN PROP', mass:1650, span:19.2, tank:106, speed:57, stall:22, roll:0.93, burn:0.36, hook:0.51},
];

export const isTwin = (airframe) => airframe.name === aircraft[1].name;
