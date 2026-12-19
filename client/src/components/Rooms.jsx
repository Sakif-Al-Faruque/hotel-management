import { useRef } from 'react';
import { money, plural } from '../content.js';
import { nightsBetween } from '../dates.js';
import Icon from './Icon.jsx';

export default function Rooms({ stay, rooms, error, onRetry, bookmarks, onToggleBookmark }) {
  const track = useRef(null);

  const nights = nightsBetween(stay.checkIn, stay.checkOut);
  const validStay = nights > 0; // a typed date can be before the check-in
  const fitting = rooms?.filter((r) => r.max_guests >= stay.guests) ?? [];

  let status = 'Loading rooms…';
  if (error) status = error;
  else if (!validStay) status = 'Check-out must be after check-in.';
  else if (rooms) status = `${plural(fitting.length, 'room type')} for ${plural(stay.guests, 'guest')}, ${plural(nights, 'night')}`;

  function slide(direction) {
    const card = track.current.firstElementChild;
    if (card) track.current.scrollBy({ left: direction * (card.offsetWidth + 20) });
  }

  return (
    <section id="rooms" className="section container">
      <p className="eyebrow">Stay with us</p>
      <h2>Choose your room</h2>
      <div className="rooms-intro">
        <p>Mountain air and a proper bed in every one. Set your dates and guests above to see what each stay costs.</p>
        {fitting.length > 0 && (
          <div className="arrows">
            <button aria-label="Previous rooms" onClick={() => slide(-1)}><Icon name="left" /></button>
            <button aria-label="Next rooms" onClick={() => slide(1)}><Icon name="right" /></button>
          </div>
        )}
      </div>

      <p className="rooms-status" role="status">
        {status}
        {error && <button className="text-link" onClick={onRetry}>Try again</button>}
      </p>

      <ul className="room-track" ref={track} tabIndex={0} aria-label="Rooms">
        {fitting.map((room) => (
          <li key={room.id} className="room">
            <div className="photo">
              <img src={room.image_url} alt="" loading="lazy" />
              <span className="price-tag">{money(room.price)} / night</span>
              <button className="icon-button save" aria-label={`Bookmark ${room.name}`} aria-pressed={bookmarks.includes(room.id)}
                onClick={() => onToggleBookmark(room.id)}>
                <Icon name="bookmark" filled={bookmarks.includes(room.id)} />
              </button>
            </div>
            <h3>{room.name}</h3>
            <ul className="facts">
              <li><Icon name="size" />{room.size_m2} m²</li>
              <li><Icon name="guests" />{plural(room.max_guests, 'guest')}</li>
              <li><Icon name="bed" />{plural(room.beds, 'bed')}</li>
            </ul>
            <p>{room.description}</p>
            {validStay && <p className="total">{money(room.price * nights)} for {plural(nights, 'night')}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
