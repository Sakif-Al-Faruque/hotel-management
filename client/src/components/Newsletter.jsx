import { useState } from 'react';
import { api } from '../api.js';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.subscribe({ email, consent });
      setMessage('Thank you. You are on the list.');
      setEmail('');
      setConsent(false);
    } catch (err) {
      setMessage(err.message);
    }
    setBusy(false);
  }

  return (
    <section className="newsletter container">
      <div>
        <p className="eyebrow">Keep in touch</p>
        <h2>News, quiet weeks and special offers by email</h2>
      </div>
      <form onSubmit={submit}>
        <div className="email-row">
          <input type="email" required maxLength={190} placeholder="Your email address" aria-label="Email address"
            autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button disabled={busy}>Subscribe</button>
        </div>
        <label className="consent">
          <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} />
          I agree to receive news by email
        </label>
        <p role="status">{message}</p>
      </form>
    </section>
  );
}
