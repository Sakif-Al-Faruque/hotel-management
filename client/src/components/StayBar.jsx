import { addDays, today } from '../dates.js';
import Icon from './Icon.jsx';

// Dates and guests for the stay. The rooms below use them to filter and to work out the price.
export default function StayBar({ stay, onChange, maxGuests }) {
  function setCheckIn(checkIn) {
    if (!checkIn) return;
    onChange({ ...stay, checkIn, checkOut: stay.checkOut > checkIn ? stay.checkOut : addDays(checkIn, 1) });
  }

  function submit(e) {
    e.preventDefault();
    document.getElementById('rooms').scrollIntoView();
  }

  return (
    <form className="stay-bar" onSubmit={submit}>
      <label>
        <Icon name="calendar" size={28} />
        <span>Check in
          <input type="date" required min={today()} value={stay.checkIn} onChange={(e) => setCheckIn(e.target.value)} />
        </span>
      </label>
      <label>
        <Icon name="calendar" size={28} />
        <span>Check out
          <input type="date" required min={addDays(stay.checkIn, 1)} value={stay.checkOut}
            onChange={(e) => e.target.value && onChange({ ...stay, checkOut: e.target.value })} />
        </span>
      </label>
      <label>
        <Icon name="guests" size={28} />
        <span>Guests
          <select value={stay.guests} onChange={(e) => onChange({ ...stay, guests: Number(e.target.value) })}>
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}
          </select>
        </span>
      </label>
      <button className="button">Find a room</button>
    </form>
  );
}
