import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { JUMP_KEYS, type Controls } from "./controls";

const BEIGE = "#dcd8c8";
const KEY = "#b7b3a4";

type KeyDef = { code: string; legend: string; x: number; z: number; width: number; accent?: boolean };

/** Rows of [KeyboardEvent.code, printed legend]. */
const ROWS: [string, string][][] = [
  [["Backquote", "`"], ...[..."1234567890"].map((n): [string, string] => [`Digit${n}`, n]), ["Minus", "-"], ["Equal", "="]],
  [["Tab", "tab"], ...[..."QWERTYUIOP"].map((l): [string, string] => [`Key${l}`, l]), ["BracketLeft", "["], ["BracketRight", "]"]],
  [["CapsLock", "caps"], ...[..."ASDFGHJKL"].map((l): [string, string] => [`Key${l}`, l]), ["Semicolon", ";"], ["Enter", "⏎"]],
  [["ShiftLeft", "⇧"], ...[..."ZXCVBNM"].map((l): [string, string] => [`Key${l}`, l]), ["ArrowLeft", "◀"], ["ArrowUp", "▲"], ["ArrowRight", "▶"]],
];

const KEYS: KeyDef[] = [
  ...ROWS.flatMap((row, r) =>
    row.map(([code, legend], i) => ({
      code,
      legend,
      x: (i - (row.length - 1) / 2) * 0.27,
      z: -0.54 + r * 0.25,
      width: 0.23,
      accent: JUMP_KEYS.has(code),
    })),
  ),
  { code: "Space", legend: "JUMP", x: 0, z: 0.5, width: 1.7, accent: true },
];

function legendTexture({ legend, width, accent }: KeyDef) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round((width / 0.21) * 64);
  canvas.height = 64;
  const g = canvas.getContext("2d")!;
  g.fillStyle = accent ? "#ffffff" : "#3c392f";
  g.font = `700 ${legend.length > 1 ? 24 : 36}px system-ui, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(legend, canvas.width / 2, 34);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

type Props = { controls: RefObject<Controls>; onKey: (code: string, down: boolean) => void };

/** Press a model key or button and hold it until the pointer is released anywhere. */
function pressUntilRelease(e: ThreeEvent<PointerEvent>, code: string, onKey: Props["onKey"]) {
  e.stopPropagation();
  onKey(code, true);
  const up = () => {
    onKey(code, false);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", up);
  };
  window.addEventListener("pointerup", up);
  window.addEventListener("pointercancel", up);
}

const hand = (on: boolean) => () => (document.body.style.cursor = on ? "pointer" : "");

export function Keyboard({ controls, onKey }: Props) {
  const keys = useRef<(THREE.Group | null)[]>([]);
  const [legends] = useState(() => KEYS.map(legendTexture));
  useEffect(() => () => { legends.forEach((t) => t.dispose()); document.body.style.cursor = ""; }, [legends]);

  useFrame((state, delta) => {
    const ease = 1 - Math.exp(-Math.min(delta, 1 / 30) * 30);
    let moving = false;
    KEYS.forEach((k, i) => {
      const key = keys.current[i];
      if (!key) return;
      const target = controls.current.down.has(k.code) ? 0.08 : 0.135;
      key.position.y += (target - key.position.y) * ease;
      if (Math.abs(target - key.position.y) < 0.001) key.position.y = target;
      else moving = true;
    });
    if (moving) state.invalidate();
  });

  return (
    <group position={[-0.15, -2.33, 3.05]} rotation={[0.2, 0, 0]}>
      <RoundedBox args={[4, 0.2, 1.55]} radius={0.07}>
        <meshStandardMaterial color={BEIGE} roughness={0.7} />
      </RoundedBox>
      {KEYS.map((k, i) => (
        <group
          key={k.code}
          ref={(el) => { keys.current[i] = el; }}
          position={[k.x, 0.135, k.z]}
          onPointerDown={(e) => pressUntilRelease(e, k.code, onKey)}
          onPointerOver={hand(true)}
          onPointerOut={hand(false)}
        >
          <mesh>
            <boxGeometry args={[k.width, 0.09, 0.21]} />
            <meshStandardMaterial color={k.accent ? "#ff5c00" : KEY} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.047, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[k.width * 0.95, 0.19]} />
            <meshBasicMaterial map={legends[i]} transparent toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

const HOME = new THREE.Vector3(2.4, -2.34, 3);

const cableFrom = (x: number, z: number) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, -2.3, z - 0.4),
      new THREE.Vector3((x + 2.7) / 2, -2.42, (z + 0.6) / 2),
      new THREE.Vector3(2.45, -2.3, 0.6),
      new THREE.Vector3(2.05, -1.9, 0.2),
    ]),
    32,
    0.028,
    6,
  );

/** Follows the visitor's pointer around the desk; its button dips when they click. */
export function Mouse({ controls, onKey }: Props) {
  const body = useRef<THREE.Group>(null);
  const button = useRef<THREE.Mesh>(null);
  const cable = useRef<THREE.Mesh>(null);
  const resting = useMemo(() => cableFrom(HOME.x, HOME.z), []);
  const redraw = useThree((s) => s.invalidate);
  useEffect(() => { redraw(); }, [redraw]);
  useEffect(() => {
    const mesh = cable.current;
    return () => mesh?.geometry.dispose();
  }, []);

  useFrame((state, delta) => {
    const g = body.current;
    if (!g || !button.current || !cable.current) return;
    const ease = 1 - Math.exp(-Math.min(delta, 1 / 30) * 14);
    const tx = HOME.x + controls.current.mouse.x;
    const tz = HOME.z + controls.current.mouse.z;
    const ty = controls.current.clicking ? -2.245 : -2.22;
    const moved = Math.abs(tx - g.position.x) + Math.abs(tz - g.position.z);
    if (moved > 0.003) {
      g.position.x += (tx - g.position.x) * ease;
      g.position.z += (tz - g.position.z) * ease;
      cable.current.geometry.dispose();
      cable.current.geometry = cableFrom(g.position.x, g.position.z);
    }
    button.current.position.y += (ty + 2.34 - button.current.position.y) * ease;
    if (moved > 0.003 || Math.abs(ty + 2.34 - button.current.position.y) > 0.001) state.invalidate();
  });

  return (
    <group>
      <group
        ref={body}
        position={HOME}
        onPointerDown={(e) => pressUntilRelease(e, "Space", onKey)}
        onPointerOver={hand(true)}
        onPointerOut={hand(false)}
      >
        <RoundedBox args={[0.52, 0.22, 0.82]} radius={0.07}>
          <meshStandardMaterial color={BEIGE} roughness={0.7} />
        </RoundedBox>
        <mesh ref={button} position={[0, 0.12, -0.2]}>
          <boxGeometry args={[0.36, 0.05, 0.26]} />
          <meshStandardMaterial color={KEY} />
        </mesh>
      </group>
      <mesh ref={cable} geometry={resting}>
        <meshStandardMaterial color="#8d887a" />
      </mesh>
    </group>
  );
}
