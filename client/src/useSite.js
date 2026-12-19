import { useEffect, useState } from 'react';
import { api } from './api.js';

// Loads what the public pages show: hotel, rooms, services, posts and gallery
export function useSite() {
  const [site, setSite] = useState(null);
  const [error, setError] = useState('');

  function load() {
    setError('');
    api.getSite().then(setSite).catch(() => setError('The page could not be loaded completely.'));
  }
  useEffect(load, []);

  return { site, error, load };
}
