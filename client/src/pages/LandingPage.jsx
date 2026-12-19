import { useEffect, useState } from 'react';
import { useBookmarks } from '../bookmarks.js';
import BookmarksDialog from '../components/BookmarksDialog.jsx';
import Footer from '../components/Footer.jsx';
import Header from '../components/Header.jsx';
import Icon from '../components/Icon.jsx';
import Newsletter from '../components/Newsletter.jsx';
import PostCard from '../components/PostCard.jsx';
import Rooms from '../components/Rooms.jsx';
import StayBar from '../components/StayBar.jsx';
import { images } from '../content.js';
import { addDays, today } from '../dates.js';
import { useSite } from '../useSite.js';

export default function LandingPage() {
  const { site, error, load } = useSite();
  const [stay, setStay] = useState(() => ({ checkIn: today(), checkOut: addDays(today(), 1), guests: 2 }));
  const [bookmarks, toggleBookmark] = useBookmarks();
  const [showBookmarks, setShowBookmarks] = useState(false);

  const saved = site?.rooms.filter((r) => bookmarks.includes(r.id)) ?? []; // leaves out rooms that are not offered now
  const posts = site?.posts.slice(0, 3) ?? [];

  // A link such as /#services from another page: the section's place is only known once the content is there
  useEffect(() => {
    if (site && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
  }, [Boolean(site)]);

  return (
    <div id="top">
      <Header bookmarkCount={saved.length} onOpenBookmarks={() => setShowBookmarks(true)} />
      {showBookmarks && <BookmarksDialog rooms={saved} onRemove={toggleBookmark} onClose={() => setShowBookmarks(false)} />}
      <main>
        <section className="hero" style={{ backgroundImage: `url("${images.hero}")` }}>
          <h1>A royal stay awaits</h1>
          <p>Warm rooms, clear air and nowhere you need to be</p>
          <a className="button" href="#rooms">See the rooms</a>
        </section>
        <div className="container">
          <StayBar stay={stay} onChange={setStay} maxGuests={Math.max(2, ...(site?.rooms ?? []).map((r) => r.max_guests))} />
        </div>

        <img className="container wide-photo" src={images.wide} alt="Boathouse on a still lake below misty mountains" />

        <Rooms stay={stay} rooms={site?.rooms} error={error} onRetry={load} bookmarks={bookmarks} onToggleBookmark={toggleBookmark} />

        <section id="services" className={site?.services.length ? 'services' : ''} aria-label="Services">
          <ul className="container">
            {site?.services.map((s) => (
              <li key={s.id}>
                <Icon name={s.icon} size={44} />
                <div><h3>{s.title}</h3><p>{s.text}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section id="experiences" className="section container centered">
          <p className="eyebrow">Beyond the front door</p>
          <h2>Days to remember</h2>
          <div className={posts.length === 3 ? 'experiences feature' : 'experiences'}>
            {posts.map((p) => <PostCard key={p.id} post={p} />)}
          </div>
          <p className="lead">Ask us at the desk, or before you arrive, and we will arrange the rest.</p>
          <a className="button" href="/blog">Read all stories</a>
        </section>

        {/* The hotel's own words. Replace them with a real guest review once there is one. */}
        <section className="quote" style={{ backgroundImage: `url("${images.quote}")` }}>
          <p>Come for the view. Stay for the silence, the firelight and the second cup of coffee.</p>
        </section>

        <div className="pale">
          <Newsletter />
          <div className="container gallery">
            {site?.gallery.map((g) => <img key={g.id} src={g.image_url} alt={g.alt} loading="lazy" />)}
          </div>
        </div>
      </main>
      <Footer hotel={site?.hotel} />
    </div>
  );
}
