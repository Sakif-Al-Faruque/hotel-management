import { useEffect, useState } from 'react';
import AuthForm from '../admin/AuthForm.jsx';
import CollectionPanel from '../admin/CollectionPanel.jsx';
import { COLLECTIONS } from '../admin/collections.js';
import HotelPanel from '../admin/HotelPanel.jsx';
import { api } from '../api.js';
import logo from '../assets/logo-small.png';
import { HOTEL_NAME } from '../content.js';
import '../admin/admin.css';

const TABS = [...Object.entries(COLLECTIONS).map(([key, c]) => [key, c.tab]), ['hotel', 'Hotel info']];
const tabFromAddress = () => TABS.find(([key]) => key === window.location.hash.slice(1))?.[0] ?? TABS[0][0];

export default function AdminPage() {
  const [auth, setAuth] = useState(null); // { user, adminExists }
  const [site, setSite] = useState(null);
  const [tab, setTab] = useState(tabFromAddress);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const checkLogin = () => {
    setError('');
    api.authStatus().then(setAuth).catch((err) => setError(err.message));
  };
  useEffect(checkLogin, []);

  useEffect(() => {
    document.title = `Admin · ${HOTEL_NAME}`;
    const follow = () => setTab(tabFromAddress());
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  // Goes back to the login form when the login has ended. Returns whether it did.
  function handleError(err) {
    if (err.status !== 401) return false;
    setSite(null);
    setAuth({ user: null, adminExists: true });
    setNotice('Your login has ended. Please log in again.');
    return true;
  }

  function load() {
    return api.getAdminSite().then(setSite).catch((err) => { if (!handleError(err)) setError(err.message); });
  }
  const loggedIn = Boolean(auth?.user);
  useEffect(() => { if (loggedIn) load(); }, [loggedIn]);

  // "Saved" disappears after a moment
  useEffect(() => {
    if (!notice || !loggedIn) return undefined;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice, loggedIn]);

  function changed(message) {
    setNotice(message);
    load();
  }

  async function logout() {
    try {
      await api.logout();
      setSite(null);
      setNotice('You are logged out.');
      setAuth({ user: null, adminExists: true });
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="admin">
      <header className="admin-header">
        <a href="/"><img src={logo} alt={HOTEL_NAME} width="962" height="623" /></a>
        <div>
          <a className="plain-button" href="/">View website</a>
          {loggedIn && <button className="plain-button" onClick={logout}>Log out</button>}
        </div>
      </header>

      {error && <p className="form-error admin-error" role="alert">{error} <button className="text-link" onClick={() => { checkLogin(); if (loggedIn) load(); }}>Try again</button></p>}
      {auth && !loggedIn && (
        <AuthForm key={String(auth.adminExists)} adminExists={auth.adminExists} notice={notice} onRetry={checkLogin}
          onLogin={(user) => { setNotice(''); setAuth({ user, adminExists: true }); }} />
      )}

      {loggedIn && (
        <>
          <nav className="admin-tabs" aria-label="Admin">
            {TABS.map(([key, label]) => <a key={key} href={`#${key}`} aria-current={tab === key ? 'page' : undefined}>{label}</a>)}
          </nav>
          <main className="admin-main">
            <p className="notice" role="status">{notice}</p>
            {site && (tab === 'hotel'
              ? <HotelPanel hotel={site.hotel} onChanged={changed} onError={handleError} />
              : <CollectionPanel key={tab} collection={tab} config={COLLECTIONS[tab]} entries={site[tab]} onChanged={changed} onError={handleError} />)}
          </main>
        </>
      )}
    </div>
  );
}
