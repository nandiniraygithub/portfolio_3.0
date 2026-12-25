"use client";

import { useLayoutEffect, type RefObject } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import Computer from "./Computer";
import type { Controls } from "./controls";
import { CAMERA, FRAME, FRONT } from "./layout";

/** Off-axis projection: the canvas shows exactly FRAME on the computer's front plane. */
function LensShift() {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    const { camera, invalidate } = get();
    const [cx, cy, cz] = CAMERA;
    const near = 1;
    const k = near / (cz - FRONT);
    camera.projectionMatrix.makePerspective(
      (FRAME.left - cx) * k, (FRAME.right - cx) * k,
      (FRAME.top - cy) * k, (FRAME.bottom - cy) * k,
      near, 80,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    invalidate();
  }, [get, size]);
  return null;
}

/** Lets the page ask for a new frame when a real key or the real mouse changes something. */
function Redraw({ controls }: { controls: RefObject<Controls> }) {
  const invalidate = useThree((s) => s.invalidate);
  useLayoutEffect(() => controls.current.connect(() => invalidate()), [controls, invalidate]);
  return null;
}

/** The computer, keyboard and mouse. Drawn only when something moves; the game is a 2D canvas on its screen. */
export default function MacScene({ controls, onKey }: { controls: RefObject<Controls>; onKey: (code: string, down: boolean) => void }) {
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 1.75]}
      camera={{ manual: true, position: [...CAMERA], rotation: [0, 0, 0] }}
      aria-hidden="true"
    >
      <LensShift />
      <Redraw controls={controls} />
      <ambientLight intensity={1.7} color="#fffaf2" />
      <directionalLight position={[-5, 8, 10]} intensity={1.5} color="#fff8ec" />
      <directionalLight position={[8, 2, 3]} intensity={0.45} color="#ffe6c4" />
      <Computer controls={controls} onKey={onKey} />
    </Canvas>
  );
}
