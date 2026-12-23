export interface FaceOutput {
  eyeScaleY: number;
  eyeAlpha: number;
  visorY: number;
  visorRot: number;
}

export function createFaceState() {
  let blinkTimer = 2.4;
  let blinkProgress = 0;
  let doubleBlinkQueued = false;

  let visorDrop = 0;
  let visorTarget = 0;
  let visorHoldTimer = 0;
  let visorCooldown = 5.0;

  return {
    step(
      dt: number,
      time: number,
      lanternOn: boolean,
      landedHard: boolean,
      turned: boolean,
      speedRatio: number,
    ): FaceOutput {
      if (blinkProgress > 0) {
        blinkProgress += dt * 7.5;
        if (blinkProgress >= 1) {
          blinkProgress = 0;
          if (doubleBlinkQueued) {
            doubleBlinkQueued = false;
            blinkTimer = 0.18;
          } else {
            blinkTimer =
              (lanternOn ? 2.4 : 1.4) + Math.random() * (lanternOn ? 2.6 : 1.8);
            if (Math.random() < 0.22) doubleBlinkQueued = true;
          }
        }
      } else if ((blinkTimer -= dt) <= 0) {
        blinkProgress = 0.01;
      }

      visorCooldown = Math.max(0, visorCooldown - dt);
      if (visorHoldTimer > 0) {
        if ((visorHoldTimer -= dt) <= 0) {
          visorTarget = 0;
          visorCooldown = 6.0 + Math.random() * 6.0;
        }
      } else if (visorCooldown <= 0) {
        const chance =
          (landedHard ? 0.45 : 0) +
          (turned && speedRatio > 0.4 ? 0.2 : 0) +
          (!lanternOn ? 0.15 : 0.08);
        if (Math.random() < chance) {
          visorTarget = 1;
          visorHoldTimer = 0.55 + Math.random() * 0.65;
          blinkProgress = 0.01;
        } else {
          visorCooldown = 2.0;
        }
      }

      const speed = visorTarget > visorDrop ? 12 : 7;
      visorDrop += (visorTarget - visorDrop) * Math.min(1, speed * dt);

      const rattle =
        visorDrop > 0.75 && visorTarget === 1
          ? Math.sin(time * 55) * 0.03 * visorDrop
          : 0;

      return {
        eyeScaleY:
          blinkProgress > 0
            ? Math.max(0.08, Math.abs(Math.cos(blinkProgress * Math.PI)))
            : 1,
        eyeAlpha: (lanternOn ? 1 : 0.75) * (1 - visorDrop * 0.75),
        visorY: -24 + visorDrop * 12,
        visorRot: visorDrop * 0.1 + rattle,
      };
    },
  };
}
