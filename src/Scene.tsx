import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrthographicCamera } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as T from "three";
import { buildCaps, chassis, robot } from "./models";
import { keys, sequence, intervals, type State } from "./game";
import { tick } from "./audio";

type Props = {
  state: State;
  muted: boolean;
  paused: boolean;
  reduce: boolean;
  finish: () => void;
};
const rest = { x: -0.83, y: 1.09 };
const smooth = (n: number) => {
  const t = T.MathUtils.clamp(n, 0, 1);
  return t * t * (3 - 2 * t);
};
function Rig({ state, muted, paused, reduce, finish }: Props) {
  const { size, invalidate } = useThree();
  const hand = useRef<T.Mesh>(null!);
  const shadow = useRef<T.Mesh>(null!);
  const caps = useRef<T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>[]>([]);
  const board = useMemo(chassis, []),
    shapes = useMemo(buildCaps, []),
    model = useMemo(robot, []);
  const shade = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!,
      gradient = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gradient.addColorStop(0, "rgba(2,6,18,.63)");
    gradient.addColorStop(1, "rgba(2,6,18,0)");
    g.fillStyle = gradient;
    g.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  }, []);
  const path = useMemo(() => sequence(state.answer), [state.answer]);
  const elapsed = useRef(0),
    last = useRef(-1);
  const playing = state.phase === "playing";
  useEffect(() => {
    elapsed.current = 0;
    last.current = -1;
    invalidate();
  }, [state, invalidate]);
  useEffect(() => {
    invalidate();
  }, [paused, invalidate]);
  useFrame((_, dt) => {
    if (paused || document.hidden) return;
    const step = intervals[state.replay];
    // Bound frame steps so even slow GPUs present every contact.
    const time = elapsed.current;
    const i = playing ? Math.floor(time / step) : -1;
    const t = time / step - i;
    const prev = i > 0 ? path[i - 1] : rest;
    const target = path[i] ?? rest;
    const move = reduce ? 1 : smooth(t / 0.48);
    const down =
      playing && i < path.length
        ? smooth((t - 0.37) / 0.14) * (1 - smooth((t - 0.82) / 0.15))
        : 0;
    const press =
      playing && i < path.length
        ? smooth((t - 0.46) / 0.08) * (1 - smooth((t - 0.81) / 0.09))
        : 0;
    if (press > 0 && last.current !== i) {
      last.current = i;
      if (!muted) tick();
    }
    for (let n = 0; n < keys.length; n++) {
      const mesh = caps.current[n],
        amount = keys[n] === target ? press : 0;
      mesh.position.z = -amount * 0.19;
      mesh.material.color.setScalar(1 - amount);
      mesh.material.emissiveIntensity = amount * 1.1;
    }
    const x = T.MathUtils.lerp(prev.x, target.x, move),
      y = T.MathUtils.lerp(prev.y, target.y, move);
    const z = 0.535 + 0.58 * (1 - down) - press * 0.19;
    const angle = -0.63 + Math.max(0, x) * 0.213;
    const scale =
      0.92 -
      0.04 * down -
      smooth((y - 0.9) / 0.6) * (0.08 + 0.14 * smooth((angle + 0.63) / 0.32));
    hand.current.position.set(x, y + 0.17, z);
    hand.current.rotation.z = angle;
    hand.current.scale.setScalar(scale);
    shadow.current.position.set(
      x + (Math.cos(angle) * 0.65 - Math.sin(angle) * 2.7) * scale,
      y + (Math.sin(angle) * 0.65 + Math.cos(angle) * 2.7) * scale,
      0.557,
    );
    shadow.current.rotation.z = angle;
    if (playing) {
      if (i >= path.length && t >= 0.5) {
        finish();
        return;
      }
      elapsed.current += Math.min(dt * 1000, step * 0.16);
      invalidate();
    }
  });
  return (
    <>
      <OrthographicCamera
        makeDefault
        position={[0, -10, 22]}
        rotation={[Math.atan2(10, 22), 0, 0]}
        zoom={Math.min(size.width / 16.65, size.height / 9.15)}
        near={0.1}
        far={60}
      />
      <hemisphereLight args={["#e4efff", "#697ea5", 1.4]} />
      <directionalLight position={[-5, 6, 9]} intensity={2.15} />
      <directionalLight
        position={[7, -2, 4]}
        color="#9bbaff"
        intensity={1.15}
      />
      <group position={[0, -1.6, 0]}>
        <mesh geometry={board}>
          <meshStandardMaterial
            vertexColors
            roughness={0.46}
            metalness={0.21}
          />
        </mesh>
        {keys.map((k, n) => (
          <mesh
            ref={(m) => {
              if (m)
                caps.current[n] = m as T.Mesh<
                  T.BufferGeometry,
                  T.MeshStandardMaterial
                >;
            }}
            key={n}
            position={[k.x, k.y, 0]}
            geometry={shapes[n]}
          >
            <meshStandardMaterial
              vertexColors
              emissive="#0af6ff"
              emissiveIntensity={0}
              roughness={0.55}
            />
          </mesh>
        ))}
        <mesh ref={shadow}>
          <planeGeometry args={[4, 5.7]} />
          <meshBasicMaterial map={shade} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={model} ref={hand}>
          <meshStandardMaterial vertexColors roughness={0.4} metalness={0.19} />
        </mesh>
      </group>
    </>
  );
}
export default function Scene(
  props: Props & { fail: () => void; ready: () => void },
) {
  return (
    <Canvas
      flat
      frameloop="demand"
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", props.fail);
        props.ready();
      }}
    >
      <Rig {...props} />
    </Canvas>
  );
}
