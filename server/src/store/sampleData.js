// Content added once to a new database, so the site has something to show. The admin can change all of it.
const photo = (id, w = 900, h = 680) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&h=${h}&q=75`;

const rooms = [
  { name: 'Forest Room', price: 9500, size_m2: 26, max_guests: 2, beds: 1, image_url: photo('1631049307264-da0ec9d70304'),
    description: 'A quiet double with crisp linen, a bedside lamp for late reading and a wide window for the morning light.' },
  { name: 'Timber Double', price: 12000, size_m2: 32, max_guests: 2, beds: 1, image_url: photo('1611892440504-42a792e24d32'),
    description: 'Warm wood, low light and a garden door you will want to leave open in the morning.' },
  { name: 'Valley Room', price: 14500, size_m2: 36, max_guests: 3, beds: 2, image_url: photo('1582719478250-c89cae4dc85b'),
    description: 'Sun across the floorboards from breakfast on, with folding doors along one whole side.' },
  { name: 'Hearth Suite', price: 18500, size_m2: 48, max_guests: 4, beds: 2, image_url: photo('1590490360182-c33d57733427'),
    description: 'A bedroom and sitting area in one, with a deep sofa for the evening after a long walk.' },
  { name: 'Alpine Suite', price: 22000, size_m2: 55, max_guests: 4, beds: 2, image_url: photo('1505693416388-ac5ce068fe85'),
    description: 'Our softest bed, a long bench at its foot and plenty of space to unpack for the week.' },
  { name: 'Summit Loft', price: 32000, size_m2: 90, max_guests: 6, beds: 3, image_url: photo('1578683010236-d716f9a3f461'),
    description: 'An open loft for families and friends, with a lounge, big windows and a glass-walled bathroom.' },
];

const services = [
  { icon: 'car', title: 'Pick-up service', text: 'Tell us when you arrive and a driver will be waiting for you.' },
  { icon: 'bell', title: 'Daily housekeeping', text: 'Fresh towels and a tidy room, at an hour that suits you.' },
  { icon: 'wifi', title: 'Wifi throughout', text: 'A steady connection in every room, the lounge and the terrace.' },
  { icon: 'shirt', title: 'Laundry', text: 'Leave muddy layers with us tonight and wear them again tomorrow.' },
  { icon: 'cup', title: 'Breakfast in bed', text: 'Warm bread, eggs and coffee, brought to your door on a tray.' },
  { icon: 'parking', title: 'Private parking', text: 'A space next to the hotel, included with every stay.' },
];

const posts = [
  { tag: 'Under canvas', title: 'A night in the forest', image_url: photo('1504280390367-361c6d9f38f4', 1200, 900),
    summary: 'We pitch the tent and pack the supper. You bring the stories.',
    body: 'This is a sample story. Replace it on the admin page.\n\nThe tent stands in a clearing a short walk from the hotel. Supper comes in a basket, and the only light after dark is your lantern.' },
  { tag: 'On the water', title: 'A morning on the lake', image_url: photo('1476514525535-07fb3b4ae5f1', 1200, 1500),
    summary: 'Take the wooden boat out early, while the water is still flat.',
    body: 'This is a sample story. Replace it on the admin page.\n\nThe lake is at its best before breakfast. Row out to the middle, put the oars down and listen for a while.' },
  { tag: 'On foot', title: 'Ridge walks', image_url: photo('1551632811-561732d1e306', 1200, 900),
    summary: 'Marked trails start behind the hotel, from an easy hour to a full day.',
    body: 'This is a sample story. Replace it on the admin page.\n\nPick a trail at the desk and take a packed lunch with you. The path climbs through the trees first, and then the view opens up.' },
];

const gallery = [
  { image_url: photo('1587061949409-02df41d5e562', 900, 900), alt: 'Timber house between tall pines' },
  { image_url: photo('1586375300773-8384e3e4916f', 900, 900), alt: 'Garden path with a wooden railing' },
  { image_url: photo('1501785888041-af3ef285b470', 900, 900), alt: 'Rowing boat on a turquoise mountain lake' },
  { image_url: photo('1449158743715-0a90ebb6d2d8', 900, 900), alt: 'Log cabin in a forest clearing' },
];

export const sampleContent = { rooms, services, posts, gallery };
