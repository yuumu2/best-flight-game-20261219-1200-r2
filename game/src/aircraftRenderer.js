import {line,oval,poly} from './worldRenderer.js';

const fuselage = [[.02,.46],[.05,.36],[.12,.30],[.22,.26],[.34,.24],[.52,.24],
  [.68,.27],[.82,.30],[.93,.28],[.99,.30],[.99,.40],[.90,.44],
  [.78,.50],[.60,.56],[.40,.58],[.22,.56],[.10,.52],[.04,.50]];

const wingRoot = [[.30,.24],[.47,.26],[.47,.295],[.30,.275]];
const wingChordScale = .5;
const tail = [[.84,.31],[.905,.10],[.966,.105],[.991,.32],[.94,.42]];

function wingPoint(chord,span) {
  const [leading,trailing] = wingRoot;
  const scaledChord = chord*wingChordScale;
  return [
    leading[0]+(trailing[0]-leading[0])*scaledChord+.102*span,
    leading[1]+(trailing[1]-leading[1])*scaledChord+.72*span,
  ];
}

function wingPanel(tip,chord=1) {
  return [wingPoint(0,0),wingPoint(chord,0),wingPoint(chord,tip),wingPoint(0,tip)];
}

export function drawAircraft(ctx, spec) {
  const {x,y,width,tilt=0,color='#e64f35',time=0,twin=false,technical=false} = spec;
  const depth = width*.47;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(tilt);
  ctx.translate(-width*.49,-depth*.43);
  const a = (points)=>points.map(([px,py])=>[px*width,py*depth]);
  const skin = ctx.createLinearGradient(0,depth*.24,0,depth*.63);
  skin.addColorStop(0,'#ff9676');
  skin.addColorStop(.28,color);
  skin.addColorStop(.61,'#bd4839');
  skin.addColorStop(1,'#7f3c36');
  const farTip=-.75;
  poly(ctx,a(wingPanel(farTip)),'#9c4139','#ded1be',1.1);
  poly(ctx,a(wingPanel(farTip,.13)),'#dfcec1');
  poly(ctx,a(tail),skin,'#ff9d7c',1);
  poly(ctx,a([[.88,.43],[.83,.62],[.97,.64],[1,.43]]),'#a74940','#cbb4a3',1);
  for (const [bx,ax,ay] of [[.35,.29,.85],[.43,.46,.94]]) {
    line(ctx,a([[bx,.54],[ax,ay]]),'#c0c5bd',width*.011);
    oval(ctx,ax*width,ay*depth,width*.047,width*.046,'#151f25','#789091',1.1);
    oval(ctx,ax*width,ay*depth,width*.021,width*.022,'#9da7a4','#303d46',1);
  }
  line(ctx,a([[.94,.44],[.94,.64]]),'#849494',2);
  oval(ctx,.94*width,.66*depth,width*.017,width*.017,'#1a2830');
  line(ctx,a([[.29,.85],[.46,.94]]),'#63777c',width*.008);
  poly(ctx,a(fuselage),skin,'#ffc3a8',Math.max(1,width*.0043));
  poly(ctx,a([[.043,.45],[.21,.465],[.43,.474],[.66,.445],[.92,.367],[.987,.355],[.94,.402],[.68,.481],[.47,.525],[.24,.513],[.084,.494]]),'#d5d2c7');
  poly(ctx,a([[.283,.287],[.348,.267],[.511,.268],[.543,.39],[.298,.40]]),'#182e3a','#f1a78d',1.1);
  poly(ctx,a([[.304,.299],[.355,.279],[.468,.281],[.413,.319],[.301,.359]]),'#597988');
  for (const x of [.36,.447,.51]) line(ctx,a([[x,.279],[x+.014,.399]]),'#c68b77',width*.006);
  const rootLeading = wingPoint(0,0);
  const rootTrailing = wingPoint(1,0);
  const rootThickness = wingRoot[2][1]-wingRoot[1][1];
  poly(ctx,a([rootLeading,rootTrailing,
    [rootTrailing[0],rootTrailing[1]+rootThickness],
    [rootLeading[0],rootLeading[1]+rootThickness],
  ]),'#d9d7ca');
  line(ctx,a([[.34,.47],[.52,.59],[.72,.46]]),'#bac5c2',width*.008);
  const wingSkin = ctx.createLinearGradient(...a([wingPoint(.2,0),wingPoint(.7,1)]).flat());
  wingSkin.addColorStop(0,'#9c4840');
  wingSkin.addColorStop(.51,color);
  wingSkin.addColorStop(.85,'#ef6c53');
  wingSkin.addColorStop(1,'#ad433d');
  poly(ctx,a(wingPanel(1)),wingSkin,'#e9b8a2',Math.max(1,width*.004));
  poly(ctx,a(wingPanel(1,.13)),'#c8c6bc');
  line(ctx,a([wingPoint(.83,.19),wingPoint(.83,.9),wingPoint(.39,.9)]),'#6e3935',1.3);
  if (twin) {
    prop(ctx,.236*width,.016*depth,width*.67,time+1.4,technical);
    prop(ctx,.395*width,.59*depth,width*.67,time,technical);
  } else {
    prop(ctx,.02*width,.42*depth,width,time,technical);
  }
  oval(ctx,...a([wingPoint(.12,1)])[0],width*.012,width*.008,'#e6efeb');
  if (technical) drawCutaway(ctx,width,depth);
  ctx.restore();
}

