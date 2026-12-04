// Keyboard and mouse input: arrows/WASD thrust, E scan, F refuel, R restart,
// click sets a navigation marker the ship's autopilot hint points at.
export function createInput() {
  return {
    up: false, down: false, left: false, right: false,
    scan: false, refuel: false, restart: false,
    target: null,
  };
}

const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up',
  ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  KeyE: 'scan', KeyF: 'refuel', KeyR: 'restart',
};

export function attachInput(input, element) {
  window.addEventListener('keydown', (event) => {
    const name = KEYMAP[event.code];
    if (!name) return;
    event.preventDefault();
    input[name] = true;
  });
  window.addEventListener('keyup', (event) => {
    const name = KEYMAP[event.code];
    if (!name) return;
    input[name] = false;
  });
  element.addEventListener('click', (event) => {
    const rect = element.getBoundingClientRect();
    input.target = { x: event.clientX - rect.left, y: event.clientY - rect.top };
  });
}

// Edge-triggered actions (scan/refuel/restart) fire once per press.
export function takeActions(input) {
  const actions = { scan: input.scan, refuel: input.refuel, restart: input.restart };
  input.scan = false;
  input.refuel = false;
  input.restart = false;
  return actions;
}
