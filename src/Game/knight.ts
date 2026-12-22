import { Container, Graphics } from "pixi.js";

export interface KnightAnimState {
  vx: number;
  vy: number;
  grounded: boolean;
  lanternOn: boolean;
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
  const body = new Container();
  body.position.set(0, baseY);
  // Little Nightmares-skala: liten bärare i tung rustning
  const baseScale = 0.64;
  body.scale.set(baseScale, baseScale);
  root.addChild(body);

  // Svärd vid sidan (skida + fäste längs höften)
  const sideSword = new Graphics();
  sideSword.position.set(-3, -16);
  sideSword
    .moveTo(-4, -8)
    .lineTo(-18, 22)
    .stroke({ color: 0x334155, width: 4, cap: "round" })
    .moveTo(-4, -8)
    .lineTo(-18, 22)
    .stroke({ color: 0x94a3b8, width: 1.2, cap: "round" })
    .moveTo(0, -13)
    .lineTo(-9, -4)
    .stroke({ color: 0xcbd5e1, width: 2.2, cap: "round" });

  // Mörk, sliten mantel
  const capeTail = new Graphics();
  capeTail.position.set(-6, -34);

  const capeCollar = new Graphics();
  capeCollar.position.set(-2, -35);
  capeCollar.poly([-13, 0, 11, 0, 14, 10, -14, 10]).fill(0x1f242d);

  // Korta ben med stålskenor
  const backLeg = new Container();
  backLeg.position.set(-5, -13);
  const backLegG = new Graphics();
  backLegG
    .roundRect(-3.5, 0, 7, 13, 2)
    .fill(0x1e2229)
    .roundRect(-5, 10, 10, 4, 2)
    .fill(0x334155);
  backLeg.addChild(backLegG);

  const frontLeg = new Container();
  frontLeg.position.set(5, -13);
  const frontLegG = new Graphics();
  frontLegG
    .roundRect(-3.5, 0, 7, 13, 2)
    .fill(0x334155)
    .roundRect(-4, 10, 11, 4, 2)
    .fill(0x64748b);
  frontLeg.addChild(frontLegG);

  // Balansarm
  const balanceArm = new Container();
  balanceArm.position.set(-8, -29);
  const balanceArmG = new Graphics();
  balanceArmG
    .moveTo(0, 0)
    .lineTo(-7, 11)
    .stroke({ color: 0x334155, width: 3.5, cap: "round" })
    .circle(-7, 12, 3)
    .fill(0x64748b);
  balanceArm.addChild(balanceArmG);

  // Överkropp: ren bröstplåt + små axelellipser för läsbarhet
  const torso = new Container();
  torso.position.set(0, -13);

  const armorBase = new Graphics()
    .poly([-9, -23, 11, -23, 7, -2, -5, -2])
    .fill(0x475569)
    .poly([-2, -22, 6, -22, 3, -4, -3, -4])
    .fill(0x94a3b8)
    .ellipse(-10, -20, 6, 4.5)
    .fill(0x334155)
    .ellipse(11, -20, 6.5, 4.8)
    .fill(0x64748b);

  torso.addChild(armorBase);

  // Fluted Helmet med öppen visiröppning så ansiktet syns
  const head = new Container();
  head.position.set(1, -35);

  const helmetG = new Graphics()
    .roundRect(-13, -28, 26, 26, 12)
    .fill(0x64748b)
    .moveTo(-7, -27)
    .lineTo(-4, -12)
    .stroke({ color: 0xcbd5e1, width: 1.2 })
    .moveTo(1, -28)
    .lineTo(2, -12)
    .stroke({ color: 0xe2e8f0, width: 1.3 })
    .moveTo(8, -26)
    .lineTo(8, -12)
    .stroke({ color: 0x334155, width: 1.2 })
    .poly([-8, -8, 11, -8, 7, 2, -5, 1])
    .fill(0x334155)
    .roundRect(-14, -9, 26, 5, 2)
    .fill(0x475569);

  const faceOpening = new Graphics()
    .roundRect(-1, -20, 15, 12, 4)
    .fill(0x2a211d)
    .poly([7, -15, 12, -11, 7, -10])
    .fill(0x3d2f28);

  const eyes = new Container();
  eyes.position.set(6.5, -15);
  const leftEye = new Graphics().circle(-2.6, 0, 1.5).fill(0xfef3c7);
  const rightEye = new Graphics().circle(2.8, 0, 1.5).fill(0xfef3c7);
  eyes.addChild(leftEye, rightEye);

