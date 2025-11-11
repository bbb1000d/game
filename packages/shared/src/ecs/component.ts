import type { Entity } from './entity';

type ComponentStore<T> = Map<Entity, T>;

export class ComponentManager<T> {
  private store: ComponentStore<T> = new Map();

  set(entity: Entity, value: T): void {
    this.store.set(entity, value);
  }

  get(entity: Entity): T | undefined {
    return this.store.get(entity);
  }

  remove(entity: Entity): void {
    this.store.delete(entity);
  }

  entries(): IterableIterator<[Entity, T]> {
    return this.store.entries();
  }
}
