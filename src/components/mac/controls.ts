/** What the visitor's real keyboard and mouse are doing, shared with the 3D models without re-rendering React. */
export type Controls = {
  /** `KeyboardEvent.code` of every key currently held down. */
  down: Set<string>;
  /** Where the 3D mouse should sit, as an offset from its resting place. */
  mouse: { x: number; z: number };
  clicking: boolean;
  /** Asks the 3D scene for a new frame. */
  redraw: () => void;
  /** The scene plugs itself in here once it exists; returns how to unplug. */
  connect: (redraw: () => void) => () => void;
};

export function createControls(): Controls {
  let draw = () => {};
  return {
    down: new Set(),
    mouse: { x: 0, z: 0 },
    clicking: false,
    redraw: () => draw(),
    connect: (next) => {
      draw = next;
      return () => { draw = () => {}; };
    },
  };
}

/** The keys that make the robot jump. */
export const JUMP_KEYS = new Set(["Space", "ArrowUp", "KeyW"]);
