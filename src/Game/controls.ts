export interface ControlState {
  left: boolean;
  right: boolean;
  jump: boolean;
  block: boolean;
  lantern: boolean;
  throwShield: boolean;
  recallShield: boolean;
  gamepadName: string | null;
}

export const createControls = () => {
  const keys = new Set<string>();
  let jumpQueued = false;
  let lanternQueued = false;
  let throwQueued = false;
  let recallQueued = false;
  let prevJumpPad = false;
  let prevLanternPad = false;
  let prevThrowPad = false;
  let prevRecallPad = false;

  const resetInputs = () => {
    keys.clear();
    jumpQueued = false;
    lanternQueued = false;
    throwQueued = false;
    recallQueued = false;
    prevJumpPad = false;
    prevLanternPad = false;
    prevThrowPad = false;
    prevRecallPad = false;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) {
      e.preventDefault();
    }
    if (!keys.has(key)) {
      if (key === " " || key === "w" || key === "arrowup") jumpQueued = true;
      if (key === "f") lanternQueued = true;
      if (key === "q") throwQueued = true;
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
        throwShield: false,
        recallShield: false,
        gamepadName: null,
      };
    }

    const deadzone = 0.25;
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
    const throwShield = throwHeld && !prevThrowPad;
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
      throwShield,
      recallShield,
      gamepadName: pad.id,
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
      const state: ControlState = {
        left: keys.has("arrowleft") || keys.has("a") || gp.left,
        right: keys.has("arrowright") || keys.has("d") || gp.right,
        jump: jumpQueued || gp.jump,
        lantern: lanternQueued || gp.lantern,
        block: keys.has("shift") || gp.block,
        throwShield: throwQueued || gp.throwShield,
        recallShield: recallQueued || gp.recallShield,
        gamepadName: gp.gamepadName,
      };
      jumpQueued = false;
      lanternQueued = false;
      throwQueued = false;
      recallQueued = false;
      return state;
    },
  };
};
