export const refits = [
  {name:'Alloy Drum', icon:'drum', kg:-16, litres:-3, price:220, effect:'drum', gain:0.15},
  {name:'Auxiliary Tank', icon:'tank', kg:27, litres:20, price:310, effect:'range', gain:0.06},
  {name:'Slotted Flaps', icon:'wing', kg:19, litres:-5, price:270, effect:'stall', gain:3},
  {name:'Oil Cooler', icon:'drum', kg:15, litres:-4, price:260, effect:'cool', gain:10},
  {name:'Light Seats', icon:'tank', kg:-31, litres:-7, price:240, effect:'range', gain:0.03},
  {name:'Damped Yoke', icon:'wing', kg:12, litres:-3, price:280, effect:'trim', gain:0.18},
  {name:'Ceramic Sleeve', icon:'drum', kg:10, litres:-2, price:330, effect:'drum', gain:0.23},
  {name:'Bladder Cell', icon:'tank', kg:17, litres:15, price:300, effect:'range', gain:0.08},
  {name:'Wide Tyres', icon:'wing', kg:22, litres:-5, price:230, effect:'gear', gain:0.22},
  {name:'Reef Hook', icon:'drum', kg:14, litres:-2, price:290, effect:'capture', gain:5},
  {name:'Lean Jets', icon:'tank', kg:-7, litres:-5, price:300, effect:'range', gain:0.16},
  {name:'Ice Boots', icon:'wing', kg:20, litres:-4, price:350, effect:'trim', gain:0.30},
  {name:'Steel Drum', icon:'drum', kg:24, litres:-4, price:360, effect:'drum', gain:0.27},
  {name:'Long Range Cell', icon:'tank', kg:30, litres:22, price:390, effect:'range', gain:0.08},
  {name:'Fowler Flaps', icon:'wing', kg:23, litres:-5, price:350, effect:'stall', gain:4},
  {name:'Cold Air Intake', icon:'drum', kg:11, litres:-3, price:310, effect:'cool', gain:13},
  {name:'Canvas Interior', icon:'tank', kg:-25, litres:-4, price:270, effect:'range', gain:0.06},
  {name:'Balance Tabs', icon:'wing', kg:8, litres:-2, price:300, effect:'trim', gain:0.25},
  {name:'Reinforced Cable', icon:'drum', kg:20, litres:-3, price:410, effect:'drum', gain:0.25},
  {name:'Tip Tanks', icon:'tank', kg:26, litres:18, price:380, effect:'range', gain:0.10},
  {name:'Tundra Gear', icon:'wing', kg:25, litres:-5, price:330, effect:'gear', gain:0.30},
  {name:'Guided Hook', icon:'drum', kg:16, litres:-3, price:370, effect:'capture', gain:8},
  {name:'Economy Carburettor', icon:'tank', kg:-4, litres:-3, price:340, effect:'range', gain:0.13},
  {name:'Balanced Ailerons', icon:'wing', kg:14, litres:-3, price:360, effect:'trim', gain:0.28},
];

export const feats = [
  ['First Dispatch', f=>!f.result.crashed],
  ['Ring True', f=>f.stats.drop],
  ['Skyhook', f=>f.stats.snatch],
  ['Fire Watch', f=>f.stats.water && f.success],
  ['Fine Touch', f=>f.result.letter==='S'],
  ['Storm Rider', f=>f.stats.landedCrest && !f.result.crashed],
  ['Low Country', f=>f.stats.lowPass && f.success],
  ['Cable Tender', f=>f.winch.peak<.58 && f.success],
  ['Reserve Tank', f=>f.plane.fuel>24 && f.success && !f.result.crashed],
  ['No Scars', f=>f.plane.damage.every(v=>v>.95) && f.success && !f.result.crashed],
  ['Heavy Lift', f=>f.winch.mass>=420 && f.success],
  ['The Basalt Reach', (f,completed)=>completed.length===12 && !f.result.crashed],
  ['Steady Drum', f=>f.success && f.winch.peak<.7],
  ['Soft Wheels', f=>f.result.contact?.sink<1.5 && !f.result.crashed],
  ['Centreline', f=>f.result.contact?.offset<3 && !f.result.crashed],
  ['Straight In', f=>f.result.contact?.crab<5 && !f.result.crashed],
  ['Full Delivery', f=>f.stats.drop && !f.result.crashed],
  ['Home with Cargo', f=>f.stats.snatch && !f.result.crashed],
  ['Water Carrier', f=>f.stats.water && f.success && !f.result.crashed],
  ['Cool Running', f=>f.plane.cht<190 && f.success],
  ['Fuel to Spare', f=>f.plane.fuel>35 && f.success],
  ['Drum Keeper', f=>f.plane.damage[2]>.9 && f.success],
  ['Clean Surfaces', f=>f.plane.damage[3]>.95 && f.success],
  ['Heavy Homecoming', f=>f.winch.mass>=450 && f.success && !f.result.crashed],
];

export const radioCards = {
  1:[
    {title:'WAIT FOR THE TROUGH',cost:120,detail:'120 kr · +480 m storm clearance · +6 hPa'},
    {title:'TAKE THE PRIORITY LOAD',cost:0,detail:'0 kr · +45 kg slung'},
  ],
  2:[
    {title:'DRAW THE BASE RESERVE',cost:100,detail:'100 kr · +8 L fuel allowance'},
    {title:'TAKE THE DIRECT RETURN',cost:0,detail:'0 kr · feat awards locked on this sortie'},
  ],
};

export function settle(f,c,index) {
  const success = f.success && !f.result.crashed;
  if (!f.result.crashed && !c.completed.includes(index)) c.completed.push(index);
  const newly = f.featLock || f.result.crashed ? [] : feats.filter(([name,valid])=>!c.feats.includes(name) && valid(f,c.completed)).map(([name])=>name);
  c.feats.push(...newly);
  const base = Math.round(f.sortie.pay*f.weather.pay*(f.patch?.56:1)*(f.result.crashed?.38:1));
  const bonus = f.bonus && success ? Math.round(base*.42) : 0;
  const landing = ['S','A','B'].includes(f.result.letter) ? 150 : 0;
  const featPay = newly.length*50;
  c.credits += base+bonus+landing+featPay;
  c.fleet[c.aircraft] = f.plane.damage.slice();
  c.reserves[c.aircraft] = f.plane.fuel;
  c.fuel = f.plane.fuel;
  return {newly, rows:[['Dispatch pay',base],['Payload bonus',bonus],['Landing premium',landing],['Feat bonus',featPay]]};
}
