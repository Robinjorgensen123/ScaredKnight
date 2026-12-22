import { Container, Sprite, Texture } from "pixi.js";

const createGlowTexture = (size = 256): Texture => {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const r = size / 2;
    const grad = ctx.createRadialGradient(r, r, r * 0.08, r, r, r);
    grad.addColorStop(0, "rgba(255, 255, 255, 1)");
    grad.addColorStop(0.45, "rgba(255, 255, 255, 0.78)");
    grad.addColorStop(0.78, "rgba(255, 255, 255, 0.25)");
    grad.addColorStop(1, "rgba(255, 255, 255, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = Texture.from(canvas);
  tex.source.update();
  return tex;
};

const paintDarkness = (
  canvas: HTMLCanvasElement,
  radius: number,
  cx: number,
  cy: number,
) => {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "rgba(5, 6, 10, 0.92)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (radius > 0) {
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    const grad = ctx.createRadialGradient(
      cx,
      cy,
      radius * 0.12,
      cx,
      cy,
      radius,
    );
    grad.addColorStop(0, "rgba(0, 0, 0, 1)");
    grad.addColorStop(0.5, "rgba(0, 0, 0, 0.72)");
    grad.addColorStop(0.85, "rgba(0, 0, 0, 0.22)");
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
};

export interface LightingUpdateParams {
  x: number;
  y: number;
  lanternOn: boolean;
  time: number;
}

export const createLightingSystem = (
  stage: Container,
  width: number,
  height: number,
) => {
  const darkCanvas = document.createElement("canvas");
  darkCanvas.width = width;
  darkCanvas.height = height;
  paintDarkness(darkCanvas, 190, 165, height - 78);

  const darkTexture = Texture.from(darkCanvas);
  const darkness = new Sprite(darkTexture);
  stage.addChild(darkness);

  const glowTexture = createGlowTexture(256);
  const lanternGlow = new Sprite(glowTexture);
  lanternGlow.anchor.set(0.5);
  lanternGlow.blendMode = "add";
  lanternGlow.tint = 0xf59e0b;
  lanternGlow.alpha = 0.28;
  stage.addChild(lanternGlow);

  let lastX = -999;
  let lastY = -999;
  let lastRadius = -1;

  return {
    update: ({ x, y, lanternOn, time }: LightingUpdateParams) => {
      const flicker = lanternOn
        ? 1 + Math.sin(time * 9.5) * 0.04 + Math.cos(time * 21) * 0.02
        : 0;
      const radius = lanternOn ? 195 * flicker : 48;

      lanternGlow.visible = lanternOn;
      lanternGlow.position.set(x, y);
      lanternGlow.scale.set((radius / 128) * 0.72);
      lanternGlow.alpha = lanternOn ? 0.24 + Math.sin(time * 14) * 0.03 : 0;

      if (
        Math.abs(x - lastX) > 1.5 ||
        Math.abs(y - lastY) > 1.5 ||
        Math.abs(radius - lastRadius) > 2
      ) {
        paintDarkness(darkCanvas, radius, x, y);
        darkTexture.source.update();
        lastX = x;
        lastY = y;
        lastRadius = radius;
      }
    },
    destroy: () => {
      darkTexture.destroy(true);
      glowTexture.destroy(true);
    },
  };
};
