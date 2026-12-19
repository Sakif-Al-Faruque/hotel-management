import { useEffect, useState } from 'react';
import logo from '../assets/logo-small.png';
import { HOTEL_NAME } from '../content.js';

const links = [['/#rooms', 'Rooms'], ['/#services', 'Services'], ['/#experiences', 'Experiences']];

// `solid` keeps the bar white, for pages without a photo at the top
export default function Header({ solid = false, bookmarkCount, onOpenBookmarks }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const close = () => setOpen(false);

  // See-through on top of the photo, white once the page moves or the phone menu opens
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  return (
    <header className={solid || scrolled || open ? 'header solid' : 'header'} onKeyDown={(e) => e.key === 'Escape' && close()}>
      <div className="container header-row">
        <a className="logo" href="/#top" onClick={close}><img src={logo} alt={HOTEL_NAME} width="962" height="623" /></a>
        <button className="menu-button" aria-expanded={open} aria-controls="menu" aria-label="Menu" onClick={() => setOpen(!open)}>
          <span /><span /><span />
        </button>
        <nav id="menu" className={open ? 'open' : ''} aria-label="Main">
          {links.map(([href, label]) => <a key={href} href={href} onClick={close}>{label}</a>)}
          {onOpenBookmarks && (
            <button className="button small" onClick={() => { close(); onOpenBookmarks(); }}>
              BOOKMARKS{bookmarkCount > 0 && ` (${bookmarkCount})`}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
