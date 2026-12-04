import { polar } from "./shapes";

export const INK = "#15121c";
export const INK_RGB = "21,18,28";
export const EYE_WHITE = "#ffffff";
export const TONGUE = "#ff6b8a";

export type Eye = readonly [x: number, y: number, r: number];

export interface Member {
  id: string;
  layer: "back" | "front";
  x: number;
  y: number;
  rot: number;
  color: string;
  body: string;
  eyes: readonly Eye[];
  mouth: readonly [x: number, y: number, w: number];
  delay: number;
}

export const CREW: readonly Member[] = [
  {
    id: "cookie",
    layer: "back",
    x: 68,
    y: 150,
    rot: 14,
    color: "#f2b705",
    body: polar((a) => 80 * (1 + 0.075 * Math.pow(Math.abs(Math.cos(a * 6)), 0.6)) - 6),
    eyes: [
      [-6, 4, 22],
      [42, -6, 19],
    ],
    mouth: [20, 42, 20],
    delay: 0.15,
  },
  {
    id: "bean",
    layer: "back",
    x: 340,
    y: 150,
    rot: -12,
    color: "#2b4bdb",
    body: "M-50 -95 A50 50 0 0 1 50 -95 L50 95 A50 50 0 0 1 -50 95Z",
    eyes: [
      [-18, -40, 17],
      [18, -44, 17],
    ],
    mouth: [0, -4, 14],
    delay: 0.3,
  },
  {
    id: "sun",
    layer: "back",
    x: 206,
    y: 178,
    rot: 0,
    color: "#2f9e57",
    body: polar((a) => 50 + 14 * Math.pow(Math.max(0, Math.cos(a * 5 + Math.PI / 2)), 3) * 1.4 - 4, 120),
    eyes: [[0, 0, 20]],
    mouth: [0, 26, 9],
    delay: 0.45,
  },
  {
    id: "wobble",
    layer: "front",
    x: 34,
    y: 810,
    rot: 18,
    color: "#f49ac1",
    body: polar((a) => 88 * (1 + 0.07 * Math.sin(a * 4 + 0.5) + 0.05 * Math.sin(a * 7))),
    eyes: [
      [-10, -6, 18],
      [30, -10, 15],
    ],
    mouth: [12, 34, 14],
    delay: 0.6,
  },
  {
    id: "pebble",
    layer: "front",
    x: 350,
    y: 850,
    rot: -8,
    color: "#ef6b2f",
    body: polar((a) => 128 * (1 + 0.06 * Math.sin(a * 2 + 1) + 0.04 * Math.sin(a * 3 + 2))),
    eyes: [
      [-52, -70, 24],
      [2, -78, 24],
    ],
    mouth: [-24, -30, 22],
    delay: 0.75,
  },
];

export const STARS: readonly (readonly [x: number, y: number, r: number])[] = [
  [110, 240, 9],
  [300, 255, 7],
  [372, 320, 8],
  [24, 410, 6],
  [384, 460, 7],
  [60, 590, 7],
];

const rightEye = (m: Member) => m.eyes[m.eyes.length - 1];
export const sweatAt = (m: Member): [number, number] => {
  const R = rightEye(m);
  return [R[0] + R[2] + 8, R[1] - R[2] - 4];
};
export const heartAt = (m: Member): [number, number] => [m.mouth[0] + m.mouth[2] + 16, m.mouth[1] - 6];

export function blushPath(m: Member): string {
  const L = m.eyes[0],
    R = rightEye(m);
  const bl = (x: number, y: number) => `M${x - 9} ${y + 5}l4 -6M${x - 2} ${y + 5}l4 -6M${x + 5} ${y + 5}l4 -6`;
  return bl(L[0], L[1] + L[2] + 8) + (m.eyes.length > 1 ? bl(R[0], R[1] + R[2] + 8) : "");
}

export const SWEAT_PATH = "M0 0 C-6 9 -5 15 0 15 C5 15 6 9 0 0Z";
export const HEART_PATH = "M0 4C-2 0 -8 -1 -8 4C-8 8 -3 11 0 14C3 11 8 8 8 4C8 -1 2 0 0 4Z";
export const happyPath = (r: number) => `M${-r * 0.72} ${r * 0.2} Q0 ${-r * 0.8} ${r * 0.72} ${r * 0.2}`;
export const browPath = (r: number) => `M${-r * 0.75} ${-r - 9} Q0 ${-r - 13} ${r * 0.75} ${-r - 9}`;
export const starPath = (r: number) => `M0 ${-r}V${r}M${-r} 0H${r}`;