import { useEffect, useRef, useState } from "react";
import { Application, Graphics } from "pixi.js";
import { createControls } from "../Game/controls";
import { drawKnight } from "../Game/knight";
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

        // Scared Knight
        const knight = new Graphics();
        const baseY = H - 58;
        drawKnight(knight, baseY);
        knight.position.set(140, 0);
        app.stage.addChild(knight);

        //Lantern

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
          // vä / hö
          const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
          if (dir !== 0) {
            knight.x += dir * speed * dt;
            knight.x = Math.max(30, Math.min(W - 30, knight.x));
            knight.scale.x = dir;
          }

          if (input.jumpPressed && grounded) {
            vy = jumpVelocity;
            grounded = false;
          }

          vy += gravity * dt;
          knight.y += vy * dt;

          if (knight.y >= 0) {
            knight.y = 0;
            vy = 0;
            grounded = true;
          }

          flickerTime += dt;
          const facing = knight.scale.x >= 0 ? 1 : -1;
          lighting?.update({
            x: knight.x + facing * 24,
            y: baseY - 22 + knight.y,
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
