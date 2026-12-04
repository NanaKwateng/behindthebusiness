export interface Spring {
  x: number;
  v: number;
  k: number;
  c: number;
}

export const spring = (k: number, c: number): Spring => ({ x: 0, v: 0, k, c });

export function step(s: Spring, target: number, dt: number) {
  s.v += (s.k * (target - s.x) - s.c * s.v) * dt;
  s.x += s.v * dt;
}

export const SPRINGS = {
  worry: [140, 20],
  joy: [260, 30],
  relief: [90, 17],
  hop: [230, 14],
  lean: [70, 13],
  shake: [300, 10],
  squash: [360, 17],
  turn: [80, 14],
} as const satisfies Record<string, readonly [number, number]>;