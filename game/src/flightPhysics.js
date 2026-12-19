import {clamp, hurt} from './damageModel.js';
import {isTwin} from './aircraftData.js';

export const step = 1 / 60;
export function createPlane(airframe, fuel, damage, refit, mass) {
  return {
    airframe, refit, mass, fuel, damage:damage.slice(), x:0, y:72, z:0,
    vx:39, vy:0, vz:0, speed:39, pitch:0, roll:0, heading:0,
    throttle:0.64, cht:154, stall:false, brake:false, grounded:false, stopped:false,
  };
}

export function fly(p, input, weather, winch, dt) {
  const powerHealth = isTwin(p.airframe) ? (p.damage[0]+p.damage[1])/2 : p.damage[0];
  const effect = (name) => p.refit?.effect === name ? p.refit.gain : 0;
  const gross = p.mass + p.fuel * 0.73 + (winch.attached ? winch.mass : 0);
  const drag = (winch.length / 100) * (winch.mass / 350) * (winch.attached ? 0.45 : 0.04);
  p.throttle = clamp(p.throttle + input.throttle * dt * 0.44, 0, 1.1);
  const power = p.fuel > 0 ? p.throttle * (0.47 + powerHealth * 0.53) : 0;
  p.fuel = Math.max(0, p.fuel - (0.22 + p.throttle ** 1.5) * p.airframe.burn * (1 + drag) * (1 - effect('range')) * dt);
  const handling = (0.34 + p.damage[3] * 0.66) * p.airframe.roll;
  const rollTarget = input.roll * 0.68;
  p.roll += (rollTarget - p.roll) * dt * (2.1 + effect('trim')) * handling;
  p.pitch += (input.pitch * 0.33 - p.pitch) * dt * 2.65 * handling;
  p.heading += (Math.sin(p.roll) * 0.32 + input.yaw * 0.23) * dt;
  p.heading = Math.atan2(Math.sin(p.heading), Math.cos(p.heading));
  const stallSpeed = (p.airframe.stall - effect('stall')) * Math.sqrt(gross / p.airframe.mass);
  const targetSpeed = p.grounded ? 0 : 13 + p.airframe.speed * power - 9 * drag - p.pitch * 17;
  p.speed += (targetSpeed - p.speed) * dt * 0.52;
  p.stall = p.speed < stallSpeed && !p.grounded;
  const liftLoss = Math.max(0, stallSpeed + 6 - p.speed);
  const vertical = p.pitch * p.speed * 0.95 - liftLoss * 0.83 - Math.abs(p.roll) * 3
    + weather.lift - (winch.attached ? winch.mass / p.airframe.mass * 1.5 : 0);
  p.vy += (vertical - p.vy) * dt * 1.5;
  p.vx = Math.cos(p.heading) * p.speed;
  p.vz = Math.sin(p.heading) * p.speed + weather.wind;
  p.cht += (111 + 75 * power + Math.max(0, p.throttle - 1) * 560
    + 26 * (1 - powerHealth) - effect('cool') - p.cht) * dt * 0.12;
  if (p.cht > 226) {
    hurt(p.damage, 0, dt * (p.cht - 226) / 1150);
    if (isTwin(p.airframe)) hurt(p.damage, 1, dt * (p.cht - 226) / 1500);
  }
  if (p.grounded) {
    p.brake = input.brake;
    p.speed = Math.max(0, p.speed - dt * (input.brake ? 15 : 5));
    p.vx = Math.cos(p.heading) * p.speed;
    p.vz = Math.sin(p.heading) * p.speed + weather.wind * 0.13;
    p.vy = 0;
    p.stopped = p.speed < 4;
  }
  p.x += p.vx * dt;
  p.z += p.vz * dt;
  p.y += p.vy * dt;
}

export function goAround(plane) {
  plane.throttle = Math.max(plane.throttle,0.88);
}
