// Unified Input Manager: Meta Quest Touch Controllers, Bluetooth Gamepad, & Desktop Keyboard

export class InputManager {
  constructor() {
    this.keys = new Set();
    this.prevDrift = false;
    this.prevFire = false;
    this.prevSteerToggle = false;
    this.prevPlaceToggle = false;
    this.prevRestart = false;

    this._onKeyDown = (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      this.keys.add(e.code);
    };
    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
  }

  _deadzone(v, dz = 0.16) {
    if (Math.abs(v) < dz) return 0;
    return Math.sign(v) * ((Math.abs(v) - dz) / (1 - dz));
  }

  sample(xrSession, steerMode = 'table') {
    let sx = 0;
    let sy = 0;
    let gas = 0;
    let brake = 0;
    let drift = false;
    let fireHeld = false;
    let steerToggleBtn = false;
    let placeToggleBtn = false;
    let restartBtn = false;

    // 1. Desktop Keyboard
    const kLeft = this.keys.has('KeyA') || this.keys.has('ArrowLeft');
    const kRight = this.keys.has('KeyD') || this.keys.has('ArrowRight');
    const kUp = this.keys.has('KeyW') || this.keys.has('ArrowUp');
    const kDown = this.keys.has('KeyS') || this.keys.has('ArrowDown');

    if (kLeft) sx -= 1;
    if (kRight) sx += 1;
    if (kUp) sy += 1;
    if (kDown) sy -= 1;

    if (steerMode === 'table') {
      if (kLeft || kRight || kUp || kDown) gas = 1;
      if (this.keys.has('ControlLeft') || this.keys.has('KeyB')) brake = 1;
    } else {
      if (kUp) gas = 1;
      if (kDown) brake = 1;
    }

    if (this.keys.has('Space')) drift = true;
    if (this.keys.has('KeyF') || this.keys.has('KeyE') || this.keys.has('ShiftLeft') || this.keys.has('ShiftRight')) {
      fireHeld = true;
    }
    if (this.keys.has('KeyC')) steerToggleBtn = true;
    if (this.keys.has('KeyT')) placeToggleBtn = true;
    if (this.keys.has('KeyR')) restartBtn = true;

    // 2. WebXR Quest Touch Controllers
    if (xrSession && xrSession.inputSources) {
      for (const src of xrSession.inputSources) {
        const gp = src.gamepad;
        if (!gp) continue;
        const hand = src.handedness;
        const axX = gp.axes.length >= 4 ? gp.axes[2] : (gp.axes[0] || 0);
        const axY = gp.axes.length >= 4 ? gp.axes[3] : (gp.axes[1] || 0);

        if (hand === 'left') {
          const lx = this._deadzone(axX);
          const ly = this._deadzone(-axY);
          if (Math.hypot(lx, ly) > Math.hypot(sx, sy)) {
            sx = lx;
            sy = ly;
          }
          // Left trigger = fire/trail item
          if ((gp.buttons[0]?.value || 0) > 0.35 || gp.buttons[0]?.pressed) fireHeld = true;
          // Left grip = brake
          if ((gp.buttons[1]?.value || 0) > 0.4 || gp.buttons[1]?.pressed) brake = Math.max(brake, gp.buttons[1]?.value || 1);
          // X button = fire/trail item
          if (gp.buttons[4]?.pressed) fireHeld = true;
          // Y button = toggle Table Placement mode
          if (gp.buttons[5]?.pressed) placeToggleBtn = true;
        } else if (hand === 'right') {
          // Right trigger = gas
          const rt = gp.buttons[0]?.value || (gp.buttons[0]?.pressed ? 1 : 0);
          if (rt > 0.15) gas = Math.max(gas, rt);
          // Right grip or A button = hop + drift
          if ((gp.buttons[1]?.value || 0) > 0.35 || gp.buttons[1]?.pressed || gp.buttons[4]?.pressed) {
            drift = true;
          }
          // B button = toggle Steering Mode
          if (gp.buttons[5]?.pressed) steerToggleBtn = true;
          // Right stick fallback if left stick idle
          const rx = this._deadzone(axX);
          const ry = this._deadzone(-axY);
          if (Math.hypot(sx, sy) < 0.15 && Math.hypot(rx, ry) > 0.2) {
            sx = rx;
            sy = ry;
          }
        }
      }
    }

    // 3. Standard Bluetooth Gamepads (e.g., Xbox / PS / Switch Pro paired to Quest or Mac)
    if (typeof navigator !== 'undefined' && navigator.getGamepads) {
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad || !pad.connected) continue;
        const px = this._deadzone(pad.axes[0] || 0);
        const py = this._deadzone(-(pad.axes[1] || 0));
        if (Math.hypot(px, py) > Math.hypot(sx, sy)) {
          sx = px;
          sy = py;
        }
        const rt = pad.buttons[7]?.value || 0;
        const lt = pad.buttons[6]?.value || 0;
        if (rt > 0.15 || pad.buttons[0]?.pressed) gas = Math.max(gas, rt || 1);
        if (lt > 0.15 || pad.buttons[1]?.pressed) brake = Math.max(brake, lt || 1);
        if (pad.buttons[5]?.pressed) drift = true; // RB
        if (pad.buttons[4]?.pressed || pad.buttons[2]?.pressed) fireHeld = true; // LB or X
        if (pad.buttons[3]?.pressed) steerToggleBtn = true; // Y
        if (pad.buttons[9]?.pressed) restartBtn = true; // Start
      }
    }

    // Normalize stick vector length <= 1
    const mag = Math.hypot(sx, sy);
    if (mag > 1) {
      sx /= mag;
      sy /= mag;
    }

    const hopJustPressed = drift && !this.prevDrift;
    const fireJustPressed = fireHeld && !this.prevFire;
    const fireJustReleased = !fireHeld && this.prevFire;
    const steerModeToggled = steerToggleBtn && !this.prevSteerToggle;
    const placeModeToggled = placeToggleBtn && !this.prevPlaceToggle;
    const restartPressed = restartBtn && !this.prevRestart;

    this.prevDrift = drift;
    this.prevFire = fireHeld;
    this.prevSteerToggle = steerToggleBtn;
    this.prevPlaceToggle = placeToggleBtn;
    this.prevRestart = restartBtn;

    return {
      sx,
      sy,
      gas,
      brake,
      drift,
      hopJustPressed,
      fireHeld,
      fireJustPressed,
      fireJustReleased,
      steerModeToggled,
      placeModeToggled,
      restartPressed,
    };
  }
}