  // Uppfällt visir som ibland kan falla ner en kort stund
  const visorPivot = new Container();
  visorPivot.position.set(6.5, -24);
  const visorG = new Graphics()
    .poly([-8.5, -4, 8.5, -4, 7, 4.5, -7, 4.5])
    .fill(0x475569)
    .rect(-7, 2.5, 14, 2)
    .fill(0x1e293b)
    .moveTo(-5, -0.5)
    .lineTo(5, -0.5)
    .stroke({ color: 0x09090b, width: 1.4, cap: "round" });
  visorPivot.addChild(visorG);

  head.addChild(helmetG, faceOpening, eyes, visorPivot);

  // Lyktarm
  const lanternPivot = new Container();
  lanternPivot.position.set(10, -28);
  const lanternG = new Graphics();
  lanternG
    .moveTo(0, 0)
    .lineTo(12, 9)
    .stroke({ color: 0x475569, width: 3.5, cap: "round" })
    .roundRect(8, 7, 10, 12, 2)
    .fill(0x18181b)
    .circle(13, 13, 3.8)
    .fill(0xfde68a);
  lanternPivot.addChild(lanternG);

  body.addChild(
    capeTail,
    sideSword,
    balanceArm,
    backLeg,
    torso,
    capeCollar,
    frontLeg,
    head,
    lanternPivot,
  );

  let walkPhase = 0;
  let capeLagX = 0;
  let capeLagY = 0;
  let lanternSwing = 0;
  let landSquash = 0;
  let wasGrounded = true;
  let prevFacing = 1;
  let facing = 1;

  // Blink-state
  let blinkTimer = 2.4;
  let blinkProgress = 0;
  let doubleBlinkQueued = false;

  // Visir-fall-state (börjar uppfällt)
  let visorDrop = 0;
  let visorTarget = 0;
  let visorHoldTimer = 0;
  let visorCooldown = 5.0;

  const drawCapeTail = (lagX: number, lagY: number, wave: number) => {
    capeTail.clear();
    const tipX = -22 - lagX * 0.14 + wave * 3;
    const tipY = 33 - lagY * 0.04;
    const midX = -12 - lagX * 0.07 - wave * 1.5;
    const midY = 28;

    capeTail
      .poly([0, 0, -13, 2, tipX, tipY, midX, midY, 9, 30, 15, 4])
      .fill(0x1e242d)
      .poly([-8, 3, tipX + 3, tipY - 2, midX + 4, midY - 2, -2, 4])
      .fill(0x11151c);
  };

  drawCapeTail(0, 0, 0);

