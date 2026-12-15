import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import SceneLighting from './SceneLighting';
import SceneCamera from './SceneCamera';
import SceneFallback from './SceneFallback';

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

const ZoneStructure = ({ zone, selected, hovered, heatMode, onSelect, onHover, reducedMotion }) => {
  const groupRef = useRef(null);
  const ringRef = useRef(null);
  const [x, y, z] = zone.position;

  useFrame((state) => {
    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      ringRef.current.rotation.z = t * (selected ? 0.9 : 0.35);
    }
    if (groupRef.current && selected) {
      groupRef.current.position.y = y + Math.sin(t * 2.2) * 0.06;
    } else if (groupRef.current) {
      groupRef.current.position.y = y;
    }
  });

  const baseColor = heatMode ? zone.heatColor : zone.color;
  const emissiveIntensity = selected ? 0.75 : hovered ? 0.45 : 0.18;
  const h = Math.max(0.9, Math.min(3.2, zone.height || 1.6));

  return (
    <group
      ref={groupRef}
      position={[x, y, z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(zone.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(zone.id);
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default';
        onHover(null);
      }}
    >
      {/* Concrete / Obsidian Pad */}
      <mesh receiveShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[2.3, 0.12, 2.3]} />
        <meshStandardMaterial color="#1e2430" roughness={0.75} metalness={0.25} />
      </mesh>

      {/* Perimeter Selection Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.14, 0]}>
        <ringGeometry args={[1.08, selected ? 1.24 : 1.16, 32]} />
        <meshBasicMaterial
          color={baseColor}
          transparent
          opacity={selected ? 0.95 : hovered ? 0.7 : 0.28}
        />
      </mesh>

      {/* Architectural Structure per Zone Type */}
      {zone.id === 'dungeons' ? (
        <group position={[0, 0.12, 0]}>
          <mesh castShadow position={[-0.7, 1.05, 0]}>
            <boxGeometry args={[0.28, 2.1, 0.32]} />
            <meshStandardMaterial color="#272e3d" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0.7, 1.05, 0]}>
            <boxGeometry args={[0.28, 2.1, 0.32]} />
            <meshStandardMaterial color="#272e3d" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0, 2.15, 0]}>
            <boxGeometry args={[1.75, 0.28, 0.38]} />
            <meshStandardMaterial color="#272e3d" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.05, 0]}>
            <planeGeometry args={[1.1, 1.9]} />
            <meshStandardMaterial
              color={baseColor}
              emissive={baseColor}
              emissiveIntensity={emissiveIntensity + 0.35}
              transparent
              opacity={0.72}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ) : zone.id === 'command' ? (
        <group position={[0, 0.12, 0]}>
          <mesh castShadow position={[0, h / 2, 0]}>
            <cylinderGeometry args={[0.55, 0.85, h, 6]} />
            <meshStandardMaterial
              color="#1c2331"
              metalness={0.65}
              roughness={0.28}
              emissive={baseColor}
              emissiveIntensity={emissiveIntensity * 0.6}
            />
          </mesh>
          <mesh position={[0, h + 0.35, 0]}>
            <octahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial
              color={baseColor}
              emissive={baseColor}
              emissiveIntensity={0.9}
              metalness={0.4}
              roughness={0.2}
            />
          </mesh>
        </group>
      ) : (
        <group position={[0, 0.12, 0]}>
          <mesh castShadow position={[0, h / 2, 0]}>
            <boxGeometry args={[1.35, h, 1.35]} />
            <meshStandardMaterial
              color="#222938"
              metalness={0.5}
              roughness={0.38}
              emissive={baseColor}
              emissiveIntensity={emissiveIntensity * 0.45}
            />
          </mesh>
          {/* Glowing roof trim */}
          <mesh position={[0, h + 0.04, 0]}>
            <boxGeometry args={[1.42, 0.08, 1.42]} />
            <meshStandardMaterial
              color={baseColor}
              emissive={baseColor}
              emissiveIntensity={emissiveIntensity + 0.25}
            />
          </mesh>
        </group>
      )}

      {/* Floating Zone Label on Hover (hidden when selected because Callout Card is shown) */}
      {hovered && !selected && (
        <Html position={[0, h + 0.75, 0]} center zIndexRange={[10, 0]}>
          <div
            style={{
              padding: '4px 10px',
              borderRadius: '6px',
              background: 'rgba(12, 15, 22, 0.92)',
              border: `1px solid ${baseColor}`,
              color: '#f8fafc',
              fontSize: '11px',
              fontWeight: 600,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
              boxShadow: '0 6px 18px rgba(0,0,0,0.5)'
            }}
          >
            {zone.name}
          </div>
        </Html>
      )}
    </group>
  );
};

