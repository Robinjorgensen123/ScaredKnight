import { Container, Graphics } from "pixi.js";

export type ShieldMode = "back" | "block" | "hidden";

export interface ShieldRig {
  root: Container;
  setMode: (
    mode: ShieldMode,
    backMount: Container,
    frontMount: Container,
  ) => void;
  setTint: (color: number) => void;
  destroy: () => void;
}

export function createShield(): ShieldRig {
  const root = new Container();

  const shadow = new Graphics();
  shadow.poly([-8, -17, 8, -17, 9, -1, 0, 19, -9, -1]).fill(0x18181b);

  const body = new Graphics();
  body
    .poly([-7, -16, 7, -16, 8, -1, 0, 17, -8, -1])
    .fill(0xa1a1aa)
    .stroke({ width: 2, color: 0x3f3f46 });

  const bevel = new Graphics();
  bevel
    .poly([-4.5, -13, 4.5, -13, 5, -1, 0, 12.5, -5, -1])
    .fill({ color: 0xd4d4d8, alpha: 0.35 });

  const cross = new Graphics();
  cross
    .rect(-1.4, -12, 2.8, 23)
    .fill(0xb45309)
    .rect(-5, -5.5, 10, 2.8)
    .fill(0xb45309)
    .circle(0, -4.1, 2.1)
    .fill(0xf59e0b);

  const rivets = new Graphics();
  const rivetPoints = [
    [-5.5, -13.5],
    [5.5, -13.5],
    [-6.2, -1],
    [6.2, -1],
    [0, 14.5],
  ];
  for (const [rx, ry] of rivetPoints) {
    rivets.circle(rx, ry, 1.1).fill(0x52525b);
  }

  const guardGlow = new Graphics();
  guardGlow
    .poly([-8.5, -17.5, 8.5, -17.5, 9.6, -0.8, 0, 19.8, -9.6, -0.8])
    .stroke({ width: 2, color: 0xfbbf24, alpha: 0.45 });
  guardGlow.visible = false;

  root.addChild(shadow, body, bevel, cross, rivets, guardGlow);

  const attachTo = (mount: Container) => {
    if (root.parent !== mount) {
      mount.addChild(root);
    }
  };

  const setMode = (
    mode: ShieldMode,
    backMount: Container,
    frontMount: Container,
  ) => {
    if (mode === "hidden") {
      root.visible = false;
      guardGlow.visible = false;
      return;
    }

    root.visible = true;
    root.alpha = 1;

    if (mode === "back") {
      attachTo(backMount);
      root.position.set(-10, -25);
      root.rotation = -0.28;
      root.scale.set(0.92);
      guardGlow.visible = false;
    } else {
      attachTo(frontMount);
      root.position.set(14, -24);
      root.rotation = 0.06;
      root.scale.set(2.0); // SHIELD SIZE
      guardGlow.visible = true;
    }
  };

  const setTint = (color: number) => {
    body.tint = color;
    bevel.tint = color;
    rivets.tint = color;
  };

  const destroy = () => {
    root.destroy({ children: true });
  };

  return { root, setMode, setTint, destroy };
}
