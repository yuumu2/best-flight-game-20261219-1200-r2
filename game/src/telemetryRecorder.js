export function createRecorder() {
  return {samples:[], events:[], last:-1};
}

export function record(log, flight) {
  if (flight.time-log.last < 0.35) return;
  log.last = flight.time;
  log.samples.push({time:flight.time, altitude:Math.max(0,flight.plane.y), tension:flight.winch.tension});
}

export function event(log, time, label) {
  log.events.push({time,label});
}