function prop(ctx,x,y,w,time,edgeOn) {
  ctx.save();
  ctx.translate(x,y);
  if(edgeOn) {
    oval(ctx,0,0,w*.004,w*.15,'#b7cbd054');
    line(ctx,[[0,-w*.148],[0,w*.148]],'#dce7dc',Math.max(1,w*.0025));
  } else {
    oval(ctx,0,0,w*.022,w*.15,'#b7cbd03c','#c1d0ce71',1);
    oval(ctx,0,0,w*.036,w*.148,null,'#dbe4df41',1);
    for (const offset of [0,Math.PI/2]) {
      const phase = time*39+offset;
      line(ctx,[[Math.cos(phase)*w*.025,Math.sin(phase)*w*.145],[-Math.cos(phase)*w*.025,-Math.sin(phase)*w*.145]],
        '#e8f0e69c',Math.max(1,w*.007));
    }
  }
  const hub=(edgeOn?.011:.022)*w;
  poly(ctx,[[-w*.037,0],[0,-hub],[w*.032,-hub*.88],[w*.032,hub*.82],[0,hub]],'#bdc1b8','#eef2e5',1);
  ctx.restore();
}

function drawCutaway(ctx,w,d) {
  const A=(x,y)=>[x*w,y*d];
  poly(ctx,[[.107,.33],[.246,.3],[.271,.46],[.136,.482]].map(([x,y])=>A(x,y)),
    '#34454b','#c3d1c7',1.3);
  for(let i=0;i<5;i++){
    const x=.13+i*.019;
    line(ctx,[A(x,.353),A(x+.025,.427),A(x+.013,.458)],'#a8b7ad',2.6);
  }
  poly(ctx,[[.54,.287],[.735,.307],[.749,.429],[.559,.477]].map(([x,y])=>A(x,y)),
    '#43555b','#b5c3b9',1.1);
  for(let i=0;i<4;i++){
    const x=.56+i*.045;
    line(ctx,[A(x,.307),A(x+.015,.465-i*.012)],'#9cafa6',1.5);
  }
  line(ctx,[A(.558,.375),A(.725,.369)],'#d0d8c7',1.7);
  oval(ctx,...A(.489,.459),w*.034,d*.061,'#45565d','#c5cbbf',1.3);
  oval(ctx,...A(.489,.459),w*.019,d*.039,null,'#cfd9ca',1.3);
}
