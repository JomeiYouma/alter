import { useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useTranslation } from 'react-i18next';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { generateSitemapTree, DEFAULT_SITEMAP_EXCLUDED_TYPES } from '../config/routes';
import './css/Sitemap.css';

export default function Sitemap() {
  const { t } = useTranslation();

  useEffect(() => {
    document.title = t('sitemap.title_doc');
  }, [t]);

  // The sitemap is recalculated on every page load from current route metadata.
  const sitemapTree = useMemo(
    () => generateSitemapTree(DEFAULT_SITEMAP_EXCLUDED_TYPES),
    []
  );

  const sections = Object.entries(sitemapTree);

  return (
    <>
      <Helmet>
        <title>{t('sitemap.title_doc')}</title>
      </Helmet>
      <div className="dark-page">
        <Navbar />
      </div>

      <section className="sitemap-hero">
        <h1 className="sitemap-title">{t('sitemap.title')}</h1>
        <p className="sitemap-intro">
          {t('sitemap.intro')}
        </p>
      </section>

      <main className="sitemap-main">
        <div className="sitemap-glow sitemap-glow-left"></div>
        <div className="sitemap-glow sitemap-glow-right"></div>

        <div className="sitemap-meta">
          <p>
            {t('sitemap.excluded_types')} <strong>{DEFAULT_SITEMAP_EXCLUDED_TYPES.join(', ') || 'aucun'}</strong>
          </p>
        </div>

        <div className="sitemap-grid">
          {sections.map(([sectionName, routes]) => (
            <section key={sectionName} className="sitemap-card">
              <h2>{t(`sitemap.section.${sectionName}`, sectionName)}</h2>
              <ul>
                {routes.map((route) => (
                  <li key={route.path}>
                    <Link to={route.path}>{route.label}</Link>
                    <span>{route.path}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </main>

      <Footer />
    </>
  );
}
