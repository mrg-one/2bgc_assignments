import Engine from "../core/engine";

export enum RenderLayer {
  Back = 1,
  Front = 2,
}

export type AnimationFame = {
  frame: number;
  duration: number;
}

export type AnimationSequence = readonly AnimationFame[];

export default abstract class Entity {
  private static ID_GENERATOR = 0;

  x: number;
  y: number;
  width: number;
  height: number;
  mesh: HTMLImageElement;

  readonly id: number;
  readonly renderLayer: RenderLayer;

  constructor({
    x = 0,
    y = 0,
    width = 50,
    height = 50,
    mesh = new Image(),
    renderLayer = RenderLayer.Back,
  }: {
    x?: number;
    y?: number;
    width?: number;
    height?: number;
    mesh?: HTMLImageElement;
    renderLayer?: RenderLayer;
  } = {}) {

    if(!Engine.getInstance().isInBounds(x, y, width, height)) {
      throw new Error(`Entity position out of bounds: x=${x}, y=${y}, width=${width}, height=${height}`);
    }

    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.mesh = mesh;
    this.renderLayer = renderLayer;
    this.id = Entity.ID_GENERATOR++;
  }

  abstract update(): void;

  onRegister(): void {
    console.log(`Entity of type: ${this.constructor.name} registered.`);
  }
}

export interface Collidable {
  readonly IS_COLLIDABLE: true;
  onCollision(others: Collidable[]): void;
}

export interface SolidObject {
  readonly IS_SOLID: true;
}

export interface Consumable {
  readonly IS_CONSUMABLE: true;
  consume(collidee: Entity): void;
}

