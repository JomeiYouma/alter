import { useEffect, useRef } from 'react';
import { initScene } from './engine/index.js';

export default function MotorcycleScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    const cleanup = initScene(mountRef.current);
    return cleanup;
  }, []);

  return (
    <div
      ref={mountRef}
      style={{
        width: '100vw',
        height: '100vh',
        position: 'fixed',
        top: 0,
        left: 0,
        zIndex: 0,
      }}
    />
  );
}