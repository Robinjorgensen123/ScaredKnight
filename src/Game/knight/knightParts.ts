import { Container, Graphics } from "pixi.js";
import { KNIGHT_CONFIG as C } from "./knightPalette";

export interface KnightParts {
  body: Container;
  backMount: Container;
  frontMount: Container;
  sideSword: Graphics;
  capeTail: Graphics;
  capeCollar: Graphics;
  backLeg: Container;
  frontLeg: Container;
  balanceArm: Container;
  torso: Container;
  head: Container;
  eyes: Container;
  visorPivot: Container;
  lanternPivot: Container;
  lanternG: Graphics;
}

export function buildKnightParts(baseY: number): KnightParts {
  const body = new Container();
  body.position.set(0, baseY);
  body.scale.set(C.baseScale, C.baseScale);

  const backMount = new Container();
  const frontMount = new Container();

  const sideSword = new Graphics();
  sideSword.position.set(-3, -16);
  sideSword
    .moveTo(-4, -8)
    .lineTo(-18, 22)
    .stroke({ color: C.sword.sheathDark, width: 4, cap: "round" })
    .moveTo(-4, -8)
    .lineTo(-18, 22)
    .stroke({ color: C.sword.blade, width: 1.2, cap: "round" })
    .moveTo(0, -13)
    .lineTo(-9, -4)
    .stroke({ color: C.sword.guard, width: 2.2, cap: "round" });

  const capeTail = new Graphics();
  capeTail.position.set(-6, -34);

  const capeCollar = new Graphics();
  capeCollar.position.set(-2, -35);
  capeCollar.poly([-13, 0, 11, 0, 14, 10, -14, 10]).fill(C.cape.outer);

  const makeLeg = (x: number, shin: number, boot: number) => {
    const leg = new Container();
    leg.position.set(x, -13);
    leg.addChild(
      new Graphics()
        .roundRect(-3.5, 0, 7, 13, 2)
        .fill(shin)
        .roundRect(-5, 10, 10, 4, 2)
        .fill(boot),
    );
    return leg;
  };
  const backLeg = makeLeg(-5, C.armor.dark, C.armor.mid);
  const frontLeg = makeLeg(5, C.armor.mid, C.armor.plate);

  const balanceArm = new Container();
  balanceArm.position.set(-8, -29);
  balanceArm.addChild(
    new Graphics()
      .moveTo(0, 0)
      .lineTo(-7, 11)
      .stroke({ color: C.armor.mid, width: 3.5, cap: "round" })
      .circle(-7, 12, 3)
      .fill(C.armor.plate),
  );

  const torso = new Container();
  torso.position.set(0, -13);
  torso.addChild(
    new Graphics()
      .poly([-9, -23, 11, -23, 7, -2, -5, -2])
      .fill(C.armor.steel)
      .poly([-2, -22, 6, -22, 3, -4, -3, -4])
      .fill(C.armor.highlight)
      .ellipse(-10, -20, 6, 4.5)
      .fill(C.armor.mid)
      .ellipse(11, -20, 6.5, 4.8)
      .fill(C.armor.plate),
  );

  const head = new Container();
  head.position.set(1, -35);

  const helmetG = new Graphics()
    .roundRect(-13, -28, 26, 26, 12)
    .fill(C.armor.plate)
    .moveTo(-7, -27)
    .lineTo(-4, -12)
    .stroke({ color: C.armor.rim, width: 1.2 })
    .moveTo(1, -28)
    .lineTo(2, -12)
    .stroke({ color: C.armor.bright, width: 1.3 })
    .moveTo(8, -26)
    .lineTo(8, -12)
    .stroke({ color: C.armor.mid, width: 1.2 })
    .poly([-8, -8, 11, -8, 7, 2, -5, 1])
    .fill(C.armor.mid)
    .roundRect(-14, -9, 26, 5, 2)
    .fill(C.armor.steel);

  const faceOpening = new Graphics()
    .roundRect(-1, -20, 15, 12, 4)
    .fill(C.face.cavity)
    .poly([7, -15, 12, -11, 7, -10])
    .fill(C.face.shadow);

  const eyes = new Container();
  eyes.position.set(6.5, -15);
  eyes.addChild(
    new Graphics().circle(-2.6, 0, 1.5).fill(C.face.eyeGlow),
    new Graphics().circle(2.8, 0, 1.5).fill(C.face.eyeGlow),
  );

  const visorPivot = new Container();
  visorPivot.position.set(6.5, -24);
  visorPivot.addChild(
    new Graphics()
      .poly([-8.5, -4, 8.5, -4, 7, 4.5, -7, 4.5])
      .fill(C.armor.steel)
      .rect(-7, 2.5, 14, 2)
      .fill(C.armor.dark)
      .moveTo(-5, -0.5)
      .lineTo(5, -0.5)
      .stroke({ color: 0x09090b, width: 1.4, cap: "round" }),
  );

  head.addChild(helmetG, faceOpening, eyes, visorPivot);

  const lanternPivot = new Container();
  lanternPivot.position.set(10, -28);
  const lanternG = new Graphics()
    .moveTo(0, 0)
    .lineTo(12, 9)
    .stroke({ color: C.armor.steel, width: 3.5, cap: "round" })
    .roundRect(8, 7, 10, 12, 2)
    .fill(C.lantern.frame)
    .circle(13, 13, 3.8)
    .fill(C.lantern.core);
  lanternPivot.addChild(lanternG);

  body.addChild(
    backMount,
    capeTail,
    sideSword,
    balanceArm,
    backLeg,
    torso,
    capeCollar,
    frontLeg,
    head,
    lanternPivot,
    frontMount,
  );

  return {
    body,
    backMount,
    frontMount,
    sideSword,
    capeTail,
    capeCollar,
    backLeg,
    frontLeg,
    balanceArm,
    torso,
    head,
    eyes,
    visorPivot,
    lanternPivot,
    lanternG,
  };
}
