import type { Vector2 } from '../types';

export const add = (a: Vector2, b: Vector2): Vector2 => ({ x: a.x + b.x, y: a.y + b.y });
export const subtract = (a: Vector2, b: Vector2): Vector2 => ({ x: a.x - b.x, y: a.y - b.y });
export const scale = (v: Vector2, s: number): Vector2 => ({ x: v.x * s, y: v.y * s });
export const length = (v: Vector2): number => Math.hypot(v.x, v.y);
export const normalize = (v: Vector2): Vector2 => {
  const len = length(v);
  return len === 0 ? { x: 0, y: 0 } : { x: v.x / len, y: v.y / len };
};
