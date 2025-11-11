import { Container, Graphics } from '@pixi/react';
import { useEffect, useMemo, useState } from 'react';
import {
  World,
  createColliderStore,
  createCollisionSystem,
  createMovementSystem,
  createTransformStore,
  createVelocityStore,
} from '@rogue/shared';

export const GameCanvas = () => {
  const world = useMemo(() => new World(), []);
  const transforms = useMemo(() => createTransformStore(), []);
  const velocities = useMemo(() => createVelocityStore(), []);
  const colliders = useMemo(() => createColliderStore(), []);
  const [entity] = useState(() => world.spawn());

  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    world.systems.add(createMovementSystem(transforms, velocities));
    world.systems.add(createCollisionSystem(transforms, colliders));

    transforms.set(entity, { position: { x: 0, y: 0 } });
    velocities.set(entity, { velocity: { x: 0, y: 0 }, maxSpeed: 180 });
    colliders.set(entity, { halfSize: { x: 16, y: 16 }, solid: true });

    const handleKey = (event: KeyboardEvent) => {
      const speed = 220;
      const vel = velocities.get(entity);
      if (!vel) return;
      if (event.type === 'keydown') {
        if (event.key === 'w') vel.velocity.y = -speed;
        if (event.key === 's') vel.velocity.y = speed;
        if (event.key === 'a') vel.velocity.x = -speed;
        if (event.key === 'd') vel.velocity.x = speed;
      } else if (event.type === 'keyup') {
        if (event.key === 'w' || event.key === 's') vel.velocity.y = 0;
        if (event.key === 'a' || event.key === 'd') vel.velocity.x = 0;
      }
    };

    window.addEventListener('keydown', handleKey);
    window.addEventListener('keyup', handleKey);

    let running = true;
    let last = performance.now();

    const loop = (now: number) => {
      const delta = (now - last) / 1000;
      last = now;
      world.step(delta);
      const transform = transforms.get(entity);
      if (transform) {
        setPosition({ ...transform.position });
      }
      if (running) {
        requestAnimationFrame(loop);
      }
    };

    requestAnimationFrame(loop);

    return () => {
      running = false;
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('keyup', handleKey);
    };
  }, [colliders, entity, transforms, velocities, world]);

  return (
    <Container position={[480, 270]}>
      <Graphics
        draw={(g) => {
          g.clear();
          g.beginFill(0x32a1ff);
          g.drawRect(position.x - 16, position.y - 16, 32, 32);
          g.endFill();
        }}
      />
    </Container>
  );
};
