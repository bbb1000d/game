import { ComponentManager } from './component';
import type { Vector2 } from '../types';

export type Transform = {
  position: Vector2;
};

export type Velocity = {
  velocity: Vector2;
  maxSpeed: number;
};

export type Collider = {
  halfSize: Vector2;
  solid: boolean;
};

export const createTransformStore = () => new ComponentManager<Transform>();
export const createVelocityStore = () => new ComponentManager<Velocity>();
export const createColliderStore = () => new ComponentManager<Collider>();
