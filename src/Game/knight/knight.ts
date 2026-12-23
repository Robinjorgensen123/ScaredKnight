import { Container } from "pixi.js";
import { createShield, type ShieldMode } from "../shield/shield";
import { buildKnightParts } from "./knightParts";
import { createFaceState } from "./knightFace";
import { applyLimbPose, drawCapeTail } from "./knightAnim";

export interface KnightAnimState {
  vx: number;
  vy: number;
  grounded: boolean;
  lanternOn: boolean;
  isBlocking?: boolean;
  shieldDeployed?: boolean;
  enchantTint?: number;
  time: number;
  dt?: number;
}

export interface KnightRig {
  root: Container;
  update: (state: KnightAnimState) => { lanternX: number; lanternY: number };
  destroy: () => void;
}

export const createKnightRig = (baseY: number): KnightRig => {
  const root = new Container();
  const parts = buildKnightParts(baseY);
  root.addChild(parts.body);

  const shield = createShield();
  const face = createFaceState();
  drawCapeTail(parts.capeTail, 0, 0, 0);

  let walkPhase = 0;
  let capeLagX = 0;
  let capeLagY = 0;
  let lanternSwing = 0;
  let blockRaise = 0;
  let landSquash = 0;
  let wasGrounded = true;
  let prevFacing: -1 | 1 = 1;
  let facing: -1 | 1 = 1;

  return {
    root,
    update: ({
      vx,
      vy,
      grounded,
      lanternOn,
      isBlocking = false,
      shieldDeployed = false,
      enchantTint = 0xffffff,
      time,
      dt = 1 / 60,
    }) => {
      const k = Math.min(2.5, Math.max(0.25, dt * 60));

      if (Math.abs(vx) > 5) facing = vx > 0 ? 1 : -1;
      root.scale.x = facing;

      const turned = facing !== prevFacing;
      prevFacing = facing;

      const activeBlocking = isBlocking && !shieldDeployed;
      const mode: ShieldMode = shieldDeployed
        ? "hidden"
        : activeBlocking
          ? "block"
          : "back";
      shield.setTint(enchantTint);
      shield.setMode(mode, parts.backMount, parts.frontMount);

      blockRaise +=
        ((activeBlocking ? 1 : 0) - blockRaise) * Math.min(1, 14 * dt);

      const landedHard = !wasGrounded && grounded && vy > 260;
      if (!wasGrounded && grounded && vy > 110) {
        landSquash = Math.min(0.26, vy / 1900);
      }
      wasGrounded = grounded;
      landSquash = Math.max(0, landSquash - 0.02 * k);

      const speedRatio = Math.min(1, Math.abs(vx) / 210);
      walkPhase +=
        (grounded && speedRatio > 0.05 ? 0.21 + speedRatio * 0.26 : 0.03) * k;

      const f = face.step(dt, time, lanternOn, landedHard, turned, speedRatio);
      parts.eyes.scale.y = f.eyeScaleY;
      parts.eyes.alpha = f.eyeAlpha;
      parts.visorPivot.position.y = f.visorY;
      parts.visorPivot.rotation = f.visorRot;

      const signedSpeed = vx * facing;
      capeLagX += (signedSpeed * 0.45 - capeLagX) * Math.min(1, 0.14 * k);
      capeLagY += (vy * 0.35 - capeLagY) * Math.min(1, 0.12 * k);
      const shiver = !lanternOn && grounded ? Math.sin(time * 48) * 0.05 : 0;
      const targetSwing =
        -signedSpeed * 0.0014 -
        vy * 0.00045 +
        Math.sin(walkPhase) * 0.28 * speedRatio +
        Math.sin(time * 5.2) * 0.05 +
        shiver * 2.2;
      lanternSwing += (targetSwing - lanternSwing) * Math.min(1, 0.16 * k);

      applyLimbPose({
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
      });

      root.updateTransform({});
      const lanternWorld = parts.lanternPivot.toGlobal({ x: 13, y: 13 });
      const stagePos = root.parent
        ? root.parent.toLocal(lanternWorld)
        : lanternWorld;

      return { lanternX: stagePos.x, lanternY: stagePos.y };
    },
    destroy: () => {
      shield.destroy();
      root.destroy({
        children: true,
        texture: false,
        textureSource: false,
      } as Parameters<Container["destroy"]>[0]);
    },
  };
};
