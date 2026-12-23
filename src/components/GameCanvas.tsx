import { useEffect, useRef, useState } from "react";
import { Application, Graphics } from "pixi.js";
import { createControls } from "../Game/controls";
import { createKnightRig } from "../Game/knight/knight";
import { createLightingSystem } from "../Game/lighting";
import { createShieldAim } from "../Game/shield/shieldAim";
import { createThrownShield } from "../Game/shield/throwShield";

const W = 960;
const H = 540;

export const GameCanvas = () => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [lanternOn, setLanternOn] = useState(true);
  const [blocking, setBlocking] = useState(false);
  const [shieldState, setShieldState] = useState<
    "carried" | "flying" | "deployed"
  >("carried");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let destroyed = false;
    let initialized = false;
    let lastGamepad: string | null = null;
    let lastBlocking = false;
    let lastShieldState: "carried" | "flying" | "deployed" = "carried";
    const app = new Application();
    const controls = createControls();
    controls.attach();
    let lighting: ReturnType<typeof createLightingSystem> | null = null;
    let knightRig: ReturnType<typeof createKnightRig> | null = null;
    let thrownShield: ReturnType<typeof createThrownShield> | null = null;
    let shieldAim: ReturnType<typeof createShieldAim> | null = null;

    (async () => {
      try {
        await app.init({
          width: W,
          height: H,
          backgroundColor: 0x0b0c10,
        });
        initialized = true;

        if (destroyed) {
          app.destroy(true, { children: true });
          return;
        }

        host.innerHTML = "";
        host.appendChild(app.canvas);

        // Golv
        const floor = new Graphics();
        floor
          .rect(0, H - 56, W, 56)
          .fill(0x1c1f26)
          .rect(0, H - 58, W, 3)
          .fill(0x3a3f4b);
        app.stage.addChild(floor);

        // Scared Knight (animerad rigg)
        const baseY = H - 58;
        knightRig = createKnightRig(baseY);
        knightRig.root.position.set(140, 0);
        app.stage.addChild(knightRig.root);

        thrownShield = createThrownShield();
        app.stage.addChild(thrownShield.root);

        // Sikte (läggs före lighting så mörkerlagret ligger över)
        shieldAim = createShieldAim();
        app.stage.addChild(shieldAim.root);

        // Lantern / mörkerlager
        lighting = createLightingSystem(app.stage, W, H);

        // Movement
        const speed = 210;
        const gravity = 1150;
        const jumpVelocity = -480;

        let vy = 0;
        let grounded = true;
        let lastFacing: -1 | 1 = 1;

        let isLanternOn = true;
        let flickerTime = 0;

        app.ticker.add((ticker) => {
          const dt = Math.min(ticker.deltaMS / 1000, 0.05);
          const input = controls.poll();

          if (input.gamepadName !== lastGamepad) {
            lastGamepad = input.gamepadName;
            setGamepadName(input.gamepadName);
          }

          if (input.lantern) {
            isLanternOn = !isLanternOn;
            setLanternOn(isLanternOn);
          }

          const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
          if (dir !== 0) lastFacing = dir > 0 ? 1 : -1;
          const vx = dir * speed;

          const isBlocking =
            Boolean(input.block) && thrownShield!.state === "carried";
          if (isBlocking !== lastBlocking) {
            lastBlocking = isBlocking;
            setBlocking(isBlocking);
          }

          // Sikte: håll inne Q eller RT för att visa bågen
          const isAiming =
            thrownShield!.state === "carried" && !isBlocking && input.aimHeld;

          const hasAimInput = Math.hypot(input.aimX, input.aimY) > 0.15;
          const aimDirX = hasAimInput ? input.aimX : lastFacing;
          const aimDirY = hasAimInput ? input.aimY : -0.25;

          if (hasAimInput && Math.abs(input.aimX) > 0.2) {
            lastFacing = input.aimX >= 0 ? 1 : -1;
          }

          const aimVelocity = {
            vx: aimDirX * 720,
            vy: aimDirY * 560 - 120,
          };

          const playerFootY = baseY + knightRig!.root.y;

          shieldAim!.update({
            visible: isAiming,
            x: knightRig!.root.x,
            y: playerFootY,
            vx: aimVelocity.vx,
            vy: aimVelocity.vy,
            floorY: baseY,
            worldWidth: W,
          });

          // Kasta sköld när Q / RT släpps
          if (
            input.throwShield &&
            thrownShield!.state === "carried" &&
            !isBlocking
          ) {
            thrownShield!.throwFrom(
              knightRig!.root.x,
              playerFootY,
              lastFacing,
              aimVelocity,
            );
          }

          // Plocka upp sköld när man är nära (E / RB)
          const distToShield = Math.hypot(
            knightRig!.root.x - thrownShield!.x,
            playerFootY - thrownShield!.y,
          );
          if (
            input.recallShield &&
            thrownShield!.state !== "carried" &&
            distToShield <= 56
          ) {
            thrownShield!.pickup();
          }

          thrownShield!.update({ dt, floorY: baseY, worldWidth: W });

          if (thrownShield!.state !== lastShieldState) {
            lastShieldState = thrownShield!.state;
            setShieldState(thrownShield!.state);
          }

          if (dir !== 0) {
            knightRig!.root.x += vx * dt;
            knightRig!.root.x = Math.max(
              30,
              Math.min(W - 30, knightRig!.root.x),
            );
          }

          if (input.jump && grounded) {
            vy = jumpVelocity;
            grounded = false;
          }

          // Pall-kollision ovanpå nedlagd sköld
          const shieldTop = thrownShield!.y - 9;
          const standingOnShield =
            thrownShield!.state === "deployed" &&
            Math.abs(knightRig!.root.x - thrownShield!.x) <= 28 &&
            vy >= 0 &&
            playerFootY <= shieldTop + 10 &&
            playerFootY + vy * dt >= shieldTop;

          const effectiveFloorOffset = standingOnShield ? shieldTop - baseY : 0;

          vy += gravity * dt;
          knightRig!.root.y += vy * dt;

          if (knightRig!.root.y >= effectiveFloorOffset) {
            knightRig!.root.y = effectiveFloorOffset;
            vy = 0;
            grounded = true;
          } else if (!standingOnShield && knightRig!.root.y < 0 && vy >= 0) {
            grounded = false;
          }

          flickerTime += dt;
          const shieldDeployed = thrownShield!.state !== "carried";
          const { lanternX, lanternY } = knightRig!.update({
            vx,
            vy,
            grounded,
            lanternOn: isLanternOn,
            time: flickerTime,
            dt,
            isBlocking,
            shieldDeployed,
          });

          lighting?.update({
            x: lanternX,
            y: lanternY,
            lanternOn: isLanternOn,
            time: flickerTime,
          });
        });
      } catch (err) {
        if (!destroyed) console.error("Pixi init error:", err);
      }
    })();

    return () => {
      destroyed = true;
      controls.detach();
      shieldAim?.destroy();
      thrownShield?.destroy();
      knightRig?.destroy();
      lighting?.destroy();
      if (initialized) {
        try {
          app.destroy(true, { children: true });
        } catch {
          // Ignorera Strict Mode-städning under pågående unmount
        }
      }
    };
  }, []);

  return (
    <div style={{ color: "#d4d4d8", fontSize: 13 }}>
      <div style={{ marginBottom: 6, display: "flex", gap: 16 }}>
        <span>
          Dosa:{" "}
          {gamepadName
            ? gamepadName
            : "Ingen hittad (tryck på en knapp på handkontrollen)"}
        </span>
        <span>Lantern: {lanternOn ? "Light (F)" : "LightOff (F)"}</span>
        <span>
          Sköld:{" "}
          {shieldState === "carried"
            ? blocking
              ? "Block (Shift)"
              : "Rygg"
            : shieldState === "flying"
              ? "Flyger"
              : "Pall (E)"}
        </span>
      </div>
      <div ref={hostRef} />
    </div>
  );
};
