import type { Graphics } from "pixi.js";
import type { KnightParts } from "./knightParts";
import { KNIGHT_CONFIG as C } from "./knightPalette";

export function drawCapeTail(
  g: Graphics,
  lagX: number,
  lagY: number,
  wave: number,
) {
  const tipX = -22 - lagX * 0.14 + wave * 3;
  const tipY = 33 - lagY * 0.04;
  const midX = -12 - lagX * 0.07 - wave * 1.5;

  g.clear()
    .poly([0, 0, -13, 2, tipX, tipY, midX, 28, 9, 30, 15, 4])
    .fill(C.cape.tailLight)
    .poly([-8, 3, tipX + 3, tipY - 2, midX + 4, 26, -2, 4])
    .fill(C.cape.tailDark);
}

export function applyLimbPose(params: {
  parts: KnightParts;
  baseY: number;
  vx: number;
  vy: number;
  grounded: boolean;
  lanternOn: boolean;
  walkPhase: number;
  capeLagX: number;
  capeLagY: number;
  lanternSwing: number;
  blockRaise: number;
  landSquash: number;
  time: number;
}) {
  const {
    parts,
    baseY,
    vx,
    vy,
    grounded,
    lanternOn,
    walkPhase,
    capeLagX,
    capeLagY,
    lanternSwing,
    blockRaise,
    landSquash,
    time,
  } = params;

  const speedRatio = Math.min(1, Math.abs(vx) / 210);
  const breathWave = Math.sin(time * 3.2);
  const breathNorm = (breathWave + 1) * 0.5;
  const shiver = !lanternOn && grounded ? Math.sin(time * 48) * 0.05 : 0;

  if (!grounded) {
    const tuck = Math.max(-0.6, Math.min(0.6, vy * 0.0012));
    parts.frontLeg.rotation = -0.65 + tuck * 0.35;
    parts.backLeg.rotation = 0.7 - tuck * 0.35;
    parts.frontLeg.position.y = -15;
    parts.backLeg.position.y = -12;
  } else {
    const s = Math.sin(walkPhase);
    parts.frontLeg.rotation = s * 0.95 * speedRatio;
    parts.backLeg.rotation = -s * 0.95 * speedRatio;
    parts.frontLeg.position.y =
      -13 - Math.max(0, -Math.cos(walkPhase)) * 5 * speedRatio;
    parts.backLeg.position.y =
      -13 - Math.max(0, Math.cos(walkPhase)) * 5 * speedRatio;
  }

  const runBob = grounded
    ? Math.abs(Math.sin(walkPhase)) * -4.5 * speedRatio
    : 0;
  const jumpStretch = !grounded
    ? Math.max(-0.1, Math.min(0.1, vy * 0.00018))
    : 0;

  parts.body.scale.set(
    C.baseScale * (1 + landSquash - jumpStretch * 0.6),
    C.baseScale * (1 - landSquash + jumpStretch),
  );
  parts.body.position.y = baseY + runBob + (grounded ? breathWave * 1.1 : 0);

  parts.torso.scale.set(1 + breathNorm * 0.06, 1 + breathNorm * 0.045);
  parts.torso.rotation = speedRatio * 0.16 * (1 - blockRaise * 0.5) + shiver;
  parts.capeCollar.position.y = -35 - breathNorm * 1.2;
  parts.sideSword.rotation = speedRatio * 0.08;

  parts.head.rotation =
    speedRatio * 0.11 +
    Math.sin(walkPhase * 2) * 0.08 * speedRatio +
    breathWave * 0.02 +
    (!lanternOn ? Math.sin(time * 9) * 0.08 : 0);
  parts.head.position.y = -35 + breathWave * 1.2 + runBob * 0.25;

  const wave = Math.sin(time * 8.5 + walkPhase) * (0.4 + speedRatio * 1.1);
  drawCapeTail(parts.capeTail, capeLagX, capeLagY, wave);

  const armSwing = Math.sin(walkPhase + Math.PI) * 0.45 * speedRatio;
  parts.balanceArm.rotation =
    (armSwing - breathNorm * 0.08) * (1 - blockRaise) - blockRaise * 1.15;
  parts.balanceArm.position.set(
    -8 + blockRaise * 17,
    -29 - breathNorm * 1.1 - blockRaise * 2,
  );

  parts.lanternPivot.rotation = lanternSwing * (1 - blockRaise * 0.4);
  parts.lanternPivot.position.set(
    10 - blockRaise * 4,
    -28 - breathNorm * 1.1 + blockRaise * 3,
  );
  parts.lanternG.alpha = lanternOn ? 1 : 0.35;
}
