import { EntityManager, type Entity } from './entity';
import { SystemScheduler } from './system';

export class World {
  readonly entities = new EntityManager();
  readonly systems = new SystemScheduler();
  private lastAccumulator = 0;

  constructor(private readonly fixedDelta = 1 / 60) {}

  spawn(): Entity {
    return this.entities.create();
  }

  destroy(entity: Entity): void {
    this.entities.destroy(entity);
  }

  step(delta: number): void {
    this.lastAccumulator += delta;
    while (this.lastAccumulator >= this.fixedDelta) {
      this.systems.update(this.fixedDelta);
      this.lastAccumulator -= this.fixedDelta;
    }
  }
}
