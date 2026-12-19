import {isTwin} from './aircraftData.js';

export function audioEngine() {
  let context;
  let master;
  let motor;
  let motorTwo;
  let buzz;
  let noise;
  let wind;
  let filter;
  let muted=false;
  let depth=0;
  let lastPulse=-1;
  let lastSnap=false;
  let lastGate=false;
  let lastGround=false;
  let lastClunk=false;

  function unlock() {
    const Audio=globalThis.AudioContext ?? globalThis.webkitAudioContext;
    if(!Audio) return;
    if(context){if(context.state==='suspended') context.resume().catch(()=>{});return;}
    context=new Audio();
    master=context.createGain();
    master.gain.value=muted?0:.37;
    master.connect(context.destination);
    buzz=context.createGain();
    buzz.gain.value=0;
    buzz.connect(master);
    motor=context.createOscillator();
    motor.type='triangle';
    motor.connect(buzz);
    motor.start();
    motorTwo=context.createOscillator();
    motorTwo.type='sawtooth';
    const overtone=context.createGain();
    overtone.gain.value=.17;
    motorTwo.connect(overtone).connect(buzz);
    motorTwo.start();
    const sample=context.createBuffer(1,context.sampleRate*2,context.sampleRate);
    const channel=sample.getChannelData(0);
    let smoothed=0;
    for(let i=0;i<channel.length;i++){
      smoothed=.83*smoothed+.17*(Math.random()*2-1);
      channel[i]=smoothed;
    }
    noise=context.createBufferSource();
    noise.buffer=sample;
    noise.loop=true;
    filter=context.createBiquadFilter();
    filter.type='bandpass';
    filter.Q.value=.6;
    wind=context.createGain();
    wind.gain.value=0;
    noise.connect(filter).connect(wind).connect(master);
    noise.start();
    context.resume().catch(()=>{});
  }

  function tone(from,to,time,level,type='triangle') {
    if(!context) return;
    const start=context.currentTime;
    const osc=context.createOscillator();
    const gain=context.createGain();
    osc.type=type;
    osc.frequency.setValueAtTime(from,start);
    osc.frequency.exponentialRampToValueAtTime(to,start+time);
    gain.gain.setValueAtTime(level,start);
    gain.gain.exponentialRampToValueAtTime(.001,start+time);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start+time);
  }

  function update(f,active) {
    if(!context) return;
    const now=context.currentTime;
    buzz.gain.setTargetAtTime(active?.16:0,now,.13);
    wind.gain.setTargetAtTime(active?.09+(f?.weather.crest??0)*.38:0,now,.14);
    if(!active || !f) {
      lastGround=false;
      lastGate=false;
      lastSnap=false;
      lastClunk=false;
      depth=0;
      return;
    }
    const p=f.plane;
    const w=f.winch;
    const rpm=30+72*p.throttle;
    motor.frequency.setTargetAtTime(rpm,now,.08);
    motorTwo.frequency.setTargetAtTime(rpm*(isTwin(p.airframe)?2.06:2.01),now,.11);
    filter.frequency.setTargetAtTime(380+f.weather.crest*1200,now,.15);
    const pulse=Math.floor(f.time*(p.stall?4:12));
    if(pulse!==lastPulse){
      lastPulse=pulse;
      if(p.stall) tone(505,440,.15,.075,'square');
      else if(p.throttle>1) tone(105,77,.065,.12,'sawtooth');
      else if(w.tension>.75) tone(260+w.tension*530,325,.12,.095,'sawtooth');
      else if(depth && Math.abs(depth-w.length)>.055) tone(208,90,.045,.074);
      depth=w.length;
    }
    const snap=!!f.gate && f.gate.name==='Cable failure';
    const gate=!!f.gate;
    const clunk=f.hitstop>0;
    if(snap&&!lastSnap) tone(1050,53,.25,.28,'square');
    if(gate&&!lastGate) {
      tone(1200,510,.13,.10,'sawtooth');
      tone(418,383,.19,.05);
    }
    if(clunk&&!lastClunk) tone(190,47,.17,.29);
    if(p.grounded&&!lastGround) tone(272,92,.22,.23);
    lastSnap=snap;
    lastGate=gate;
    lastClunk=clunk;
    lastGround=p.grounded;
  }

  return {
    unlock,update,
    toggle(){
      muted=!muted;
      if(master) master.gain.setTargetAtTime(muted?0:.37,context.currentTime,.07);
      return muted;
    },
  };
}