const LightMast = ({ position }) => (
  <group position={position}>
    <mesh castShadow position={[0, 2.4, 0]}>
      <cylinderGeometry args={[0.05, 0.08, 4.8, 8]} />
      <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
    </mesh>
    <mesh position={[0, 4.8, 0]}>
      <boxGeometry args={[0.45, 0.12, 0.25]} />
      <meshStandardMaterial color="#fbbf24" emissive="#f59e0b" emissiveIntensity={1.4} />
    </mesh>
  </group>
);

const PatrolDrone = ({ reducedMotion }) => {
  const ref = useRef(null);
  useFrame((state) => {
    if (reducedMotion || !ref.current) return;
    const t = state.clock.elapsedTime * 0.55;
    ref.current.position.set(Math.cos(t) * 4.5, 3.3 + Math.sin(t * 2) * 0.25, Math.sin(t) * 4.5);
    ref.current.rotation.y = -t;
  });
  return (
    <mesh ref={ref} position={[4.5, 3.3, 0]}>
      <octahedronGeometry args={[0.16, 0]} />
      <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.2} />
    </mesh>
  );
};

/**
 * HunterHeadquarters — Interactive 3D Operations Yard (Quayline-adapted).
 */
const HunterHeadquarters = ({
  zones = [],
  selectedZoneId = null,
  onSelectZone,
  shiftHour = 20.7,
  heatMode = false,
  focusMode = false,
  reducedMotion = false
}) => {
  const [hoveredId, setHoveredId] = useState(null);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const onVis = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  const selectedZone = useMemo(
    () => zones.find((z) => z.id === selectedZoneId) || null,
    [zones, selectedZoneId]
  );

  const supportsWebGL = useMemo(() => {
    if (typeof window === 'undefined') return false;
    try {
      const c = document.createElement('canvas');
      return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')));
    } catch {
      return false;
    }
  }, []);

  const fallback = (
    <SceneFallback
      zones={zones}
      selectedZoneId={selectedZoneId}
      onSelectZone={onSelectZone}
      heatMode={heatMode}
    />
  );

  if (!supportsWebGL || reducedMotion) {
    return fallback;
  }

  return (
    <WebGLErrorBoundary fallback={fallback}>
      <div style={{ width: '100%', height: '100%', minHeight: '330px', position: 'relative' }}>
        <Canvas
          shadows
          dpr={[1, 2]}
          frameloop={hidden ? 'demand' : 'always'}
          camera={{ position: [11.5, 8.8, 12.2], fov: 38, near: 0.1, far: 100 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onPointerMissed={() => onSelectZone?.(null)}
        >
          <Suspense fallback={null}>
            <SceneLighting shiftHour={shiftHour} focusMode={focusMode} />
            <SceneCamera
              focusPosition={selectedZone ? selectedZone.position : null}
              reducedMotion={reducedMotion}
            />

            {/* Yard Apron / Ground Deck */}
            <mesh receiveShadow rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
              <planeGeometry args={[28, 28]} />
              <meshStandardMaterial color="#111620" roughness={0.85} metalness={0.2} />
            </mesh>
            <gridHelper args={[24, 24, '#243044', '#18202e']} position={[0, 0.01, 0]} />

            {/* Light Masts */}
            <LightMast position={[-6.5, 0, -5.5]} />
            <LightMast position={[6.5, 0, -5.5]} />
            <LightMast position={[-6.5, 0, 5.5]} />
            <LightMast position={[6.5, 0, 5.5]} />

            {/* Decorative Patrol Drone */}
            <PatrolDrone reducedMotion={reducedMotion} />

            {/* 7 Interactive Hunter Zones */}
            {zones.map((zone) => (
              <ZoneStructure
                key={zone.id}
                zone={zone}
                selected={selectedZoneId === zone.id}
                hovered={hoveredId === zone.id}
                heatMode={heatMode}
                onSelect={(id) => onSelectZone?.(id)}
                onHover={setHoveredId}
                reducedMotion={reducedMotion}
              />
            ))}
          </Suspense>
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
};

export default HunterHeadquarters;
