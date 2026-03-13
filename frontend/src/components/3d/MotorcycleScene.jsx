import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';

export default function MotorcycleScene() {
  const mountRef = useRef(null);

  useEffect(() => {
    // 1. Scene, Camera, Renderer
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#000000'); // Ou transparent si nécessaire
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(5, 2, 5);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    
    // Ajout du canvas au DOM
    if (mountRef.current) {
      mountRef.current.appendChild(renderer.domElement);
    }

    // 2. Lumières
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xe63946, 1.5);
    directionalLight.position.set(10, 10, 5);
    scene.add(directionalLight);

    // 3. Objets (Moto et Sol)
    const motorcycleGroup = new THREE.Group();
    
    // Corps
    const bodyGeometry = new THREE.BoxGeometry(2, 1, 4);
    const bodyMaterial = new THREE.MeshStandardMaterial({ color: 0xe63946 });
    const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    body.position.set(0, 0.5, 0);
    motorcycleGroup.add(body);

    // Roues
    const wheelGeometry = new THREE.CylinderGeometry(0.5, 0.5, 0.8, 32);
    const wheelMaterial = new THREE.MeshStandardMaterial({ color: 0x111111 });
    
    const frontWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    frontWheel.position.set(0, 0, 1.5);
    frontWheel.rotation.z = Math.PI / 2;
    frontWheel.rotation.y = Math.PI / 2;

    const backWheel = new THREE.Mesh(wheelGeometry, wheelMaterial);
    backWheel.position.set(0, 0, -1.5);
    backWheel.rotation.z = Math.PI / 2;
    backWheel.rotation.y = Math.PI / 2;

    motorcycleGroup.add(frontWheel);
    motorcycleGroup.add(backWheel);

    scene.add(motorcycleGroup);

    // Sol en grille
    const floorGeometry = new THREE.PlaneGeometry(100, 100);
    const floorMaterial = new THREE.MeshStandardMaterial({ color: 0x222222, wireframe: true });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.5;
    scene.add(floor);

    // 4. Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      
      const elapsedTime = clock.getElapsedTime();
      
      // Animation subtile pour simuler le mouvement
      motorcycleGroup.position.y = Math.sin(elapsedTime * 2) * 0.1;

      renderer.render(scene, camera);
    };
    
    animate();

    // 5. Redimensionnement de la fenêtre
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup à la destruction du composant
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
      
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      
      // Nettoyage de la mémoire Three.js
      bodyGeometry.dispose();
      bodyMaterial.dispose();
      wheelGeometry.dispose();
      wheelMaterial.dispose();
      floorGeometry.dispose();
      floorMaterial.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div 
      ref={mountRef} 
      style={{ width: '100%', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: -1 }} 
    />
  );
}
