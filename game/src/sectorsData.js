export const sectors = [
  {name:'Skerry Shelf', landmarks:['Kestrel Narrows Aerodrome','Gannet Rock Light','Tern Sound','Wreck of Helga'], front:0},
  {name:'Iron Fjords', landmarks:['Valkyrie Cliff Strip','Anvil Lake','Hrafn Ledge','Sigrid Narrows'], front:2},
  {name:'Pack-Ice Rigline', landmarks:['Rig Borealis-7','Rime Lake','North Spur','Isbjørn Strip'], front:3},
];

export const barometers = [1018,1001,983,966];

export function sectorFront(sortie,wallDistance) {
  if(wallDistance<0) return 4;
  if(sortie.sector===0 && sortie.tide===1) return 1;
  return sectors[sortie.sector].front;
}
