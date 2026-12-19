import {line,oval,poly} from './worldRenderer.js';
import {clamp} from './damageModel.js';

export function cable(ctx,start,end,tension,time,bow=1) {
  const points = [];
  for (let i=0;i<=16;i++) {
    const t = i/16;
    const slack = Math.sin(t*Math.PI)*(1-clamp(tension,0,1))*bow;
    points.push([start.x+(end.x-start.x)*t-16*slack,start.y+(end.y-start.y)*t+23*slack]);
  }
  ctx.lineJoin = 'round';
  line(ctx,points,'#172128',3.5);
  const color = tension>.75 ? '#ef5965' : tension>.57 ? '#d3a1a0' : '#e0e5dd';
  line(ctx,points,color,1.5);
  for (let i=2;i<points.length;i+=3) {
    oval(ctx,points[i][0],points[i][1],1.45,1.45,i%2?'#fff9de':color);
  }
  if (tension>.75) {
    for (let i=0;i<4;i++) {
      const point=points[2+(Math.floor(time*14+i*3)%13)];
      line(ctx,[[point[0]+7,point[1]-7],[point[0]+2,point[1]],[point[0]+9,point[1]+2]],'#fa6572',1.5);
    }
  }
}

export function payload(ctx,{x,y,size},kind,attached=true) {
  const s=size;
  ctx.save();
  ctx.translate(x,y);
  if (attached) {
    line(ctx,[[0,0],[-s*.35,s*.31],[s*.34,s*.33],[0,0]],'#e1d3a5',1.4);
    oval(ctx,0,0,2.5,2.5,'#e6d9b4');
  }
  if (kind==='fire') {
    poly(ctx,[[-s*.42,s*.35],[s*.42,s*.35],[s*.27,s*.97],[-s*.27,s*.97]],'#d2a941','#464430',2);
    oval(ctx,0,s*.36,s*.42,s*.15,'#dcc35f','#fff1a5',1.6);
    line(ctx,[[-s*.28,s*.72],[s*.29,s*.72]],'#584939',3);
  } else if (kind==='hook') {
    ctx.beginPath();
    ctx.arc(1,5,s*.18,-.5,Math.PI*1.48);
    ctx.strokeStyle='#d8dcd4';
    ctx.lineWidth=3;
    ctx.stroke();
  } else {
    poly(ctx,[[-s*.43,s*.37],[s*.1,s*.23],[s*.51,s*.39],[s*.01,s*.53]],'#f3cf63','#fff0b1',1.5);
    poly(ctx,[[-s*.43,s*.37],[s*.01,s*.53],[s*.01,s*1.03],[-s*.43,s*.83]],'#d8ad41','#524a32',1.5);
    poly(ctx,[[s*.01,s*.53],[s*.51,s*.39],[s*.51,s*.85],[s*.01,s*1.03]],'#957235','#423b30',1.5);
    line(ctx,[[-s*.31,s*.34],[s*.18,s*.48],[s*.18,s*.96]],'#4d4834',s*.08);
    line(ctx,[[-s*.34,s*.69],[-s*.08,s*.79]],'#f7e5a6',s*.058);
  }
  ctx.restore();
}

export function plumb(ctx,from,to,ready) {
  ctx.save();
  ctx.setLineDash([3,6]);
  line(ctx,[[from.x,from.y+18],[to.x,to.y]],ready?'#bee4a4ba':'#d4d6bd88',1.25);
  ctx.restore();
  oval(ctx,to.x,to.y,11,4,null,ready?'#c5efa8':'#c8aa62',1.1);
}
