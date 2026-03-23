import './css/Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-col">
          <h4>Exposition</h4>
          <a href="/">Informations</a>
          <a href="/">Mention Légales</a>
          <a href="/">L'agence</a>
        </div>

        <div className="footer-col">
          <h4>Contacts</h4>
          <p>?? Rue de ???, 75000, Paris</p>
          <a href="mailto:contact.alter.exposition@gmail.com">contact.alter.exposition@gmail.com</a>
          <a href="tel:0123456789">01 23 45 67 89</a>
          <p className="footer-copy">2026© Tous droits réservés</p>
        </div>

        <div className="footer-socials">
          <a href="#"><i className="bi bi-instagram"></i></a>
          <a href="#"><i className="bi bi-facebook"></i></a>
          <a href="#"><i className="bi bi-linkedin"></i></a>
        </div>
      </div>
    </footer>
  );
}
