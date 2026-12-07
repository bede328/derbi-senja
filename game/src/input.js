// Derbi Senja — input.js
// Membaca keyboard dan mouse: WASD/panah untuk bergerak, Shift lari,
// Space operan, Enter/X tembak, P jeda, R mulai ulang. Mouse: klik
// ke arah tujuan menggerakkan pemain, klik kanan menembak.

export function createInput() {
  const state = {
    up: false,
    down: false,
    left: false,
    right: false,
    sprint: false,
    passPressed: false,
    shootPressed: false,
    pausePressed: false,
    restartPressed: false,
    mouseX: 0,
    mouseY: 0,
    mouseMove: false,
    mouseShoot: false,
  };

  const keyMap = {
    KeyW: 'up',
    ArrowUp: 'up',
    KeyS: 'down',
    ArrowDown: 'down',
    KeyA: 'left',
    ArrowLeft: 'left',
    KeyD: 'right',
    ArrowRight: 'right',
    ShiftLeft: 'sprint',
    ShiftRight: 'sprint',
  };

  function onKeyDown(e) {
    const field = keyMap[e.code];
    if (field) {
      state[field] = true;
      e.preventDefault();
    }
    if (e.code === 'Space') {
      state.passPressed = true;
      e.preventDefault();
    }
    if (e.code === 'Enter' || e.code === 'KeyX') {
      state.shootPressed = true;
      e.preventDefault();
    }
    if (e.code === 'KeyP') state.pausePressed = true;
    if (e.code === 'KeyR') state.restartPressed = true;
  }

  function onKeyUp(e) {
    const field = keyMap[e.code];
    if (field) state[field] = false;
  }

  function onMouseMove(e) {
    state.mouseX = e.clientX;
    state.mouseY = e.clientY;
    state.mouseMove = true;
  }

  function onMouseDown(e) {
    if (e.button === 2) state.mouseShoot = true;
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mousedown', onMouseDown);
  window.addEventListener('contextmenu', (e) => e.preventDefault());

  state.moveVector = () => {
    let dx = 0;
    let dy = 0;
    if (state.up) dy -= 1;
    if (state.down) dy += 1;
    if (state.left) dx -= 1;
    if (state.right) dx += 1;
    return { dx, dy };
  };

  state.consumePass = () => {
    const v = state.passPressed;
    state.passPressed = false;
    return v;
  };
  state.consumeShoot = () => {
    const v = state.shootPressed || state.mouseShoot;
    state.shootPressed = false;
    state.mouseShoot = false;
    return v;
  };
  state.consumePause = () => {
    const v = state.pausePressed;
    state.pausePressed = false;
    return v;
  };
  state.consumeRestart = () => {
    const v = state.restartPressed;
    state.restartPressed = false;
    return v;
  };

  return state;
}
