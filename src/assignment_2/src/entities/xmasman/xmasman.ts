import Engine from "../../core/engine";

import xmasMan0 from "./assets/xmasMan0.png";
import xmasMan1 from "./assets/xmasMan1.png";
import xmasMan2 from "./assets/xmasMan2.png";

import Entity, { RenderLayer, type AnimationFame, type AnimationSequence } from "../entitiy";

export default class XmasMan extends Entity {

  public static readonly images = [
    xmasMan0,
    xmasMan1,
    xmasMan2,
  ].map((src) => {
    const image = new Image();
    image.onerror = () => console.error(`Failed to load image: ${src}`);
    image.src = src;
    return image;
  }) as readonly HTMLImageElement[];

  public static readonly defaultAnimationSequence = [
    {
      frame: 0,
      duration: 100
    },
    {
      frame: 1,
      duration: 100
    },
    {
      frame: 2,
      duration: 100
    },
  ] as readonly AnimationFame[];

  public static readonly DEFAULT_SPEED = 450;
  public static readonly MOVEMNT_KEYS = [
    "ArrowRight",
    "KeyD",
    "ArrowLeft",
    "KeyA",
    "ArrowUp",
    "KeyW",
    "ArrowDown",
    "KeyS",
  ] as readonly string[];

  private readonly PRESSED_KEYS = new Set<string>();
  private animationSequence: AnimationSequence = XmasMan.defaultAnimationSequence;

  private animatedTime = 0;
  private speed = XmasMan.DEFAULT_SPEED;

  constructor({
    x = 0,
    y = 0,
    animationSequence = [...XmasMan.defaultAnimationSequence],
    speed = XmasMan.DEFAULT_SPEED,
  }: { x?: number; y?: number; animationSequence?: AnimationSequence; speed?: number } = {}) {
    super({
      x,
      y,
      width: XmasMan.images[0]?.width || 0,
      height: XmasMan.images[0]?.height || 0,
      renderLayer: RenderLayer.Front,
    });
    this.setSpeed(speed);
    this.setAnimationSequence(animationSequence);

    this.mesh = XmasMan.images[this.animationSequence[0].frame] || null;

    window.addEventListener("keydown", this.handleKeyDown);
    window.addEventListener("keyup", this.handleKeyUp);
    window.addEventListener("blur", this.clearPressedKeys);
  }

  public setSpeed(speed: number): void {
   if(speed < 0) throw new Error(`Invalid speed: ${speed}`);
    this.speed = speed;
  }

  private setAnimationSequence(animationSequence: AnimationSequence): void {
    for (const frame of animationSequence) {
      if (frame.frame < 0 || frame.frame >= XmasMan.images.length) {
        throw new Error(`Invalid frame index: ${frame.frame}`);
      }
      if (frame.duration < 0) {
        throw new Error(`Invalid frame duration: ${frame.duration}`);
      }
    }

    this.animationSequence = animationSequence;
  }

  private readonly handleKeyDown = (event: KeyboardEvent): void => {
    if (XmasMan.MOVEMNT_KEYS.includes(event.code)) {
      event.preventDefault();
      this.PRESSED_KEYS.add(event.code);
    }
  };

  private readonly handleKeyUp = (event: KeyboardEvent): void => {
    if (XmasMan.MOVEMNT_KEYS.includes(event.code)) {
      event.preventDefault();
      this.PRESSED_KEYS.delete(event.code);
    }
  };

  private readonly clearPressedKeys = (): void => {
    this.PRESSED_KEYS.clear();
  };

  update() {
    this.updateLocation();
    this.updateImage();
  }

  updateLocation() {
    
    const horizontal =
      Number(
        this.PRESSED_KEYS.has("ArrowRight") || this.PRESSED_KEYS.has("KeyD"),
      ) -
      Number(
        this.PRESSED_KEYS.has("ArrowLeft") || this.PRESSED_KEYS.has("KeyA"),
      );
    const vertical =
      Number(
        this.PRESSED_KEYS.has("ArrowDown") || this.PRESSED_KEYS.has("KeyS"),
      ) -
      Number(this.PRESSED_KEYS.has("ArrowUp") || this.PRESSED_KEYS.has("KeyW"));
    const directionLength = Math.hypot(horizontal, vertical);

    if (directionLength > 0) {
      const distance = (this.speed * Engine.getInstance().getDelta()) / 1000 / directionLength;
      Engine.getInstance().requestNonCollidingMovement({
        requester: this,
        desiredX: horizontal * distance,
        desiredY: vertical * distance,
      });
    }
  }

  updateImage() {
    const totalDuration = this.animationSequence.reduce(
      (total, frame) => total + Math.max(0, frame.duration),
      0,
    );
    if (totalDuration <= 0) return;

    this.animatedTime = (this.animatedTime + Engine.getInstance().getDelta()) % totalDuration;
    let remainingTime = this.animatedTime;
    for (const frame of this.animationSequence) {
      if (remainingTime < frame.duration) {
        this.mesh = XmasMan.images[frame.frame] ?? this.mesh;
        return;
      }
      remainingTime -= Math.max(0, frame.duration);
    }
  }

}
