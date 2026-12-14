import type Entity from "../entities/entitiy";
import type { Consumable } from "../entities/entitiy";
import { RenderLayer } from "../entities/entitiy";

class Engine {
  private static instance: Engine | null = null;
  readonly canvas: HTMLCanvasElement;
  private context: CanvasRenderingContext2D;

  private delta = 0;
  private score = 0;

  private entities = new Map<number, Entity>(); // this is technically redudant but i keep it for performance reasons to not merge the renderlayermap several times

  private constructor() {
    this.canvas = document.getElementById("canvas") as HTMLCanvasElement;
    this.context = this.canvas.getContext("2d")!;
  }

  getDelta() {
    return this.delta;
  }

  addEntity(entity: Entity) {
    this.entities.set(entity.id, entity);
    entity.onRegister();
  }
  removeEntity(entity: Entity) {
    return this.entities.delete(entity.id);
  }

  update() {
    for (const entity of this.entities.values()) {
      entity.update();
    }
  }

  start() {
    let lastTime = 0;

    const loop = (elapsed: number) => {
      this.delta = elapsed - lastTime;
      lastTime = elapsed;
      this.update();
      this.render();
      requestAnimationFrame(loop);
    };

    requestAnimationFrame(loop.bind(this));
  }

  render() {
    this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);

    const renderMap = new Map<RenderLayer, Entity[]>([
      [RenderLayer.Back, []],
      [RenderLayer.Front, []],
    ]);

    for (const entity of this.entities.values()) {
      renderMap.get(entity.renderLayer)!.push(entity);
    }

    for (const layer of [
      RenderLayer.Back,
      RenderLayer.Front,
    ] as RenderLayer[]) {
      const entities = renderMap.get(layer) ?? [];
      for (const entity of entities) {
        this.context.drawImage(entity.mesh, entity.x, entity.y, entity.width, entity.height);
      }
    }
  }

  //moves the requester to the desired location if there are no collisions with solid objects
  // if there is a collision with a solid object, the movement will be continued only up to the point of collision
  requestNonCollidingMovement({
    requester,
    desiredX,
    desiredY,
  }: {
    requester: Entity;
    desiredX: number;
    desiredY: number;
  }) {

    // check for collisions with each entity
    for (const entity of this.entities.values()) {
      if(entity === requester)
        continue;
      if (
        requester.x + desiredX < entity.x + entity.width &&
        requester.x + desiredX + requester.width > entity.x &&
        requester.y + desiredY < entity.y + entity.height &&
        requester.y + desiredY + requester.height > entity.y
      ) {
        // collision detected, adjust movement
        if ("IS_SOLID" in entity) {
          if (desiredX > 0) {
            desiredX = entity.x - (requester.x + requester.width);
          } else if (desiredX < 0) {
            desiredX = entity.x + entity.width - requester.x;
          }
          if (desiredY > 0) {
            desiredY = entity.y - (requester.y + requester.height);
          } else if (desiredY < 0) {
            desiredY = entity.y + entity.height - requester.y;
          }
        }
        if ("IS_CONSUMABLE" in entity) {
          (entity as unknown as Entity & Consumable).consume(requester);
        }
      }
    }

    requester.x += desiredX;
    requester.y += desiredY;

    const maxX = Math.max(0, this.canvas.width - requester.width);
    const maxY = Math.max(0, this.canvas.height - requester.height);
    if (requester.x < 0 || requester.x > maxX) {
      requester.x = maxX > 0 ? ((requester.x % maxX) + maxX) % maxX : 0;
    }
    if (requester.y < 0 || requester.y > maxY) {
      requester.y = maxY > 0 ? ((requester.y % maxY) + maxY) % maxY : 0;
    }
  }

  requestRandomFreeSpace({
    width,
    height,
  }: {
    width: number;
    height: number;
  }): { x: number; y: number } {
    const maxX = this.canvas.width - width;
    const maxY = this.canvas.height - height;
    if (maxX < 0 || maxY < 0) {
      throw new Error("Box is larger than the canvas");
    }

    const entities = Array.from(this.entities.values());
    const isFree = (x: number, y: number) =>
      entities.every(
        (e) =>
          x >= e.x + e.width ||
          x + width <= e.x ||
          y >= e.y + e.height ||
          y + height <= e.y,
      );

    for (let i = 0; i < 100; i++) {
      const x = Math.random() * maxX;
      const y = Math.random() * maxY;
      if (isFree(x, y)) return { x, y };
    }

    // fallback: scan a grid starting at a random cell
    const step = Math.max(1, Math.min(width, height) / 2);
    const cols = Math.floor(maxX / step) + 1;
    const rows = Math.floor(maxY / step) + 1;
    const total = cols * rows;
    const start = Math.floor(Math.random() * total);
    for (let i = 0; i < total; i++) {
      const idx = (start + i) % total;
      const x = Math.min((idx % cols) * step, maxX);
      const y = Math.min(Math.floor(idx / cols) * step, maxY);
      if (isFree(x, y)) return { x, y };
    }

    return { x: -1, y: -1 };
  }

  // if passed a negative amount, it will decrement the score
  public incrementScore(amount: number): void {
    this.score += amount;
    console.log(`Score: ${this.score}`);
  }

  public isInBounds(x: number, y: number, width: number, height: number): boolean {
    const maxX = this.canvas.width - width;
    const maxY = this.canvas.height - height;
    return x >= 0 && x <= maxX && y >= 0 && y <= maxY;
  }

  static getInstance() {
    if (!Engine.instance) {
      Engine.instance = new Engine();
    }
    return Engine.instance;
  }
}
export default Engine;

export enum Direction {
  UP,
  DOWN,
  LEFT,
  RIGHT,
  UP_LEFT,
  UP_RIGHT,
  DOWN_LEFT,
  DOWN_RIGHT,
}

