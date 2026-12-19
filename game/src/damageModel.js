export const parts = [
  ['PORT ENG','Lower thrust, hotter cylinders'],
  ['STBD ENG','Lower thrust and uneven power in the Skua'],
  ['WINCH DRUM','Earlier thermal failure'],
  ['SURFACES','Slower pitch and bank response'],
  ['HULL / GEAR','Reduced hard-landing tolerance'],
];

export const clamp = (n, low, high) => Math.max(low, Math.min(high, n));
export const freshDamage = () => parts.map(() => 1);
export function hurt(damage, part, amount) {
  damage[part] = clamp(damage[part] - amount, 0, 1);
}

export const repairPrice = (damage) => Math.ceil(damage.reduce((sum,value) => sum+1-value,0)*155);
export const patchDamage = (damage) => damage.map((value) => Math.max(value,0.4));
