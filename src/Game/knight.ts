import { Graphics } from "pixi.js";

export const drawKnight = (knight: Graphics, baseY: number) => {
  knight.clear();
  // Sword Hilt
  knight
    .moveTo(-14, baseY - 26)
    .lineTo(-27, baseY - 58)
    .stroke({ color: 0x52525b, width: 3 })
    .rect(-21, baseY - 31, 10, 3)
    .fill(0x71717a);
  // Cape
  knight.poly([
    -23,
    baseY - 1,
    -17,
    baseY - 35,
    11,
    baseY - 35,
    18,
    baseY - 1,
    8,
    baseY - 6,
    -6,
    baseY - 3,
  ]);
  // Shadow Cape
  knight
    .poly([-15, baseY - 3, -10, baseY - 32, -2, baseY - 32, -4, baseY - 3])
    .fill(0x855d12);
  // legs, boots
  knight
    .rect(-10, baseY - 9, 7, 9)
    .fill(0x18181b)
    .rect(3, baseY - 9, 7, 9)
    .fill(0x18181b);
  // Breastplate
  knight
    .ellipse(-11, baseY - 33, 7, 5)
    .fill(0x3f3f46)
    .ellipse(12, baseY - 33, 7, 5)
    .fill(0x3f3f46);

  // Helmet
  knight
    .roundRect(-13, baseY - 60, 26, 25, 11)
    .fill(0x3f3f46)
    .rect(-14, baseY - 43, 28, 5)
    .fill(0x27272a);

  //Helm acc

  knight.poly([-4, baseY - 60, 2, baseY - 68, 7, baseY - 60]).fill(0x52525b);

  //Visir && Ögon

  knight
    .roundRect(-2, baseY - 50, 14, 6, 2)
    .fill(0x09090b)
    .circle(4, baseY - 47, 1.5)
    .fill(0xfef3c7)
    .circle(9, baseY - 47, 1.5)
    .fill(0xfef3c7);

  //ARM + Lykta

  knight
    .moveTo(9, baseY - 28)
    .lineTo(24, baseY - 22)
    .stroke({ color: 0x3f3f46, width: 4, cap: "round" })
    .roundRect(20, baseY - 26, 10, 13, 2)
    .fill(0x18181b)
    .circle(25, baseY - 19, 4)
    .fill(0xfde68a);
};
