import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { prefersReducedMotion } from '../../motion/motionConfig';

const WeatherParticles = ({ moodNorm }) => {
  const pointsRef = useRef(null);
  const count = 90;

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 7;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 5;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 3 - 1;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (!pointsRef.current) return;
    const pos = pointsRef.current.geometry.attributes.position.array;
    const isRain = moodNorm < 0.45;
    for (let i = 0; i < count; i++) {
      if (isRain) {
        pos[i * 3 + 1] -= delta * (3.2 - moodNorm * 2);
        if (pos[i * 3 + 1] < -2.5) pos[i * 3 + 1] = 2.5;
      } else {
        pos[i * 3 + 1] += delta * (0.35 + moodNorm * 0.4);
        if (pos[i * 3 + 1] > 2.5) pos[i * 3 + 1] = -2.5;
      }
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  const color = moodNorm < 0.45 ? '#93c5fd' : '#fde68a';

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={moodNorm < 0.45 ? 0.055 : 0.075} color={color} transparent opacity={0.75} />
    </points>
  );
};

const MoodCreature = ({ moodNorm }) => {
  const groupRef = useRef(null);
  const furColor = useMemo(() => {
    const cStorm = new THREE.Color('#64748b');
    const cMid = new THREE.Color('#38bdf8');
    const cSun = new THREE.Color('#fbbf24');
    return moodNorm < 0.5
      ? cStorm.clone().lerp(cMid, moodNorm * 2)
      : cMid.clone().lerp(cSun, (moodNorm - 0.5) * 2);
  }, [moodNorm]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const bounce = 0.06 + moodNorm * 0.1;
    groupRef.current.position.y = Math.sin(t * (1.5 + moodNorm * 1.4)) * bounce;
    groupRef.current.rotation.y = Math.sin(t * 0.7) * 0.22;
  });

  return (
    <group ref={groupRef}>
      {/* Tactile fuzzy-faceted core */}
      <mesh>
        <icosahedronGeometry args={[1.08, 3]} />
        <meshStandardMaterial
          color={furColor}
          roughness={0.82}
          metalness={0.08}
          emissive={furColor}
          emissiveIntensity={0.18 + moodNorm * 0.22}
        />
      </mesh>

      {/* Sunburst / Storm Halo */}
      <mesh rotation={[Math.PI / 2, 0, 0]} scale={1.35 + moodNorm * 0.25}>
        <torusGeometry args={[1.1, 0.025, 12, 48]} />
        <meshBasicMaterial color={moodNorm > 0.55 ? '#fde047' : '#94a3b8'} transparent opacity={0.45} />
      </mesh>

      {/* Eyes */}
      <mesh position={[-0.3, 0.18, 0.94]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>
      <mesh position={[0.3, 0.18, 0.94]}>
        <sphereGeometry args={[0.1, 16, 16]} />
        <meshStandardMaterial color="#0f172a" roughness={0.2} />
      </mesh>
      {/* Eye highlights */}
      <mesh position={[-0.27, 0.22, 1.03]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[0.33, 0.22, 1.03]}>
        <sphereGeometry args={[0.032, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Expressive Mouth (rotates/scales from worried to smiling) */}
      <mesh
        position={[0, -0.14, 0.96]}
        rotation={[0, 0, moodNorm < 0.4 ? Math.PI : 0]}
        scale={[1, moodNorm > 0.45 ? 0.7 + moodNorm * 0.5 : 0.7, 1]}
      >
        <torusGeometry args={[0.16, 0.032, 8, 20, Math.PI]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
    </group>
  );
};

const TempraMoodScene = ({ mood = 6 }) => {
  const moodNorm = Math.max(0, Math.min(1, (mood - 1) / 9));
  const reduced = prefersReducedMotion();

  const bgGradient = useMemo(() => {
    if (mood <= 3) return 'radial-gradient(circle at 50% 45%, #334155 0%, #0f172a 78%)';
    if (mood <= 6) return 'radial-gradient(circle at 50% 45%, #1e3a5f 0%, #0b1322 78%)';
    return 'radial-gradient(circle at 50% 45%, rgba(251, 191, 36, 0.38) 0%, #1c1917 78%)';
  }, [mood]);

  const supportsWebGL = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  }, []);

  if (!supportsWebGL || reduced) {
    return (
      <div
        style={{
          height: '240px',
          borderRadius: '16px',
          background: bgGradient,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '3.2rem'
        }}
      >
        {mood <= 3 ? '🌧️' : mood <= 6 ? '⛅' : '☀️'}
      </div>
    );
  }

  return (
    <div style={{ height: '240px', borderRadius: '16px', overflow: 'hidden', background: bgGradient, transition: 'background 0.5s ease' }}>
      <Canvas dpr={[1, 2]} camera={{ position: [0, 0.1, 4.1], fov: 42 }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.7 + moodNorm * 0.5} />
          <directionalLight position={[3, 4, 5]} intensity={1.1 + moodNorm * 0.8} color={moodNorm > 0.5 ? '#fef3c7' : '#bae6fd'} />
          <MoodCreature moodNorm={moodNorm} />
          <WeatherParticles moodNorm={moodNorm} />
        </Suspense>
      </Canvas>
    </div>
  );
};

export default TempraMoodScene;
