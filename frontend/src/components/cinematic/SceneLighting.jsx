import React from 'react';

/**
 * Environmental lighting for the 3D Hunter Headquarters.
 * Transitions smoothly from crisp daylight (shiftHour ~ 10-15) to
 * warm sodium-lit night (shiftHour ~ 20-23) like Quayline's shift clock.
 */
const SceneLighting = ({ shiftHour = 20.7, focusMode = false }) => {
  // Compute daylight factor: 1 at noon (12), 0 at night (<=6 or >=20)
  const dayFactor = Math.max(0, Math.min(1, Math.sin(((shiftHour - 6) / 14) * Math.PI)));
  const focusDim = focusMode ? 0.55 : 1;

  const ambientIntensity = (0.38 + dayFactor * 0.65) * focusDim;
  const dirIntensity = (0.65 + dayFactor * 1.35) * focusDim;
  const sodiumIntensity = (1.6 - dayFactor * 1.1) * focusDim;

  const skyColor = dayFactor > 0.4 ? '#93c5fd' : '#1e293b';
  const dirColor = dayFactor > 0.45 ? '#fff7ed' : '#f59e0b';

  return (
    <>
      <color attach="background" args={[dayFactor > 0.5 ? '#18202c' : '#090c12']} />
      <fog attach="fog" args={[dayFactor > 0.5 ? '#18202c' : '#090c12', 18, 42]} />

      <ambientLight intensity={ambientIntensity} color={dayFactor > 0.4 ? '#e2e8f0' : '#94a3b8'} />
      <hemisphereLight args={[skyColor, '#0f172a', 0.45 * focusDim]} />

      <directionalLight
        position={[12, 16, 10]}
        intensity={dirIntensity}
        color={dirColor}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-camera-left={-14}
        shadow-camera-right={14}
        shadow-camera-top={14}
        shadow-camera-bottom={-14}
      />

      {/* Sodium-lit yard mast lights */}
      <pointLight position={[-7, 5.5, -5]} intensity={sodiumIntensity} distance={16} color="#f59e0b" />
      <pointLight position={[7, 5.5, 5]} intensity={sodiumIntensity} distance={16} color="#fb923c" />
      <pointLight position={[0, 6, 0]} intensity={0.85 * focusDim} distance={14} color="#38bdf8" />
    </>
  );
};

export default SceneLighting;
