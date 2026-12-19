import {hash,line,poly} from './worldRenderer.js';

export function particles(ctx,f,c,hero) {
  const t=f.time;
  if (hero && f.plane.damage[0]<.67) {
    const cockpit=c.cockpit;
    const ox=cockpit ? 125 : hero.x-hero.width*.43;
    const oy=cockpit ? 416 : hero.y;
    for(let i=0;i<20;i++) {
      const age=(i/20+t*.68)%1;
      const x=ox+(cockpit ? -1 : 1)*age*215;
      const y=oy-age*88+Math.sin(i+age*7)*12;
      const s=4+age*18;
      poly(ctx,[[x-s,y],[x-s*.4,y-s],[x+s,y-s*.3],[x+s*.8,y+s*.6],[x,y+s]],
        i%3?'#222c37a0':'#8b889096');
    }
  }
  if (!c.cockpit && hero && f.weather.crest>.28) {
    for(let i=0;i<7;i++) {
      const a=(i/7+t*.8)%1;
      const x=hero.x+hero.width*.26+a*110;
      const y=hero.y+hero.width*.21+a*19;
      poly(ctx,[[x,y],[x+22,y-5],[x+39,y-2],[x+21,y+2]],'#dce8df67');
    }
  }
}

export function rain(ctx,flight,cockpit) {
  const t=flight.time;
  const crest=flight.weather.crest;
  const count=Math.floor((cockpit ? 60 : 15)+crest*85);
  ctx.save();
  for(let i=0;i<count;i++) {
    const x=(hash(i+110)*1430-t*(140+hash(i)*250))%1430;
    const y=(hash(i+470)*760+t*320)%760;
    const px=(x+1430)%1430;
    if (cockpit && ((px-629)/478)**2+((y-374)/285)**2<1) continue;
    line(ctx,[[px,y],[px-10-crest*15,y+12+hash(i+90)*20]],cockpit?'#b9ccdb60':'#bdcbd849',1+hash(i));
  }
  if (flight.plane.y>flight.weather.ceiling) {
    const ice=ctx.createRadialGradient(640,360,280,640,360,710);
    ice.addColorStop(0,'#d5e7ed00');
    ice.addColorStop(1,'#c4d9e3ab');
    ctx.fillStyle=ice;
    ctx.fillRect(0,0,1280,720);
  }
  ctx.restore();
}

export function waterSpray(ctx,point,amount,time) {
  if(amount<=0) return;
  for(let i=0;i<23;i++){
    const a=hash(i+130)*Math.PI*2;
    const r=(1-amount)*92+(9+hash(i)*22);
    const x=point.x+Math.cos(a)*r;
    const y=point.y+Math.sin(a)*r*.4;
    const l=4+hash(i+time)*13;
    poly(ctx,[[x,y],[x+l,y-4],[x+l*.7,y+2]],i%2?'#b4d5dd9e':'#e5efefbe');
  }
}