  return {
    root,
    update: ({ vx, vy, grounded, lanternOn, time, dt = 1 / 60 }) => {
      const frameScale = Math.min(2.5, Math.max(0.25, dt * 60));

      if (Math.abs(vx) > 5) {
        facing = vx > 0 ? 1 : -1;
      }
      root.scale.x = facing;

      const turned = facing !== prevFacing;
      prevFacing = facing;

      let landedHard = false;
      if (!wasGrounded && grounded && vy > 110) {
        landSquash = Math.min(0.26, vy / 1900);
        landedHard = vy > 260;
      }
      wasGrounded = grounded;
      landSquash = Math.max(0, landSquash - 0.02 * frameScale);

      const speedRatio = Math.min(1, Math.abs(vx) / 210);
      if (grounded && speedRatio > 0.05) {
        walkPhase += (0.21 + speedRatio * 0.26) * frameScale;
      } else {
        walkPhase += 0.03 * frameScale;
      }

      if (!grounded) {
        const tuck = Math.max(-0.6, Math.min(0.6, vy * 0.0012));
        frontLeg.rotation = -0.65 + tuck * 0.35;
        backLeg.rotation = 0.7 - tuck * 0.35;
        frontLeg.position.y = -15;
        backLeg.position.y = -12;
      } else {
        const s = Math.sin(walkPhase);
        frontLeg.rotation = s * 0.95 * speedRatio;
        backLeg.rotation = -s * 0.95 * speedRatio;
        frontLeg.position.y =
          -13 - Math.max(0, -Math.cos(walkPhase)) * 5 * speedRatio;
        backLeg.position.y =
          -13 - Math.max(0, Math.cos(walkPhase)) * 5 * speedRatio;
      }

      const breathWave = Math.sin(time * 3.2);
      const breathNorm = (breathWave + 1) * 0.5;
      const runBob = grounded
        ? Math.abs(Math.sin(walkPhase)) * -4.5 * speedRatio
        : 0;
      const jumpStretch = !grounded
        ? Math.max(-0.1, Math.min(0.1, vy * 0.00018))
        : 0;
      const shiver = !lanternOn && grounded ? Math.sin(time * 48) * 0.05 : 0;

      body.scale.set(
        baseScale * (1 + landSquash - jumpStretch * 0.6),
        baseScale * (1 - landSquash + jumpStretch),
      );
      body.position.y = baseY + runBob + (grounded ? breathWave * 1.1 : 0);

      torso.scale.set(1 + breathNorm * 0.06, 1 + breathNorm * 0.045);
      torso.rotation = speedRatio * 0.16 + shiver;
      capeCollar.position.y = -35 - breathNorm * 1.2;
      sideSword.rotation = speedRatio * 0.08;

      const walkNod = Math.sin(walkPhase * 2) * 0.08 * speedRatio;
      head.rotation =
        speedRatio * 0.11 +
        walkNod +
        breathWave * 0.02 +
        (!lanternOn ? Math.sin(time * 9) * 0.08 : 0);
      head.position.y = -35 + breathWave * 1.2 + runBob * 0.25;

      // Blink-logik
      if (blinkProgress > 0) {
        blinkProgress += dt * 7.5;
        if (blinkProgress >= 1) {
          blinkProgress = 0;
          if (doubleBlinkQueued) {
            doubleBlinkQueued = false;
            blinkTimer = 0.18;
          } else {
            blinkTimer = lanternOn
              ? 2.4 + Math.random() * 2.6
              : 1.4 + Math.random() * 1.8;
            if (Math.random() < 0.22) doubleBlinkQueued = true;
          }
        }
      } else {
        blinkTimer -= dt;
        if (blinkTimer <= 0) {
          blinkProgress = 0.01;
        }
      }
      const eyeScaleY =
        blinkProgress > 0
          ? Math.max(0.08, Math.abs(Math.cos(blinkProgress * Math.PI)))
          : 1;
      eyes.scale.y = eyeScaleY;

      // Visir-fall
      visorCooldown = Math.max(0, visorCooldown - dt);
      if (visorHoldTimer > 0) {
        visorHoldTimer -= dt;
        if (visorHoldTimer <= 0) {
          visorTarget = 0;
          visorCooldown = 6.0 + Math.random() * 6.0;
        }
      } else if (visorCooldown <= 0) {
        const triggerChance =
          (landedHard ? 0.45 : 0) +
          (turned && speedRatio > 0.4 ? 0.2 : 0) +
          (!lanternOn ? 0.15 : 0.08);
        if (Math.random() < triggerChance) {
          visorTarget = 1;
          visorHoldTimer = 0.55 + Math.random() * 0.65;
          blinkProgress = 0.01;
        } else {
          visorCooldown = 2.0;
        }
      }

      const visorSpeed = visorTarget > visorDrop ? 12 : 7;
      visorDrop += (visorTarget - visorDrop) * Math.min(1, visorSpeed * dt);
      const visorRattle =
        visorDrop > 0.75 && visorTarget === 1
          ? Math.sin(time * 55) * 0.03 * visorDrop
          : 0;

      visorPivot.position.y = -24 + visorDrop * 12;
      visorPivot.rotation = visorDrop * 0.1 + visorRattle;
      eyes.alpha = (lanternOn ? 1 : 0.75) * (1 - visorDrop * 0.75);

      // Mantel-eftersläp
      const signedSpeed = vx * facing;
      capeLagX +=
        (signedSpeed * 0.45 - capeLagX) * Math.min(1, 0.14 * frameScale);
      capeLagY += (vy * 0.35 - capeLagY) * Math.min(1, 0.12 * frameScale);
      const wave = Math.sin(time * 8.5 + walkPhase) * (0.4 + speedRatio * 1.1);
      drawCapeTail(capeLagX, capeLagY, wave);

      // Armar i motfas
      const armSwing = Math.sin(walkPhase + Math.PI) * 0.45 * speedRatio;
      balanceArm.rotation = armSwing - breathNorm * 0.08;
      balanceArm.position.y = -29 - breathNorm * 1.1;

      const targetSwing =
        -signedSpeed * 0.0014 -
        vy * 0.00045 +
        Math.sin(walkPhase) * 0.28 * speedRatio +
        Math.sin(time * 5.2) * 0.05 +
        shiver * 2.2;
      lanternSwing +=
        (targetSwing - lanternSwing) * Math.min(1, 0.16 * frameScale);
      lanternPivot.rotation = lanternSwing;
      lanternPivot.position.y = -28 - breathNorm * 1.1;
      lanternG.alpha = lanternOn ? 1 : 0.35;

      root.updateTransform({});
      const lanternWorld = lanternPivot.toGlobal({ x: 13, y: 13 });
      const stagePos = root.parent
        ? root.parent.toLocal(lanternWorld)
        : lanternWorld;

      return { lanternX: stagePos.x, lanternY: stagePos.y };
    },
    destroy: () => {
      root.destroy({
        children: true,
        texture: false,
        textureSource: false,
      } as Parameters<Container["destroy"]>[0]);
    },
  };
};
