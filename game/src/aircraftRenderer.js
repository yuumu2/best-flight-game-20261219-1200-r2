import {line,oval,poly} from './worldRenderer.js';

const fuselage = [[.02,.46],[.05,.36],[.12,.30],[.22,.26],[.34,.24],[.52,.24],
  [.68,.27],[.82,.30],[.93,.28],[.99,.30],[.99,.40],[.90,.44],
  [.78,.50],[.60,.56],[.40,.58],[.22,.56],[.10,.52],[.04,.50]];

const wingRoot = [[.30,.24],[.47,.26],[.47,.295],[.30,.275]];
const profileY = (value) => .4+(value-.4)*1.47;
const tail = [[.74,profileY(.283)],[.82,profileY(.30)],[.86,profileY(.26)],
  [.905,0],[.966,.015],[.991,profileY(.30)],[.99,profileY(.40)],
  [.93,profileY(.28)],[.82,profileY(.30)]];

function wingPoint(chord,span) {
  const [leading,trailing] = wingRoot;
  const fraction = Math.min(1,Math.abs(span));
  const taper = 1-.2*fraction;
  const far=span<0;
  return [
    leading[0]+(trailing[0]-leading[0])*chord*taper+(far?.30:-.40)*fraction,
    profileY(leading[1])+(profileY(trailing[1])-profileY(leading[1]))*chord*taper
      +(far?.12:-.16)*fraction/.34,
  ];
}

function wingPanel(tip,chord=1) {
  return [wingPoint(0,0),wingPoint(chord,0),wingPoint(chord,tip),wingPoint(0,tip)];
}

export function aircraftPoint(spec,point) {
  const depth=spec.width*.34;
  const dx=point[0]*spec.width-spec.width*.49;
  const dy=point[1]*depth-depth*.43;
  const angle=spec.tilt??0;
  return {x:spec.x+dx*Math.cos(angle)-dy*Math.sin(angle),
    y:spec.y+dx*Math.sin(angle)+dy*Math.cos(angle)};
}

export function wingtip(spec) {
  return aircraftPoint(spec,wingPoint(.12,1));
}

