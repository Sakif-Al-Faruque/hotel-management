import { SERVICE_ICONS } from '../components/Icon.jsx';
import { money, plural } from '../content.js';

const photo = { name: 'image_url', label: 'Photo', type: 'photo' };

// What the admin can edit. The server checks the same limits in server/src/validate.js.
export const COLLECTIONS = {
  rooms: {
    tab: 'Rooms', one: 'room', intro: 'A room type with 0 available is hidden from the website.',
    title: (r) => r.name,
    detail: (r) => `${money(r.price)} / night · ${r.size_m2} m² · ${plural(r.max_guests, 'guest')} · ${plural(r.beds, 'bed')}`,
    badge: (r) => (r.available > 0 ? `${r.available} available` : 'Hidden: none available'),
    off: (r) => r.available === 0,
    empty: { name: '', description: '', price: '', size_m2: '', max_guests: 2, beds: 1, available: 1, image_url: '' },
    fields: [
      { name: 'name', label: 'Name', max: 120 },
      { name: 'description', label: 'Description', type: 'textarea', max: 500, rows: 3 },
      { name: 'available', label: 'Rooms available', type: 'number', min: 0, max: 1000, half: true },
      { name: 'price', label: 'Price per night (Tk)', type: 'number', min: 0, max: 99999999, step: '0.01', half: true },
      { name: 'max_guests', label: 'Guests', type: 'number', min: 1, max: 50, half: true },
      { name: 'beds', label: 'Beds', type: 'number', min: 1, max: 50, half: true },
      { name: 'size_m2', label: 'Size (m²)', type: 'number', min: 1, max: 10000, half: true },
      photo,
    ],
  },
  services: {
    tab: 'Services', one: 'service', intro: 'Shown in the green band on the front page.',
    title: (s) => s.title, detail: (s) => s.text,
    empty: { icon: 'bell', title: '', text: '' },
    fields: [
      { name: 'title', label: 'Title', max: 80 },
      { name: 'text', label: 'Text', type: 'textarea', max: 300, rows: 3 },
      { name: 'icon', label: 'Icon', type: 'select', options: SERVICE_ICONS },
    ],
  },
  posts: {
    tab: 'Blog', one: 'story', intro: 'The newest three are under “Days to remember” on the front page. All of them are on the blog page.',
    title: (p) => p.title, detail: (p) => p.summary, link: (p) => `/blog/${p.id}`,
    empty: { tag: '', title: '', summary: '', body: '', image_url: '' },
    fields: [
      { name: 'title', label: 'Title', max: 120 },
      { name: 'tag', label: 'Label above the title (optional)', max: 40, optional: true },
      { name: 'summary', label: 'Summary, shown on the card', type: 'textarea', max: 300, rows: 2 },
      { name: 'body', label: 'Story', type: 'textarea', max: 20000, rows: 10 },
      photo,
    ],
  },
  gallery: {
    tab: 'Photos', one: 'photo', intro: 'The photo catalogue under “Keep in touch” on the front page, newest first.',
    title: (g) => g.alt, detail: () => '',
    empty: { alt: '', image_url: '' },
    fields: [photo, { name: 'alt', label: 'What the photo shows', max: 150 }],
  },
};
