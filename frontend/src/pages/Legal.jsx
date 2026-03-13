import React, { useRef, useEffect } from 'react';
import { gsap } from 'gsap';

export default function Legal() {
  const boxRef = useRef(null);

  useEffect(() => {
    // Animation GSAP basique sur un élément "3D" CSS
    gsap.to(boxRef.current, {
      rotationX: 360,
      rotationY: 360,
      duration: 3,
      repeat: -1,
      ease: "power1.inOut",
      yoyo: true
    });
  }, []);

  return (
    <div style={{ padding: '50px', maxWidth: '800px', margin: '0 auto' }}>
      <h1>Mentions Légales</h1>
      <p style={{ marginTop: '20px', lineHeight: '1.6' }}>
        <strong>Éditeur du site :</strong> Alter Exposition<br />
        <strong>Hébergement :</strong> Ce site est hébergé de manière sécurisée (Let's Encrypt).<br />
        <strong>Propriété intellectuelle :</strong> Tous les éléments liés à "Akira" sont la propriété de leurs créateurs respectifs. L'exposition étudiante est à but non lucratif.
      </p>

      <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'center' }}>
        <div style={{ perspective: '800px' }}>
          <div 
            ref={boxRef} 
            style={{ 
              width: '100px', 
              height: '100px', 
              backgroundColor: 'var(--accent-color)', 
              boxShadow: '0 0 20px rgba(230, 57, 70, 0.5)',
              transformStyle: 'preserve-3d'
            }}
          ></div>
        </div>
      </div>
      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.8rem', opacity: 0.7 }}>
        (Élément animé via GSAP)
      </p>
    </div>
  );
}