export function drawAircraft(ctx, spec) {
  const {x,y,width,tilt=0,color='#e64f35',time=0,twin=false,technical=false} = spec;
  const depth = width*.34;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(tilt);
  ctx.translate(-width*.49,-depth*.43);
  const a = (points)=>points.map(([px,py])=>[px*width,py*depth]);
  const profile = (points)=>a(points.map(([px,py])=>[px,profileY(py)]));
  const skin = ctx.createLinearGradient(0,depth*profileY(.24),0,depth*profileY(.58));
  skin.addColorStop(0,'#ff9676');
  skin.addColorStop(.28,color);
  skin.addColorStop(.61,'#bd4839');
  skin.addColorStop(1,'#7f3c36');
  const farTip=-1;
  const farSkin=ctx.createLinearGradient(...a([wingPoint(.2,0),wingPoint(.7,farTip)]).flat());
  farSkin.addColorStop(0,'#985b53');
  farSkin.addColorStop(1,'#6f5352');
  if(!technical) {
    const farPanel=a(wingPanel(farTip));
    poly(ctx,farPanel,farSkin);
    line(ctx,[farPanel[1],farPanel[2],farPanel[3],farPanel[0]],'#ab9189',1.1);
    poly(ctx,a(wingPanel(farTip,.13)),'#a99891');
    line(ctx,[...profile([[.36,.57]]),...a([wingPoint(.45,-.4)])],'#c0c5bd',width*.011);
    poly(ctx,a([[.865,profileY(.44)],[1.005,profileY(.44)],
      [1.165,profileY(.44)+.064/.34],[1.065,profileY(.44)+.064/.34]]),'#82514a','#ad9186',1);
    line(ctx,a([[.956,profileY(.44)],[1.13,profileY(.44)+.064/.34]]),'#63443f',1);
  }
  poly(ctx,a(tail),skin);
  for (const [bx,ax,ay,scale] of [[.35,.29,.84,.86],[.43,.46,.868,1]]) {
    line(ctx,[...profile([[bx,.56]]),...a([[ax,ay]])],'#c0c5bd',width*.011);
    oval(ctx,ax*width,ay*depth,width*.045*scale,width*.045*scale,scale<1?'#101a20':'#151f25','#789091',1.1);
    oval(ctx,ax*width,ay*depth,width*.021*scale,width*.022*scale,'#9da7a4','#303d46',1);
  }
  line(ctx,profile([[.96,.43],[.94,.58]]),'#849494',2);
  oval(ctx,.94*width,profileY(.60)*depth,width*.017,width*.017,'#1a2830');
  poly(ctx,profile(fuselage),skin);
  line(ctx,[...profile(fuselage.slice(0,7)),...a([tail[0],tail[2],tail[3],tail[4],tail[5]])],
    '#ffd2ba',Math.max(1,width*.0043));
  line(ctx,profile([...fuselage.slice(9),fuselage[0]]),'#4d7380',Math.max(1,width*.0043));
  poly(ctx,profile([[.043,.45],[.21,.465],[.43,.474],[.66,.445],[.92,.367],[.987,.355],[.94,.402],[.68,.481],[.47,.525],[.24,.513],[.084,.494]]),'#d5d2c7');
  line(ctx,profile([[.06,.37],[.13,.315],[.23,.275],[.34,.255],[.52,.255],[.67,.285]]),'#ffe8dc66',Math.max(1,width*.008));
  line(ctx,profile([[.18,.285],[.19,.52]]),'#6b3c36',Math.max(1,width*.003));
  poly(ctx,profile([[.065,.49],[.11,.50],[.12,.535],[.072,.527]]),'#253238');
  for(const x of [.58,.70,.81]) line(ctx,profile([[x,.29],[x+.012,.48-(x-.58)*.22]]),'#7c514b88',1);
  line(ctx,a([[.942,.045],[.953,profileY(.29)]]),'#713d38',Math.max(1,width*.002));
  if(technical) {
    poly(ctx,a([[.865,profileY(.43)],[1.015,profileY(.43)],[1.015,profileY(.43)+.024/.34],[.865,profileY(.43)+.024/.34]]),'#a74940','#cbb4a3',1);
    line(ctx,a([[.865,profileY(.43)],[1.015,profileY(.43)]]),'#d9d7ca',Math.max(1,width*.004));
    line(ctx,a([[.965,profileY(.43)],[.965,profileY(.43)+.024/.34]]),'#713d38',1);
    line(ctx,profile([[.36,.57],[.40,.27]]),'#c0c5bd',width*.011);
  } else {
    poly(ctx,a([[.865,profileY(.44)],[1.005,profileY(.44)],
      [.76,profileY(.44)-.082/.34],[.66,profileY(.44)-.082/.34]]),'#a74940','#cbb4a3',1);
    line(ctx,a([[.956,profileY(.44)],[.725,profileY(.44)-.082/.34]]),'#713d38',1);
  }
  if(technical) drawCutaway(ctx,width,depth);
  const glass=ctx.createLinearGradient(0,depth*profileY(.275),0,depth*profileY(.40));
  glass.addColorStop(0,'#7fb2c4');
  glass.addColorStop(1,'#2c4a5a');
  poly(ctx,profile([[.215,.39],[.233,.30],[.275,.26],[.295,.27],[.295,.39]]),'#263e4a','#172c36',1.4);
  line(ctx,profile([[.233,.37],[.276,.285]]),'#b4d1d3',Math.max(1,width*.003));
  poly(ctx,profile([[.30,.275],[.50,.275],[.50,.40],[.30,.40]]),glass,'#182f3a',Math.max(1,width*.004));
  for(const x of [.36,.43,.485]) line(ctx,profile([[x,.275],[x,.40]]),'#243b45',Math.max(1,width*.004));
  line(ctx,profile([[.315,.385],[.35,.287]]),'#d6e9e3',Math.max(1,width*.003));
  line(ctx,profile([[.30,.275],[.30,.55],[.46,.54],[.46,.275]]),'#633c38',Math.max(1,width*.002));
  if(!technical) {
    line(ctx,[...profile([[.36,.57]]),...a([wingPoint(.45,.4)])],'#c0c5bd',width*.011);
    const wingSkin=ctx.createLinearGradient(...a([wingPoint(.2,0),wingPoint(.7,1)]).flat());
    wingSkin.addColorStop(0,'#9c4840');
    wingSkin.addColorStop(.5,color);
    wingSkin.addColorStop(1,'#c65748');
    const nearPanel=a(wingPanel(1));
    poly(ctx,nearPanel,wingSkin);
    const underside=[wingPoint(1,.18),wingPoint(1,1)];
    poly(ctx,a([underside[0],underside[1],[underside[1][0],underside[1][1]+.012/.34],
      [underside[0][0],underside[0][1]+.012/.34]]),'#784941');
    line(ctx,[nearPanel[1],nearPanel[2],nearPanel[3],nearPanel[0]],'#ffd2ba',Math.max(1,width*.003));
    poly(ctx,a(wingPanel(1,.13)),'#c8c6bc');
    line(ctx,a([wingPoint(.83,.19),wingPoint(.83,.9),wingPoint(.39,.9)]),'#6e3935',1.3);
  }
  poly(ctx,profile([[.28,.255],[.30,.235],[.34,.23],[.47,.235],[.50,.255],[.50,.265],[.28,.265]]),skin);
  line(ctx,profile([[.28,.255],[.34,.23],[.47,.235],[.50,.255]]),'#e7aa98',Math.max(1,width*.002));
  if(technical) {
    poly(ctx,profile([[.30,.215],[.47,.225],[.47,.27],[.30,.26]]),skin);
    poly(ctx,profile([[.30,.215],[.47,.225],[.47,.232],[.30,.222]]),'#d9d7ca');
  }
  if (twin) {
    const farEngine=technical?[.24,profileY(.42)]:wingPoint(.18,farTip*.42);
    const nearEngine=technical?[.40,profileY(.42)]:wingPoint(.18,.42);
    prop(ctx,farEngine[0]*width,farEngine[1]*depth,width*.67,time+1.4,technical);
    prop(ctx,nearEngine[0]*width,nearEngine[1]*depth,width*.67,time,technical);
  } else {
    prop(ctx,.02*width,profileY(.42)*depth,width,time,technical);
  }
  if(!technical) oval(ctx,...a([wingPoint(.12,1)])[0],width*.012,width*.008,'#e6efeb');
  ctx.restore();
}

