import Entity from "../entitiy";
import type { Consumable } from "../entitiy";
import CandyImage from "./assets/candy.png";
import Engine from "../../core/engine";
import XmasMan from "../xmasman/xmasman";

export default class Candy extends Entity implements Consumable {
    
    private static DEFAULT_MESH = new Image();

    static {
        Candy.DEFAULT_MESH.src = CandyImage;
    }

    readonly IS_CONSUMABLE = true;

    constructor({ x = 0, y = 0, width = 50, height = 50}: { x?: number; y?: number; width?: number; height?: number;} = {}) {
        super({ x, y, width, height, mesh: Candy.DEFAULT_MESH });
    }

    update() {
        // Candy does not move, so no update logic is needed
    }

    render(render: CanvasRenderingContext2D): void {
        render.drawImage(this.mesh!, this.x, this.y, this.width, this.height);
    }

    consume(collidee: Entity): void {
        const { x, y } = Engine.getInstance().requestRandomFreeSpace({ width: 50, height: 50 });
        if (x < 0 || y < 0)
            return
        this.x = x;
        this.y = y;
        if((collidee instanceof XmasMan))
            Engine.getInstance().incrementScore(1)
    }
}