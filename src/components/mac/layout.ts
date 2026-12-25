/**
 * Shared measurements, in Three.js units.
 * The camera looks straight ahead but is shifted up and to the right (a "lens shift"), so the top and
 * side of the computer show while the front face stays a true rectangle. That lets HTML sit exactly on
 * the screen using plain percentages.
 */
export const FRONT = 1.6; // z of the computer's front face
export const CAMERA = [5, 5.5, 28] as const;
export const FRAME = { left: -2.9, right: 2.8, bottom: -3.4, top: 3.0 }; // what the canvas shows at z = FRONT
export const BODY = { left: -2.1, right: 2.1, bottom: -2.2, top: 2.5 };
export const SCREEN = { left: -1.7, right: 1.7, bottom: -0.2, top: 2.15, radius: 0.18 };

export const ASPECT = (FRAME.right - FRAME.left) / (FRAME.top - FRAME.bottom);

const pct = (n: number) => `${(n * 100).toFixed(3)}%`;
const w = FRAME.right - FRAME.left;
const h = FRAME.top - FRAME.bottom;

/** Where the screen opening lands on the canvas. */
export const SCREEN_BOX = {
  left: pct((SCREEN.left - FRAME.left) / w),
  top: pct((FRAME.top - SCREEN.top) / h),
  width: pct((SCREEN.right - SCREEN.left) / w),
  height: pct((SCREEN.top - SCREEN.bottom) / h),
};
