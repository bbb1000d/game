export type System = (delta: number) => void;

export class SystemScheduler {
  private systems: System[] = [];

  add(system: System): void {
    this.systems.push(system);
  }

  update(delta: number): void {
    for (const system of this.systems) {
      system(delta);
    }
  }
}