function prop(ctx,x,y,w,time,edgeOn) {
  ctx.save();
  ctx.translate(x,y);
  if(edgeOn) {
    oval(ctx,0,0,w*.033,w*.12,'#b7cbd035','#c1d0ce66',1);
    for(const direction of [-1,1]) {
      const blade=[[0,0],[-.009*w,direction*.05*w],[-.013*w,direction*.078*w],
        [-.008*w,direction*.112*w],[.002*w,direction*.118*w],[.009*w,direction*.08*w],
        [.006*w,direction*.045*w],[.004*w,0]];
      poly(ctx,blade,'#2E3842');
      line(ctx,[blade[0],blade[1],blade[2],blade[3]],'#c4cfca',Math.max(1,w*.002));
      line(ctx,[[-.008*w,direction*.108*w],[.003*w,direction*.112*w]],'#edca56',Math.max(1,w*.004));
    }
    oval(ctx,0,0,w*.015,w*.017,'#6e7b7f','#d2dbd1',1);
  } else {
    oval(ctx,0,0,w*.022,w*.12,'#b7cbd03c','#c1d0ce71',1);
    oval(ctx,0,0,w*.036,w*.118,null,'#dbe4df41',1);
    for (const offset of [0,Math.PI/2]) {
      const phase = time*39+offset;
      line(ctx,[[Math.cos(phase)*w*.025,Math.sin(phase)*w*.116],[-Math.cos(phase)*w*.025,-Math.sin(phase)*w*.116]],
        '#e8f0e69c',Math.max(1,w*.007));
    }
  }
  const hub=(edgeOn?.011:.022)*w;
  poly(ctx,[[-w*.037,0],[0,-hub],[w*.032,-hub*.88],[w*.032,hub*.82],[0,hub]],'#bdc1b8','#eef2e5',1);
  ctx.restore();
}

function drawCutaway(ctx,w,d) {
  const A=(x,y)=>[x*w,profileY(y)*d];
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
