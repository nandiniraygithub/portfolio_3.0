import { useLayoutEffect, useMemo, type RefObject } from "react";
import { ContactShadows, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { BODY, FRONT, SCREEN } from "./layout";
import type { Controls } from "./controls";
import { Keyboard, Mouse } from "./Peripherals";

const BEIGE = "#dcd8c8";
const BEIGE_DARK = "#c6c1af";
const DARK = "#2b2925";

function roundedRect(path: THREE.Path, x0: number, y0: number, x1: number, y1: number, r: number) {
  path.moveTo(x0 + r, y0);
  path.lineTo(x1 - r, y0);
  path.quadraticCurveTo(x1, y0, x1, y0 + r);
  path.lineTo(x1, y1 - r);
  path.quadraticCurveTo(x1, y1, x1 - r, y1);
  path.lineTo(x0 + r, y1);
  path.quadraticCurveTo(x0, y1, x0, y1 - r);
  path.lineTo(x0, y0 + r);
  path.quadraticCurveTo(x0, y0, x0 + r, y0);
}

/** A rounded ring: an outer rectangle with a rounded window cut out, extruded along z. */
function ring(outer: typeof BODY, inner: typeof SCREEN, outerRadius: number, from: number, to: number, bevel: number) {
  const shape = new THREE.Shape();
  roundedRect(shape, outer.left, outer.bottom, outer.right, outer.top, outerRadius);
  const hole = new THREE.Path();
  roundedRect(hole, inner.left, inner.bottom, inner.right, inner.top, inner.radius);
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: to - from - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geometry.translate(0, 0, from + bevel);
  return geometry;
}

export default function Computer({ controls, onKey }: { controls: RefObject<Controls>; onKey: (code: string, down: boolean) => void }) {
  // Shell with a real cavity, so whatever is inside the screen is behind glass, not painted on.
  const shell = useMemo(() => ring(BODY, SCREEN, 0.2, -1.6, FRONT, 0.08), []);
  const liner = useMemo(
    () =>
      ring(
        { left: SCREEN.left - 0.04, right: SCREEN.right + 0.04, bottom: SCREEN.bottom - 0.04, top: SCREEN.top + 0.04 },
        { ...SCREEN, left: SCREEN.left + 0.01, right: SCREEN.right - 0.01, bottom: SCREEN.bottom + 0.01, top: SCREEN.top - 0.01 },
        SCREEN.radius,
        -1.45,
        FRONT - 0.2,
        0,
      ),
    [],
  );
  useLayoutEffect(() => () => { shell.dispose(); liner.dispose(); }, [shell, liner]);

  const screenW = SCREEN.right - SCREEN.left;
  const screenH = SCREEN.top - SCREEN.bottom;

  return (
    <group>
      <mesh geometry={shell}>
        <meshStandardMaterial color={BEIGE} roughness={0.72} />
      </mesh>
      <mesh geometry={liner}>
        <meshBasicMaterial color="#1c3631" />
      </mesh>
      {/* back of the tube */}
      <mesh position={[0, (SCREEN.top + SCREEN.bottom) / 2, -1.44]}>
        <planeGeometry args={[screenW + 0.4, screenH + 0.4]} />
        <meshBasicMaterial color="#25453e" />
      </mesh>

      {/* floppy slot */}
      <mesh position={[0.75, -0.92, FRONT]}>
        <boxGeometry args={[1.35, 0.09, 0.03]} />
        <meshStandardMaterial color={DARK} />
      </mesh>
      <mesh position={[1.3, -0.92, FRONT]}>
        <boxGeometry args={[0.28, 0.2, 0.035]} />
        <meshStandardMaterial color={DARK} />
      </mesh>
      {/* seam above the chin and a plain badge */}
      <mesh position={[0, -1.82, FRONT]}>
        <boxGeometry args={[4.05, 0.025, 0.012]} />
        <meshStandardMaterial color={BEIGE_DARK} />
      </mesh>
      <mesh position={[-1.45, -1.45, FRONT]}>
        <boxGeometry args={[0.24, 0.24, 0.02]} />
        <meshStandardMaterial color="#ff5c00" />
      </mesh>
      {/* side vents */}
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[BODY.right, -1.1 - i * 0.14, -0.2]}>
          <boxGeometry args={[0.02, 0.05, 1.7]} />
          <meshStandardMaterial color="#8f887a" />
        </mesh>
      ))}
      {/* carry handle recess on top */}
      <mesh position={[0, BODY.top, -0.7]}>
        <boxGeometry args={[1.9, 0.02, 0.62]} />
        <meshStandardMaterial color="#9d9684" />
      </mesh>

      {/* foot */}
      <RoundedBox args={[3.8, 0.3, 2.8]} radius={0.05} position={[0, -2.33, -0.05]}>
        <meshStandardMaterial color={BEIGE_DARK} roughness={0.8} />
      </RoundedBox>

      <Keyboard controls={controls} onKey={onKey} />
      <Mouse controls={controls} onKey={onKey} />
      <ContactShadows position={[0, -2.5, 1.2]} scale={8} resolution={512} blur={2.8} opacity={0.45} far={3} frames={1} />
    </group>
  );
}
