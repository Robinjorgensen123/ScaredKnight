import { Container, Graphics } from "pixi.js";
import {
  SHIELD_FLOOR_OFFSET,
  SHIELD_GRAVITY,
  SHIELD_OFFSET_X,
  SHIELD_OFFSET_Y,
} from "./throwShield";

export interface ShieldAim {
  root: Container;
  update: (opts: {
    visible: boolean;
    x: number;
    y: number;
    vx: number;
    vy: number;
    floorY: number;
    worldWidth: number;
  }) => void;
  destroy: () => void;
}

function drawArrow(
  g: Graphics,
  x: number,
  y: number,
  angle: number,
  size: number,
  color: number,
  alpha: number,
) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const tx = x + cos * size;
  const ty = y + sin * size;
  const bx = x - cos * size * 0.6;
  const by = y - sin * size * 0.6;

  const wingAngle = 2.55;
  const lx = tx + Math.cos(angle + wingAngle) * (size * 0.7);
  const ly = ty + Math.sin(angle + wingAngle) * (size * 0.7);
  const rx = tx + Math.cos(angle - wingAngle) * (size * 0.7);
  const ry = ty + Math.sin(angle - wingAngle) * (size * 0.7);

  g.moveTo(bx, by).lineTo(tx, ty).stroke({ width: 2, color, alpha });
  g.moveTo(lx, ly)
    .lineTo(tx, ty)
    .lineTo(rx, ry)
    .stroke({ width: 2, color, alpha });
}

export function createShieldAim(): ShieldAim {
  const root = new Container();
  root.visible = false;
  const arrows = new Graphics();
  root.addChild(arrows);

  const update: ShieldAim["update"] = ({
    visible,
    x,
    y,
    vx,
    vy,
    floorY,
    worldWidth,
  }) => {
    root.visible = visible;
    if (!visible) return;

    arrows.clear();

    let px = x + Math.sign(vx || 1) * SHIELD_OFFSET_X;
    let py = y + SHIELD_OFFSET_Y;

    let curVx = vx;
    let curVy = vy;
    const stepDt = 0.035;

    for (let i = 1; i <= 26; i++) {
      curVy += SHIELD_GRAVITY * stepDt;
      px += curVx * stepDt;
      py += curVy * stepDt;

      if (px < 28) {
        px = 28;
        curVx = Math.abs(curVx) * 0.45;
      } else if (px > worldWidth - 28) {
        px = worldWidth - 28;
        curVx = -Math.abs(curVx) * 0.45;
      }

      if (py >= floorY + SHIELD_FLOOR_OFFSET) {
        py = floorY + SHIELD_FLOOR_OFFSET;
        // Tydlig landningspil rakt ner mot pallen
        drawArrow(arrows, px, py - 18, Math.PI / 2, 10, 0xf59e0b, 0.95);
        arrows
          .roundRect(px - 24, py - 9, 48, 13, 4)
          .stroke({ width: 2, color: 0xfbbf24, alpha: 0.9 });
        break;
      }

      // Rita en pil var tredje steg så bågen är lättläst
      if (i % 3 === 0) {
        const angle = Math.atan2(curVy, curVx);
        const alpha = Math.max(0.25, 1 - i / 30);
        drawArrow(arrows, px, py, angle, 7, 0xfbbf24, alpha);
      }
    }
  };

  return {
    root,
    update,
    destroy: () => root.destroy({ children: true }),
  };
}
