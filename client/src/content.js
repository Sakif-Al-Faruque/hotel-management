// The parts of the website that are not edited on the admin page
const photo = (id, w, h) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}${h ? `&h=${h}` : ''}&q=75`;

export const HOTEL_NAME = 'The Crown Castle Hotel';

export const CURRENCY_SYMBOL = 'Tk\u00a0'; // the fonts have no ৳ sign
export const money = (n) => `${CURRENCY_SYMBOL}${Number(n).toLocaleString('en-US')}`;
export const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

export const images = {
  hero: photo('1510798831971-661eb04b3739', 2000),
  wide: photo('1470770841072-f978cf4d019e', 1800, 1000),
  quote: photo('1506905925346-21bda4d32df4', 2000),
};
