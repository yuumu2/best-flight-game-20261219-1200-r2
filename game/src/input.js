const flightKeys = new Set(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
const blocked = new Set([...flightKeys,'Enter']);

export function bindInput(canvas,action,unlock) {
  const down=new Set();
  let yoke={x:0,y:0};
  let wheel=0;
  let latch=false;
  let jettison=false;
  let go=false;
  let lastJ=-Infinity;
  let hold=0;
  let didRelease=false;
  const cursor=(e)=>{
    const bounds=canvas.getBoundingClientRect();
    return {x:(e.clientX-bounds.left)/bounds.width,y:(e.clientY-bounds.top)/bounds.height};
  };
  canvas.addEventListener('pointermove',e=>{
    const p=cursor(e);
    yoke={x:Math.max(-1,Math.min(1,(p.x-.5)*3.2)),y:Math.max(-1,Math.min(1,(.5-p.y)*3.2))};
  });
  canvas.addEventListener('pointerleave',()=>{yoke={x:0,y:0};});
  canvas.addEventListener('pointerdown',e=>{
    unlock();
    const p=cursor(e);
    action('pointer',p.x*1280,p.y*720);
  });
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();
    if(e.deltaY) wheel=Math.max(-.31,Math.min(.31,wheel+Math.sign(e.deltaY)*.09));
  },{passive:false});
  window.addEventListener('keydown',e=>{
    if(blocked.has(e.code)) e.preventDefault();
    unlock();
    down.add(e.code);
    if(e.repeat) return;
    if(e.code==='Space') latch=true;
    if(e.code==='KeyJ'){
      if(e.timeStamp-lastJ<410){jettison=true;lastJ=-Infinity;}
      else lastJ=e.timeStamp;
    }
    if(e.code==='KeyG') go=true;
    action(e.code);
  });
  window.addEventListener('keyup',e=>down.delete(e.code));
  window.addEventListener('blur',()=>{down.clear();hold=0;wheel=0;yoke={x:0,y:0};});
  const axis=(positive,negative)=>Number(down.has(positive))-Number(down.has(negative));
  return {
    get hold(){return hold;},
    reset(){
      hold=0;
      wheel=0;
      latch=false;
      jettison=false;
      go=false;
      didRelease=false;
    },
    sample(dt,options) {
      if(down.has('Space')) hold+=dt;
      else {hold=0;didRelease=false;}
      const release=hold>=.35 && !didRelease;
      didRelease ||= release;
      const keyRoll=axis('ArrowRight','ArrowLeft');
      const keyPitch=axis('ArrowUp','ArrowDown');
      const keyReel=axis('KeyF','KeyR');
      const wheelReel=Math.sign(wheel);
      const value={
        pitch:(keyPitch||(options.mouse?yoke.y:0))*(options.invert?-1:1),
        roll:keyRoll||(options.mouse?yoke.x:0),
        reel:keyReel||wheelReel,
        yaw:axis('KeyD','KeyA'),
        throttle:axis('KeyW','KeyS'),
        brake:down.has('KeyB'),
        latch,release,jettison,go,
      };
      wheel=wheelReel*Math.max(0,Math.abs(wheel)-dt);
      latch=false;
      jettison=false;
      go=false;
      return value;
    },
  };
}
