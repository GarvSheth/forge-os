import { Canvas, useFrame } from "@react-three/fiber";
import { Points, PointMaterial, Stars } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";

function ParticleField() {
  const ref = useRef<THREE.Points>(null!);
  const positions = useMemo(() => {
    const arr = new Float32Array(2500 * 3);
    for (let i = 0; i < arr.length; i++) arr[i] = (Math.random() - 0.5) * 18;
    return arr;
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.02;
    ref.current.rotation.x += delta * 0.008;
    const { x, y } = state.mouse;
    ref.current.rotation.y += x * delta * 0.05;
    ref.current.rotation.x += y * delta * 0.05;
  });

  return (
    <Points ref={ref} positions={positions} stride={3} frustumCulled={false}>
      <PointMaterial
        transparent
        color="#7dd3fc"
        size={0.014}
        sizeAttenuation
        depthWrite={false}
        opacity={0.9}
      />
    </Points>
  );
}

function OrbitingSphere() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!ref.current) return;
    ref.current.rotation.y = t * 0.15;
    ref.current.rotation.x = t * 0.08;
    ref.current.position.x = Math.sin(t * 0.3) * 4;
    ref.current.position.y = Math.cos(t * 0.2) * 1.5;
  });
  return (
    <mesh ref={ref} position={[3, 0, -3]}>
      <icosahedronGeometry args={[1.4, 1]} />
      <meshBasicMaterial color="#22d3ee" wireframe transparent opacity={0.18} />
    </mesh>
  );
}

function Cam() {
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    state.camera.position.x = Math.sin(t * 0.05) * 0.4;
    state.camera.position.y = Math.cos(t * 0.04) * 0.25;
    state.camera.lookAt(0, 0, 0);
  });
  return null;
}

export function Background({ intense = false }: { intense?: boolean }) {
  return (
    <div className="pointer-events-none fixed inset-0 -z-10">
      <div className="absolute inset-0 grid-bg opacity-40" />
      <Canvas
        camera={{ position: [0, 0, 6], fov: 65 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#050912"]} />
        <fog attach="fog" args={["#050912", 6, 18]} />
        <Stars radius={80} depth={40} count={intense ? 3500 : 1800} factor={3} saturation={0} fade speed={0.6} />
        <ParticleField />
        <OrbitingSphere />
        <Cam />
      </Canvas>
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/60" />
    </div>
  );
}
