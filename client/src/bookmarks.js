import { useEffect, useState } from 'react';

const KEY = 'bookmarked-rooms';

function read() {
  try {
    const ids = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(ids) ? ids : [];
  } catch {
    return []; // nothing saved, or storage is blocked
  }
}

// Ids of the rooms this visitor saved. Kept in their own browser, so no account is needed.
export function useBookmarks() {
  const [ids, setIds] = useState(read);

  // Follow changes made in another tab
  useEffect(() => {
    const sync = (e) => e.key === KEY && setIds(read());
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function toggle(id) {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    setIds(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch { /* still works until the page is closed */ }
  }

  return [ids, toggle];
}
