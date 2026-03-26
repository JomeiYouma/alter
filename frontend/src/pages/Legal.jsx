import React, { useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { useTranslation } from 'react-i18next';
import { gsap } from 'gsap';

export default function Legal() {
  const { t } = useTranslation();
  const boxRef = useRef(null);

  useEffect(() => {
    document.title = t('legal.title_doc');
  }, [t]);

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
      <Helmet>
        <title>{t('legal.title_doc')}</title>
      </Helmet>
      <h1>{t('legal.title')}</h1>
      <p style={{ marginTop: '20px', lineHeight: '1.6' }}>
        <strong>{t('legal.editor')}</strong> {t('legal.editor_val')}<br />
        <strong>{t('legal.hosting')}</strong> {t('legal.hosting_val')}<br />
        <strong>{t('legal.property')}</strong> {t('legal.property_val')}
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
        {t('legal.animated_element')}
      </p>
    </div>
  );
}
