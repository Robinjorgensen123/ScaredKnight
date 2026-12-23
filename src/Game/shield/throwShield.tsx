import { Container, Graphics } from "pixi.js";

export type WorldShieldState = "carried" | "flying" | "deployed";

export const SHIELD_GRAVITY = 920;
export const SHIELD_OFFSET_X = 22;
export const SHIELD_OFFSET_Y = -34;
export const SHIELD_FLOOR_OFFSET = -6;

export interface ThrownShield {
  root: Container;
  state: WorldShieldState;
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  throwFrom: (
    x: number,
    y: number,
    facing: -1 | 1,
    velocity?: { vx: number; vy: number },
  ) => void;
  pickup: () => void;
  update: (opts: { dt: number; floorY: number; worldWidth: number }) => void;
  destroy: () => void;
}

export function createThrownShield(): ThrownShield {
  const root = new Container();
  root.visible = false;

  const shadow = new Graphics()
    .roundRect(-24, -4, 48, 12, 4)
    .fill({ color: 0x09090b, alpha: 0.65 });

  const plate = new Graphics()
    .roundRect(-24, -9, 48, 13, 4)
    .fill(0xa1a1aa)
    .stroke({ width: 2, color: 0x3f3f46 });

  const trim = new Graphics()
    .rect(-18, -7, 36, 3)
    .fill(0xd97706)
    .circle(-16, -2.5, 1.5)
    .fill(0x52525b)
    .circle(16, -2.5, 1.5)
    .fill(0x52525b);

  root.addChild(shadow, plate, trim);

  const api: ThrownShield = {
    root,
    state: "carried",
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    width: 48,
    height: 13,

    throwFrom(x, y, facing, velocity) {
      api.state = "flying";
      api.x = x + facing * SHIELD_OFFSET_X;
      api.y = y + SHIELD_OFFSET_Y;
      api.vx = velocity ? velocity.vx : facing * 540;
      api.vy = velocity ? velocity.vy : -170;
      root.position.set(api.x, api.y);
      root.rotation = 0;
      root.visible = true;
    },

    pickup() {
      api.state = "carried";
      api.vx = 0;
      api.vy = 0;
      root.rotation = 0;
      root.visible = false;
    },

    update({ dt, floorY, worldWidth }) {
      if (api.state !== "flying") return;

      api.vy += SHIELD_GRAVITY * dt;
      api.x += api.vx * dt;
      api.y += api.vy * dt;
      root.rotation += Math.sign(api.vx || 1) * 16 * dt;

      if (api.x < 28) {
        api.x = 28;
        api.vx = Math.abs(api.vx) * 0.45;
      } else if (api.x > worldWidth - 28) {
        api.x = worldWidth - 28;
        api.vx = -Math.abs(api.vx) * 0.45;
      }

      if (api.y >= floorY + SHIELD_FLOOR_OFFSET) {
        api.y = floorY + SHIELD_FLOOR_OFFSET;
        api.vy = 0;
        api.vx = 0;
        root.rotation = 0;
        api.state = "deployed";
      }

      root.position.set(api.x, api.y);
    },

    destroy() {
      root.destroy({ children: true });
    },
  };

  return api;
}
