export type Entity = number;

export class EntityManager {
  private nextId: Entity = 1;
  private free: Entity[] = [];

  create(): Entity {
    if (this.free.length > 0) {
      return this.free.pop()!;
    }
    return this.nextId++;
  }

  destroy(entity: Entity): void {
    this.free.push(entity);
  }
}
