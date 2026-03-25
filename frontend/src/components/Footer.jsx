import './css/Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        
        <div className="footer-brand">
          <h3 className="footer-logo"><span>ALTER</span>EXPO</h3>
          <p className="footer-desc">Galerie d'exposition dédiée à la technologie dans Akira.</p>
        </div>

        <div className="footer-col">
          <h4>LIENS RAPIDES</h4>
          <a href="/">L'exposition</a>
          <a href="/informations">Informations</a>
          <a href="/lexique">Lexique</a>
          <a href="/legal">Mentions Légales</a>
          <a href="/plan-du-site">Plan du site</a>
        </div>

        <div className="footer-col">
          <h4>CONTACTS</h4>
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
        <p className="footer-copy">© 2026 ALTER EXPO. Tous droits réservés.</p>
      </div>

    </footer>
  );
}