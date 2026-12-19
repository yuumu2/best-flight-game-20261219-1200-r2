import {barometers} from './sectorsData.js';

export const gustPeriod = 18;
export function wave(time) {
  const phase = ((time % gustPeriod) + gustPeriod) % gustPeriod;
  return phase < 10 ? 0 : Math.sin((phase - 10) / 8 * Math.PI);
}

export function createWeather(sortie) {
  return {pressure:barometers[sortie.tide], distance:3300 - 520 * sortie.tide,
    advance:11 + sortie.tide * 2, cross:sortie.cross, time:0, crest:0, wind:sortie.cross,
    lift:0, ceiling:430 - sortie.tide * 75, phaseOffset:sortie.tide * 2, pay:1 + sortie.tide * (0.8 / 3)};
}

export function advanceWeather(w, dt) {
  w.time += dt;
  w.distance -= w.advance*dt;
  w.crest = wave(w.time+w.phaseOffset);
  const proximity = Math.max(0,1-w.distance/3300);
  w.wind = w.cross*(0.55+proximity*0.8) + (4+proximity*10)*w.crest*Math.sign(w.cross);
  w.lift = Math.sin(w.time*3.8)*w.crest*(0.65+proximity*2.1);
  w.ceiling = Math.max(49,430-(1018-w.pressure)*4-proximity*78);
}

export function lookAhead(weather, seconds) {
  return wave(weather.time + weather.phaseOffset + seconds);
}
