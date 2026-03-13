import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';

function MotorcyclePlaceholder(props) {
  // Ceci est un placeholder basique pour simuler la moto d'Akira.
  // Vous devrez remplacer ceci par un vrai modèle GLTF
  const groupRef = useRef();

  useFrame((state, delta) => {
    // Animation subtile pour simuler le mouvement
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  return (
    <group ref={groupRef} {...props}>
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[2, 1, 4]} />
        <meshStandardMaterial color="#e63946" />
      </mesh>
      {/* Roues */}
      <mesh position={[0, 0, 1.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8, 32]} />
        <meshStandardMaterial color="#111" />
      </mesh>
      <mesh position={[0, 0, -1.5]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.5, 0.5, 0.8, 32]} />
        <meshStandardMaterial color="#111" />
      </mesh>
    </group>
  );
}

function GridFloor() {
  return (
    <mesh position={[0, -0.5, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[100, 100]} />
      <meshStandardMaterial color="#222" wireframe />
    </mesh>
  );
}

export default function MotorcycleScene() {
  return (
    <div style={{ width: '100%', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: -1 }}>
      <Canvas>
        <PerspectiveCamera makeDefault position={[5, 2, 5]} />
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2 - 0.1} />
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1.5} color="#e63946" />
        <Environment preset="city" />
        <MotorcyclePlaceholder />
        <GridFloor />
      </Canvas>
    </div>
  );
}
