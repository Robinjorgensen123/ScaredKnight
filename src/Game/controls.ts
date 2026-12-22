export interface ControlState {
  left: boolean;
  right: boolean;
  jumpPressed: boolean;
  lanternTogglePressed: boolean;
  gamepadName: string | null;
}

export const createControls = () => {
  const keys = new Set<string>();
  let jumpQueued = false;
  let lanternQueued = false;
  let prevJumpPad = false;
  let prevLanternPad = false;

  const onKeyDown = (e: KeyboardEvent) => {
    const key = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) {
      e.preventDefault();
    }
    if (!keys.has(key)) {
      if (key === " " || key === "w" || key === "arrowup") jumpQueued = true;
      if (key === "f") lanternQueued = true;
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
      return {
        left: false,
        right: false,
        jumpPressed: false,
        lanternTogglePressed: false,
        gamepadName: null,
      };
    }

    const deadzone = 0.25;
    const axisX = pad?.axes[0] ?? 0;
    const dpadLeft = Boolean(pad?.buttons[14]?.pressed);
    const dpadRight = Boolean(pad?.buttons[15]?.pressed);

    const left = axisX < -deadzone || dpadLeft;
    const right = axisX > deadzone || dpadRight;

    const jumpHeld = Boolean(
      pad?.buttons[0]?.pressed || pad?.buttons[1]?.pressed,
    );
    const lanternHeld = Boolean(
      pad?.buttons[2]?.pressed || pad?.buttons[3]?.pressed,
    );

    const jumpPressed = jumpHeld && !prevJumpPad;
    const lanternTogglePressed = lanternHeld && !prevLanternPad;

    prevJumpPad = jumpHeld;
    prevLanternPad = lanternHeld;

    return {
      left,
      right,
      jumpPressed,
      lanternTogglePressed,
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
      keys.clear();
    },
    poll: (): ControlState => {
      const gp = pollGamepad();
      const state: ControlState = {
        left: keys.has("arrowleft") || keys.has("a") || gp.left,
        right: keys.has("arrowright") || keys.has("d") || gp.right,
        jumpPressed: jumpQueued || gp.jumpPressed,
        lanternTogglePressed: lanternQueued || gp.lanternTogglePressed,
        gamepadName: gp.gamepadName,
      };
      jumpQueued = false;
      lanternQueued = false;
      return state;
    },
  };
};
