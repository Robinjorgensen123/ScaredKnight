import { useEffect, useRef, useState } from "react";
import { Application, Graphics } from "pixi.js";
import { createControls } from "../Game/controls";
import { createKnightRig } from "../Game/knight";
import { createLightingSystem } from "../Game/lighting";

const W = 960;
const H = 540;

export const GameCanvas = () => {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const [gamepadName, setGamepadName] = useState<string | null>(null);
  const [lanternOn, setLanternOn] = useState(true);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let destroyed = false;
    let initialized = false;
    let lastGamepad: string | null = null;
    const app = new Application();
    const controls = createControls();
    controls.attach();
    let lighting: ReturnType<typeof createLightingSystem> | null = null;
    let knightRig: ReturnType<typeof createKnightRig> | null = null;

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

        // Lantern / mörkerlager
        lighting = createLightingSystem(app.stage, W, H);

        // Movement
        const speed = 210;
        const gravity = 1150;
        const jumpVelocity = -480;

        let vy = 0;
        let grounded = true;

        let isLanternOn = true;
        let flickerTime = 0;

        app.ticker.add((ticker) => {
          const dt = Math.min(ticker.deltaMS / 1000, 0.05);
          const input = controls.poll();

          if (input.gamepadName !== lastGamepad) {
            lastGamepad = input.gamepadName;
            setGamepadName(input.gamepadName);
          }

          if (input.lanternTogglePressed) {
            isLanternOn = !isLanternOn;
            setLanternOn(isLanternOn);
          }

          const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
          const vx = dir * speed;

          if (dir !== 0) {
            knightRig!.root.x += vx * dt;
            knightRig!.root.x = Math.max(
              30,
              Math.min(W - 30, knightRig!.root.x),
            );
          }

          if (input.jumpPressed && grounded) {
            vy = jumpVelocity;
            grounded = false;
          }

          vy += gravity * dt;
          knightRig!.root.y += vy * dt;

          if (knightRig!.root.y >= 0) {
            knightRig!.root.y = 0;
            vy = 0;
            grounded = true;
          }

          flickerTime += dt;
          const { lanternX, lanternY } = knightRig!.update({
            vx,
            vy,
            grounded,
            lanternOn: isLanternOn,
            time: flickerTime,
            dt,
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
        <span> Lantern: {lanternOn ? "Light (F)" : "LightOff (F)"}</span>
      </div>
      <div ref={hostRef} />
    </div>
  );
};
