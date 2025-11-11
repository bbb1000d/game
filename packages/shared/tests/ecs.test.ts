import { describe, expect, it } from 'vitest';
import {
  World,
  createColliderStore,
  createCollisionSystem,
  createMovementSystem,
  createTransformStore,
  createVelocityStore,
} from '../src';

const stepWorld = (world: World, steps = 1, delta = 1 / 60) => {
  for (let i = 0; i < steps; i++) {
    world.step(delta);
  }
};

describe('World', () => {
  it('moves entities according to velocity', () => {
    const world = new World();
    const transforms = createTransformStore();
    const velocities = createVelocityStore();

    world.systems.add(createMovementSystem(transforms, velocities));

    const entity = world.spawn();
    transforms.set(entity, { position: { x: 0, y: 0 } });
    velocities.set(entity, { velocity: { x: 60, y: 0 }, maxSpeed: 120 });

    stepWorld(world, 60);

    expect(transforms.get(entity)?.position.x).toBeCloseTo(60);
  });

  it('resolves collisions between solid entities', () => {
    const world = new World();
    const transforms = createTransformStore();
    const velocities = createVelocityStore();
    const colliders = createColliderStore();

    world.systems.add(createMovementSystem(transforms, velocities));
    world.systems.add(createCollisionSystem(transforms, colliders));

    const a = world.spawn();
    transforms.set(a, { position: { x: 0, y: 0 } });
    velocities.set(a, { velocity: { x: 0, y: 0 }, maxSpeed: 100 });
    colliders.set(a, { halfSize: { x: 1, y: 1 }, solid: true });

    const b = world.spawn();
    transforms.set(b, { position: { x: 1.5, y: 0 } });
    velocities.set(b, { velocity: { x: 0, y: 0 }, maxSpeed: 100 });
    colliders.set(b, { halfSize: { x: 1, y: 1 }, solid: true });

    world.step(1 / 60);

    const aPos = transforms.get(a)!.position.x;
    const bPos = transforms.get(b)!.position.x;

    expect(Math.abs(aPos - bPos)).toBeGreaterThanOrEqualTo(2);
  });
});
