import Engine, { Direction } from "../../core/engine";
import type { Consumable } from "../entitiy";
import Entity from "../entitiy";
import XmasMan from "../xmasman/xmasman";

import CherryImage from "./assets/cherry.png";

export default class Cherry extends Entity implements Consumable {

    private static readonly PATH_FOLLOWING_BIAS = 2500;

    public static readonly DEFAULT_MESH = new Image();
    public static readonly DEFAULT_SPEED = 250;

    static {
        Cherry.DEFAULT_MESH.src = CherryImage;
    }

    readonly IS_CONSUMABLE = true;

    private speed: number;
    private direction: Direction = Direction.RIGHT;
    private duration = 0;

    constructor({
        x = 0,
        y = 0,
        speed = Cherry.DEFAULT_SPEED
    }: { x?: number; y?: number; speed?: number } = {}) {
        super({ x, y, width: 50, height: 50, mesh: Cherry.DEFAULT_MESH });
        this.speed = speed;
    }

    update(): void {
        this.duration += Engine.getInstance().getDelta();
        let newDirection = this.direction;
        // check if we hit the probability of changing the direction based on randomness and elapsed time
        if (Math.random() * Cherry.PATH_FOLLOWING_BIAS < this.duration) {
            do{
                newDirection = Math.floor(Math.random() * Object.keys(Direction).length / 2);
            }while(newDirection === this.direction);
            this.direction = newDirection;
            this.duration = 0;
        }

        const deltaspeed = this.speed * Engine.getInstance().getDelta() / 1000;

        let x = this.x, y = this.y;
        switch (this.direction) {
            case Direction.RIGHT:
                x = this.x + deltaspeed;
                break;
            case Direction.LEFT:
                x = this.x - deltaspeed;
                break;
            case Direction.DOWN:
                y = this.y + deltaspeed;
                break;
            case Direction.UP:
                y = this.y - deltaspeed;
                break;
            case Direction.DOWN_LEFT:
                x = this.x - deltaspeed;
                y = this.y + deltaspeed;
                break;
            case Direction.DOWN_RIGHT:
                x = this.x + deltaspeed;
                y = this.y + deltaspeed;
                break;
            case Direction.UP_LEFT:
                x = this.x - deltaspeed;
                y = this.y - deltaspeed;
                break;
            case Direction.UP_RIGHT:
                x = this.x + deltaspeed;
                y = this.y - deltaspeed;
                break;
        }


        const directionScale = x !== this.x && y !== this.y ? Math.SQRT1_2 : 1;
        Engine.getInstance().requestNonCollidingMovement({
            requester: this,
            desiredX: (x - this.x) * directionScale,
            desiredY: (y - this.y) * directionScale
        });
    }

    consume(collidee: Entity): void {

        if(!(collidee instanceof XmasMan))
            return;

        const { x, y } = Engine.getInstance().requestRandomFreeSpace({ width: 50, height: 50 });
        if (x < 0 || y < 0)
            return
        this.x = x;
        this.y = y;
        Engine.getInstance().incrementScore(5)

    }
}