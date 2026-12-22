import { useEffect, useRef, useState } from "react";
import { Application, Graphics } from "pixi.js";
import { createControls } from "../Game/controls";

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

        knight
          .poly([
            -18,
            baseY - 2,
            -10,
            baseY - 34,
            12,
            baseY - 34,
            16,
            baseY - 2,
          ])
          .fill(0xb4821e)
          .rect(-8, baseY - 34, 18, 26)
          .fill(0x27272a)
          .circle(0, baseY - 43, 12)
          .fill(0x3f3f46)
          .circle(24, baseY - 22, 5)
          .fill(0xfde68a);

        knight.position.set(140, 0);
        app.stage.addChild(knight);

        //Lantern

        const lanternGlow = new Graphics();
        lanternGlow.blendMode = "add";
        lanternGlow
          .circle(0, 0, 135)
          .fill({ color: 0xf59e0b, alpha: 0.08 })
          .circle(0, 0, 72)
          .fill({ color: 0xfbbf24, alpha: 0.14 })
          .circle(0, 0, 26)
          .fill({ color: 0xfef3c7, alpha: 0.25 });
        app.stage.addChild(lanternGlow);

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

          const facing = knight.scale.x >= 0 ? 1 : -1;
          lanternGlow.position.set(
            knight.x + facing * 24,
            baseY - 22 + knight.y,
          );
          lanternGlow.visible = isLanternOn;

          if (isLanternOn) {
            flickerTime += dt * 9;
            const pulse =
              1 +
              Math.sin(flickerTime) * 0.04 +
              Math.cos(flickerTime * 2.3) * 0.02;
            lanternGlow.scale.set(pulse);
          }
        });
      } catch (err) {
        if (!destroyed) console.error("Pixi init error:", err);
      }
    })();

    return () => {
      destroyed = true;
      controls.detach();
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
