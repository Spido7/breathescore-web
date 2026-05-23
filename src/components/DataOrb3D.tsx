'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* ─── Particle nodes scattered in a sphere ──────────────────────────────── */
function ParticleField({ count = 60 }: { count?: number }) {
  const pointsRef = useRef<THREE.Points>(null!);

  const { positions, sizes } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const sz = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(2 * Math.random() - 1);
      const theta = 2 * Math.PI * Math.random();
      const r = 1.4 + Math.random() * 0.8;
      pos[i * 3]     = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);
      sz[i] = Math.random() * 3 + 1.5;
    }
    return { positions: pos, sizes: sz };
  }, [count]);

  useFrame(({ clock }) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = clock.getElapsedTime() * 0.08;
      pointsRef.current.rotation.x = Math.sin(clock.getElapsedTime() * 0.04) * 0.15;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[sizes, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#00ffcc"
        size={0.04}
        sizeAttenuation
        transparent
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  );
}

/* ─── Orbital ring lines ─────────────────────────────────────────────────── */
function OrbitalRing({ radius, tilt, speed }: { radius: number; tilt: number; speed: number }) {
  const lineObj = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 128; i++) {
      const angle = (i / 128) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: '#00ffcc', transparent: true, opacity: 0.18 });
    const line = new THREE.Line(geo, mat);
    line.rotation.x = tilt;
    return line;
  }, [radius, tilt]);

  useFrame(({ clock }) => {
    lineObj.rotation.y = clock.getElapsedTime() * speed;
  });

  return <primitive object={lineObj} />;
}

/* ─── Spinning central icosahedron ───────────────────────────────────────── */
function CoreMesh() {
  const meshRef = useRef<THREE.Mesh>(null!);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    meshRef.current.rotation.x = t * 0.22;
    meshRef.current.rotation.y = t * 0.31;
    // gentle breathing scale
    meshRef.current.scale.setScalar(1 + Math.sin(t * 1.2) * 0.025);
  });

  return (
    <mesh ref={meshRef}>
      <icosahedronGeometry args={[0.62, 1]} />
      <meshStandardMaterial
        color="#00ffcc"
        emissive="#00ffcc"
        emissiveIntensity={0.55}
        wireframe
        transparent
        opacity={0.9}
      />
    </mesh>
  );
}

/* ─── Floating data grid planes ──────────────────────────────────────────── */
function GridPlane({ y, opacity }: { y: number; opacity: number }) {
  const ref = useRef<THREE.GridHelper>(null!);
  useFrame(({ clock }) => {
    ref.current.position.y = y + Math.sin(clock.getElapsedTime() * 0.5 + y) * 0.08;
  });
  return (
    <gridHelper
      ref={ref}
      args={[3.2, 10, '#00ffcc', '#1a3a33']}
      position={[0, y, 0]}
      material-transparent
      material-opacity={opacity}
    />
  );
}

/* ─── Mouse-reactive camera rig ──────────────────────────────────────────── */
function CameraRig() {
  const { camera, gl } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  React.useEffect(() => {
    const canvas = gl.domElement;
    const onMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      mouse.current.y = -((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };
    canvas.addEventListener('mousemove', onMove);
    return () => canvas.removeEventListener('mousemove', onMove);
  }, [gl]);

  useFrame(() => {
    camera.position.x += (mouse.current.x * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (mouse.current.y * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* ─── Scene ──────────────────────────────────────────────────────────────── */
function Scene() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 0]} intensity={3.5} color="#00ffcc" distance={6} decay={2} />
      <pointLight position={[3, 2, 2]} intensity={0.8} color="#6ee7e7" distance={8} decay={2} />

      <CoreMesh />
      <ParticleField count={70} />

      <OrbitalRing radius={1.1} tilt={0.3} speed={0.12} />
      <OrbitalRing radius={1.5} tilt={Math.PI / 3} speed={-0.08} />
      <OrbitalRing radius={1.9} tilt={Math.PI / 6} speed={0.05} />

      <GridPlane y={-1.8} opacity={0.35} />
      <GridPlane y={1.8} opacity={0.15} />

      <CameraRig />
    </>
  );
}

/* ─── Mobile CSS fallback orb ────────────────────────────────────────────── */
function MobileFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <div
        className="relative w-64 h-64 rounded-full"
        style={{
          background: 'radial-gradient(circle at 38% 38%, #00ffcc22, #050505 70%)',
          boxShadow: '0 0 80px 20px #00ffcc18, inset 0 0 60px #00ffcc10',
          border: '1px solid #00ffcc22',
          animation: 'breathe 4s ease-in-out infinite',
        }}
      >
        <div
          className="absolute inset-6 rounded-full"
          style={{
            background: 'radial-gradient(circle at 40% 40%, #00ffcc15, transparent 70%)',
            border: '1px solid #00ffcc15',
            animation: 'breathe 4s ease-in-out infinite 0.5s',
          }}
        />
        <div
          className="absolute inset-16 rounded-full"
          style={{
            background: '#00ffcc',
            opacity: 0.12,
            boxShadow: '0 0 30px 10px #00ffcc',
            animation: 'breathe 4s ease-in-out infinite 1s',
          }}
        />
      </div>
    </div>
  );
}

/* ─── Exported wrapper ───────────────────────────────────────────────────── */
interface DataOrb3DProps {
  isMobile?: boolean;
}

export default function DataOrb3D({ isMobile = false }: DataOrb3DProps) {
  if (isMobile) return <MobileFallback />;

  return (
    <Canvas
      camera={{ position: [0, 0, 4.2], fov: 45 }}
      gl={{ antialias: true, alpha: true }}
      style={{ background: 'transparent' }}
      dpr={[1, 1.5]}
    >
      <Scene />
    </Canvas>
  );
}
