import { useState } from 'react';
import { api } from '../api.js';

export default function HotelPanel({ hotel, onChanged, onError }) {
  const [form, setForm] = useState({ email: hotel.email, phone: hotel.phone, address: hotel.address });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.saveHotelInfo(form);
      onChanged('Saved');
    } catch (err) {
      if (!onError(err)) setError(err.message);
    }
    setBusy(false);
  }

  return (
    <section aria-labelledby="panel-title">
      <div className="panel-head"><div><h1 id="panel-title">Hotel info</h1><p>Shown at the bottom of every page. Empty fields are left out.</p></div></div>
      <form className="fields hotel-form" onSubmit={submit}>
        <label>Email<input type="email" maxLength={190} value={form.email} onChange={set('email')} /></label>
        <label>Phone number<input type="tel" maxLength={25} value={form.phone} onChange={set('phone')} /></label>
        <label>Address<textarea rows={3} maxLength={300} value={form.address} onChange={set('address')} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button small" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
      </form>
    </section>
  );
}
