import logo from '../assets/logo.png';
import { HOTEL_NAME } from '../content.js';

// `hotel` has the contact details from the admin page; empty ones are left out
export default function Footer({ hotel }) {
  const { email, phone, address } = hotel ?? {};
  return (
    <footer id="contact" className="footer">
      <div className="container footer-grid">
        <div>
          <img className="footer-logo" src={logo} alt={HOTEL_NAME} width="962" height="679" />
          <p>A hotel for long walks, slow breakfasts and early nights.</p>
        </div>
        <nav aria-label="Footer">
          <h3>Explore</h3>
          <a href="/#rooms">Rooms</a>
          <a href="/#services">Services</a>
          <a href="/#experiences">Experiences</a>
          <a href="/blog">Blog</a>
        </nav>
        {(email || phone || address) && (
          <address>
            <h3>Reach us</h3>
            {address && <span className="multiline">{address}</span>}
            {email && <a href={`mailto:${email}`}>{email}</a>}
            {phone && <a href={`tel:${phone.replace(/[^+\d]/g, '')}`}>{phone}</a>}
          </address>
        )}
      </div>
      <div className="footer-bottom">
        <p className="container">© {new Date().getFullYear()} {HOTEL_NAME} <a href="/admin">Admin</a></p>
      </div>
    </footer>
  );
}
