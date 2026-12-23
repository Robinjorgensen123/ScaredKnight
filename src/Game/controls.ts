export interface ControlState {
  left: boolean;
  right: boolean;
  jump: boolean;
  block: boolean;
  lantern: boolean;
  aimHeld: boolean;
  throwShield: boolean;
  recallShield: boolean;
  gamepadName: string | null;
  aimX: number;
  aimY: number;
}

export const createControls = () => {
  const keys = new Set<string>();
  let jumpQueued = false;
  let lanternQueued = false;
  let recallQueued = false;

  let prevThrowKey = false;
  let prevJumpPad = false;
  let prevLanternPad = false;
  let prevThrowPad = false;
  let prevRecallPad = false;

  const resetInputs = () => {
    keys.clear();
    jumpQueued = false;
    lanternQueued = false;
    recallQueued = false;
    prevThrowKey = false;
    prevJumpPad = false;
    prevLanternPad = false;
    prevThrowPad = false;
    prevRecallPad = false;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (
      ["arrowleft", "arrowright", "arrowup", "arrowdown", " "].includes(key)
    ) {
      e.preventDefault();
    }
    if (!keys.has(key)) {
      if (key === " " || key === "w") jumpQueued = true;
      if (key === "f") lanternQueued = true;
      if (key === "e") recallQueued = true;
    }
    keys.add(key);
  };

  const onKeyUp = (e: KeyboardEvent) => {
    keys.delete(e.key.toLowerCase());
  };

  const pollGamepad = () => {
    const pads = navigator.getGamepads?.() ?? [];
    const pad = pads.find((p) => p !== null);

    if (!pad) {
      prevJumpPad = false;
      prevLanternPad = false;
      prevThrowPad = false;
      prevRecallPad = false;
      return {
        left: false,
        right: false,
        jump: false,
        block: false,
        lantern: false,
        throwHeld: false,
        recallShield: false,
        gamepadName: null,
        aimX: 0,
        aimY: 0,
      };
    }

    const deadzone = 0.25;
    const rawAimX = pad.axes[2] ?? 0;
    const rawAimY = pad.axes[3] ?? 0;
    const aimX = Math.abs(rawAimX) > deadzone ? rawAimX : 0;
    const aimY = Math.abs(rawAimY) > deadzone ? rawAimY : 0;
    const axisX = pad.axes[0] ?? 0;
    const dpadLeft = Boolean(pad.buttons[14]?.pressed);
    const dpadRight = Boolean(pad.buttons[15]?.pressed);

    const left = axisX < -deadzone || dpadLeft;
    const right = axisX > deadzone || dpadRight;

    const jumpHeld = Boolean(
      pad.buttons[0]?.pressed || pad.buttons[1]?.pressed,
    );
    const lanternHeld = Boolean(
      pad.buttons[2]?.pressed || pad.buttons[3]?.pressed,
    );
    const block = Boolean(pad.buttons[4]?.pressed || pad.buttons[6]?.pressed);
    const throwHeld = Boolean(pad.buttons[7]?.pressed); // RT
    const recallHeld = Boolean(pad.buttons[5]?.pressed); // RB

    const jump = jumpHeld && !prevJumpPad;
    const lantern = lanternHeld && !prevLanternPad;
    const recallShield = recallHeld && !prevRecallPad;

    prevJumpPad = jumpHeld;
    prevLanternPad = lanternHeld;
    prevThrowPad = throwHeld;
    prevRecallPad = recallHeld;

    return {
      left,
      right,
      jump,
      lantern,
      block,
      throwHeld,
      recallShield,
      gamepadName: pad.id,
      aimX,
      aimY,
    };
  };

  return {
    attach: () => {
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
    },
    detach: () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      resetInputs();
    },
    poll: (): ControlState => {
      const gp = pollGamepad();

      const throwKeyHeld = keys.has("q");
      const aimHeld = throwKeyHeld || gp.throwHeld;
      const throwReleased =
        (prevThrowKey && !throwKeyHeld) || (prevThrowPad && !gp.throwHeld);

      prevThrowKey = throwKeyHeld;

      const keyAimX =
        (keys.has("arrowright") ? 1 : 0) - (keys.has("arrowleft") ? 1 : 0);
      const keyAimY =
        (keys.has("arrowdown") ? 1 : 0) - (keys.has("arrowup") ? 1 : 0);

      const hasPadAim = Math.hypot(gp.aimX, gp.aimY) > 0.2;
      const aimX = hasPadAim ? gp.aimX : keyAimX;
      const aimY = hasPadAim ? gp.aimY : keyAimY;

      const state: ControlState = {
        left: keys.has("a") || gp.left,
        right: keys.has("d") || gp.right,
        jump: jumpQueued || gp.jump,
        lantern: lanternQueued || gp.lantern,
        block: keys.has("shift") || gp.block,
        aimHeld,
        throwShield: throwReleased,
        recallShield: recallQueued || gp.recallShield,
        gamepadName: gp.gamepadName,
        aimX,
        aimY,
      };

      jumpQueued = false;
      lanternQueued = false;
      recallQueued = false;
      return state;
    },
  };
};
