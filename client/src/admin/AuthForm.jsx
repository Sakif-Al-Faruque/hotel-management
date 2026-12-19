import { useState } from 'react';
import { api } from '../api.js';

// Login, or registration of the admin while there is none
export default function AuthForm({ adminExists, notice, onLogin, onRetry }) {
  const [form, setForm] = useState({ login: '', username: '', email: '', password: '' });
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      onLogin(await (adminExists ? api.login(form) : api.register(form)));
    } catch (err) {
      setBusy(false);
      setError(err.message);
      if (!adminExists && err.status === 403) onRetry(); // someone registered in the meantime
    }
  }

  return (
    <form className="auth-card fields" onSubmit={submit}>
      <h1>{adminExists ? 'Admin login' : 'Register the admin'}</h1>
      <p>{notice || (adminExists ? 'Log in to edit the website.' : 'There can be only one admin. After this, registration is closed.')}</p>
      {adminExists ? (
        <label>Username or email<input required maxLength={190} autoComplete="username" autoCapitalize="none" value={form.login} onChange={set('login')} /></label>
      ) : (
        <>
          <label>Username<input required minLength={3} maxLength={30} pattern="[A-Za-z0-9._\-]+" title="Letters, numbers, dots, dashes or underscores"
            autoComplete="username" autoCapitalize="none" value={form.username} onChange={set('username')} /></label>
          <label>Email<input required type="email" maxLength={190} autoComplete="email" value={form.email} onChange={set('email')} /></label>
        </>
      )}
      <label>Password{!adminExists && ' (at least 8 characters)'}
        <input required type={visible ? 'text' : 'password'} minLength={adminExists ? undefined : 8} maxLength={128}
          autoComplete={adminExists ? 'current-password' : 'new-password'} value={form.password} onChange={set('password')} />
      </label>
      <label className="check"><input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />Show password</label>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button" disabled={busy}>{busy ? 'One moment…' : adminExists ? 'Log in' : 'Register'}</button>
    </form>
  );
}
