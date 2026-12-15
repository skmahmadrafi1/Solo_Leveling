import React, { useEffect, useRef } from 'react';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const DEFAULT_POS = new THREE.Vector3(11.5, 8.8, 12.2);
const DEFAULT_TARGET = new THREE.Vector3(0, 0.5, 0);

/**
 * Quayline-style smooth camera rig with OrbitControls and zone focus transitions.
 */
const SceneCamera = ({ focusPosition = null, reducedMotion = false }) => {
  const controlsRef = useRef(null);
  const { camera } = useThree();
  const targetPosRef = useRef(DEFAULT_POS.clone());
  const targetLookRef = useRef(DEFAULT_TARGET.clone());
  const animatingRef = useRef(false);

  useEffect(() => {
    if (focusPosition) {
      const [zx, zy, zz] = focusPosition;
      targetLookRef.current.set(zx, zy + 0.5, zz);
      targetPosRef.current.set(zx + 5.2, zy + 4.4, zz + 5.8);
      animatingRef.current = true;
    } else {
      targetLookRef.current.copy(DEFAULT_TARGET);
      targetPosRef.current.copy(DEFAULT_POS);
      animatingRef.current = true;
    }
  }, [focusPosition]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (animatingRef.current) {
      const alpha = reducedMotion ? 1 : Math.min(1, delta * 4.2);
      camera.position.lerp(targetPosRef.current, alpha);
      controls.target.lerp(targetLookRef.current, alpha);
      if (
        camera.position.distanceTo(targetPosRef.current) < 0.06 &&
        controls.target.distanceTo(targetLookRef.current) < 0.06
      ) {
        animatingRef.current = false;
      }
    }
    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.07}
      minDistance={5}
      maxDistance={22}
      maxPolarAngle={Math.PI / 2.18}
      minPolarAngle={0.28}
      onStart={() => {
        // Yield control immediately when the user drags/zooms
        animatingRef.current = false;
      }}
    />
  );
};

export default SceneCamera;
