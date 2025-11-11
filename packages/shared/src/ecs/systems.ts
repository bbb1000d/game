import type { Collider, Transform, Velocity } from './components';
import type { ComponentManager } from './component';
import type { Entity } from './entity';

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max);

export const createMovementSystem = (
  transforms: ComponentManager<Transform>,
  velocities: ComponentManager<Velocity>,
) => {
  return (dt: number) => {
    for (const [entity, velocity] of velocities.entries()) {
      const transform = transforms.get(entity);
      if (!transform) continue;
      transform.position.x += clamp(velocity.velocity.x, -velocity.maxSpeed, velocity.maxSpeed) * dt;
      transform.position.y += clamp(velocity.velocity.y, -velocity.maxSpeed, velocity.maxSpeed) * dt;
    }
  };
};

const intersects = (a: Transform & Collider, b: Transform & Collider): boolean => {
  return (
    Math.abs(a.position.x - b.position.x) <= a.halfSize.x + b.halfSize.x &&
    Math.abs(a.position.y - b.position.y) <= a.halfSize.y + b.halfSize.y
  );
};

export const createCollisionSystem = (
  transforms: ComponentManager<Transform>,
  colliders: ComponentManager<Collider>,
) => {
  return () => {
    const entities: Array<[Entity, Transform, Collider]> = [];
    for (const [entity, collider] of colliders.entries()) {
      const transform = transforms.get(entity);
      if (!transform) continue;
      entities.push([entity, transform, collider]);
    }

    for (let i = 0; i < entities.length; i++) {
      const [, aTransform, aCollider] = entities[i];
      if (!aCollider.solid) continue;
      for (let j = i + 1; j < entities.length; j++) {
        const [, bTransform, bCollider] = entities[j];
        if (!bCollider.solid) continue;
        if (intersects(
          { ...aTransform, ...aCollider },
          { ...bTransform, ...bCollider },
        )) {
          const overlapX =
            aCollider.halfSize.x + bCollider.halfSize.x - Math.abs(aTransform.position.x - bTransform.position.x);
          const overlapY =
            aCollider.halfSize.y + bCollider.halfSize.y - Math.abs(aTransform.position.y - bTransform.position.y);

          if (overlapX < overlapY) {
            const direction = Math.sign(aTransform.position.x - bTransform.position.x) || 1;
            aTransform.position.x += (overlapX / 2) * direction;
            bTransform.position.x -= (overlapX / 2) * direction;
          } else {
            const direction = Math.sign(aTransform.position.y - bTransform.position.y) || 1;
            aTransform.position.y += (overlapY / 2) * direction;
            bTransform.position.y -= (overlapY / 2) * direction;
          }
        }
      }
    }
  };
};
