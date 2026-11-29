// input.js — keyboard for two players plus mouse clicks on the menus.
// P1: A/D move, W jump, S block, F light, G heavy, H special, J super.
// P2: arrows move/jump/block, , light, . heavy, / special, ShiftRight super.
// Enter confirms, Esc pauses. Mouse clicks the on-screen buttons.

export function blankInput() {
  return { left: false, right: false, up: false, down: false, jump: false,
    block: false, light: false, heavy: false, special: false, super: false };
}

// edge-triggered presses: true only on the frame the key goes down
export function blankPress() {
  return { light: false, heavy: false, special: false, super: false, jump: false };
}

const P1_KEYS = {
  KeyA: 'left', KeyD: 'right', KeyW: 'up', KeyS: 'down',
  KeyF: 'light', KeyG: 'heavy', KeyH: 'special', KeyJ: 'super',
};
const P2_KEYS = {
  ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down',
  Comma: 'light', Period: 'heavy', Slash: 'special', ShiftRight: 'super',
};

export class Keyboard {
  constructor() {
    this.held = new Set();
    this.pressed = new Set();
    this.onKeyDown = (e) => {
      if (e.repeat) return;
      this.held.add(e.code);
      this.pressed.add(e.code);
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Slash'].includes(e.code)) e.preventDefault();
    };
    this.onKeyUp = (e) => { this.held.delete(e.code); };
    this.onBlur = () => { this.held.clear(); };
  }
  attach() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);
  }
  detach() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
  }
  /** Held-state input for one player this frame. */
  read(map) {
    const inp = blankInput();
    for (const [code, name] of Object.entries(map)) {
      if (this.held.has(code)) inp[name] = true;
    }
    inp.jump = inp.up;
    inp.block = inp.down;
    return inp;
  }
  /** Edge presses for one player this frame (consumes them). */
  readPress(map) {
    const p = blankPress();
    for (const [code, name] of Object.entries(map)) {
      if (this.pressed.has(code) && name in p) p[name] = true;
    }
    return p;
  }
  /** Any confirm key (Enter / Space) pressed this frame. */
  confirmPressed() {
    return this.pressed.has('Enter') || this.pressed.has('Space');
  }
  escapePressed() { return this.pressed.has('Escape'); }
  endFrame() { this.pressed.clear(); }
  readP1() { return this.read(P1_KEYS); }
  readP2() { return this.read(P2_KEYS); }
  readP1Press() { return this.readPress(P1_KEYS); }
  readP2Press() { return this.readPress(P2_KEYS); }
}

/** Merge held input with edge presses: attacks fire once per key press. */
export function mergeInput(held, press) {
  return {
    left: held.left, right: held.right, up: held.up, down: held.down,
    jump: press.jump, block: held.block,
    light: press.light, heavy: press.heavy, special: press.special, super: press.super,
  };
}
