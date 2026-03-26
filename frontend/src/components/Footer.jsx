import { useTranslation } from 'react-i18next';
import './css/Footer.css';

export default function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="footer">
      <div className="footer-content">
        
        <div className="footer-brand">
          <h3 className="footer-logo"><span>ALTER</span>EXPO</h3>
          <p className="footer-desc">{t('footer.desc', "Galerie d'exposition dédiée à la technologie dans Akira.")}</p>
        </div>

        <div className="footer-col">
          <h4>{t('footer.liens_rapides', "LIENS RAPIDES")}</h4>
          <a href="/">{t('footer.exposition', "L'exposition")}</a>
          <a href="/informations">{t('footer.informations', "Informations")}</a>
          <a href="/lexique">{t('footer.lexique', "Lexique")}</a>
          <a href="/legal">{t('footer.mentions_legales', "Mentions Légales")}</a>
          <a href="/plan-du-site">{t('footer.plan_du_site', "Plan du site")}</a>
        </div>

        <div className="footer-col">
          <h4>{t('footer.contacts', "CONTACTS")}</h4>
          <p>123 Rue des Arts, 75001, Paris</p>
          <a href="mailto:contact.alter.exposition@gmail.com">contact.alter.exposition@gmail.com</a>
          <a href="tel:+33123456789">+33 1 23 45 67 89</a>
        </div>

      </div>

      <div className="footer-bottom">
        <div className="footer-socials">
          <a href="#"><i className="bi bi-instagram"></i></a>
          <a href="#"><i className="bi bi-facebook"></i></a>
          <a href="#"><i className="bi bi-linkedin"></i></a>
        </div>
        <p className="footer-copy">{t('footer.copy', "© 2026 ALTER EXPO. Tous droits réservés.")}</p>
      </div>

    </footer>
  );
}