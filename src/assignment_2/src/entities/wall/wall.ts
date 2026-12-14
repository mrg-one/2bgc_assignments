import Entity, { RenderLayer } from "../entitiy";
import type { SolidObject } from "../entitiy";

import wallImage from "./assets/wall.jpg";

export default class Wall extends Entity implements SolidObject {

  readonly IS_SOLID: true = true;

  constructor({ x, y, width, height }: { x?: number; y?: number; width?: number; height?: number; mesh?: HTMLImageElement }) {
    const dummy = new Image();
    dummy.src = wallImage;
    super({ x, y, width, height, mesh: dummy, renderLayer: RenderLayer.Back });
  }

  update() {}
}