import React, { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export default function Lexique() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('lexique.title_doc');
  }, [t]);

  const lexiqueItems = [
    {
      term: t('lexique.cyberpunk'),
      definition: t('lexique.cyberpunk_desc'),
    },
    {
      term: t('lexique.neoTokyo'),
      definition: t('lexique.neoTokyo_desc'),
    },
    {
      term: t('lexique.bosozoku'),
      definition: t('lexique.bosozoku_desc'),
    },
    {
      term: t('lexique.cartel'),
      definition: t('lexique.cartel_desc'),
    },
  ];

  return (
    <>
      <Helmet>
        <title>{t('lexique.title_doc')}</title>
      </Helmet>
      <Navbar />
      <main className="dark-page" style={{ padding: '120px 5% 60px', minHeight: '80vh' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto' }}>
          <h1 style={{ marginBottom: '20px', color: 'var(--color-red)' }}>{t('lexique.title')}</h1>
          <p style={{ marginBottom: '40px', color: 'var(--text-secondary)' }}>
            {t('lexique.intro')}
          </p>

          <dl>
            {lexiqueItems.map((item, idx) => (
              <React.Fragment key={idx}>
                <dt style={{ fontWeight: 'bold', color: 'var(--text-light)', fontSize: '1.2rem', marginBottom: '8px' }}>
                  {item.term}
                </dt>
                <dd style={{ color: 'var(--text-primary)', marginBottom: '24px', lineHeight: '1.6' }}>
                  {item.definition}
                </dd>
              </React.Fragment>
            ))}
          </dl>
        </div>
      </main>
      <Footer />
    </>
  );
}
