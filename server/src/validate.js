export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const text = (value) => (typeof value === 'string' ? value.trim() : '');

function textField(value, label, max, required = true) {
  const s = text(value);
  if (required && !s) throw new HttpError(400, `${label} is required`);
  if (s.length > max) throw new HttpError(400, `${label} can be at most ${max} characters`);
  return s;
}

function numberField(value, label, min, max, whole = true) {
  const n = value === '' || value == null ? NaN : Number(value);
  if (!(n >= min && n <= max) || (whole && !Number.isInteger(n))) {
    throw new HttpError(400, `${label} must be a ${whole ? 'whole ' : ''}number from ${min} to ${max}`);
  }
  return n;
}

export function parseId(value) {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) throw new HttpError(400, 'Invalid id');
  return id;
}

function parseEmail(value) {
  const email = text(value).toLowerCase();
  if (email.length > 190 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new HttpError(400, 'Enter a valid email address');
  return email;
}

// An uploaded photo, or a photo elsewhere on the web
function parseImageUrl(value) {
  const url = textField(value, 'Photo', 500);
  if (!/^\/api\/photos\/[1-9]\d*$/.test(url) && !(url.startsWith('https://') && URL.canParse(url))) throw new HttpError(400, 'Photo is not valid');
  return url;
}

// ---- What the admin edits ----
// Each returns only the known fields, so nothing unexpected reaches the database

const parseRoom = (b) => ({
  name: textField(b.name, 'Name', 120),
  description: textField(b.description, 'Description', 500),
  price: numberField(b.price, 'Price', 0, 99999999, false),
  size_m2: numberField(b.size_m2, 'Size', 1, 10000),
  max_guests: numberField(b.max_guests, 'Guests', 1, 50),
  beds: numberField(b.beds, 'Beds', 1, 50),
  available: numberField(b.available, 'Rooms available', 0, 1000),
  image_url: parseImageUrl(b.image_url),
});

const parseService = (b) => {
  const icon = text(b.icon);
  if (!/^[a-z]{1,20}$/.test(icon)) throw new HttpError(400, 'Choose an icon');
  return { icon, title: textField(b.title, 'Title', 80), text: textField(b.text, 'Text', 300) };
};

const parsePost = (b) => ({
  tag: textField(b.tag, 'Label', 40, false),
  title: textField(b.title, 'Title', 120),
  summary: textField(b.summary, 'Summary', 300),
  body: textField(b.body, 'Story', 20000),
  image_url: parseImageUrl(b.image_url),
});

const parseGalleryPhoto = (b) => ({
  alt: textField(b.alt, 'Description', 150),
  image_url: parseImageUrl(b.image_url),
});

const contentParsers = { rooms: parseRoom, services: parseService, posts: parsePost, gallery: parseGalleryPhoto };

export function parseCollection(name) {
  if (!Object.hasOwn(contentParsers, name)) throw new HttpError(404, 'Not found');
  return name;
}

export const parseContent = (collection, body) => contentParsers[collection](body ?? {});

const parsePhone = (value) => {
  const phone = text(value);
  if (!/^\+?[0-9 ()-]{6,25}$/.test(phone) || phone.replace(/\D/g, '').length < 6) throw new HttpError(400, 'Enter a valid phone number');
  return phone;
};

// Empty fields are allowed: the website leaves them out
export function parseHotelInfo(body) {
  return {
    email: text(body?.email) && parseEmail(body.email),
    phone: text(body?.phone) && parsePhone(body.phone),
    address: textField(body?.address, 'Address', 300, false),
  };
}

// The file's first bytes decide what it is, so other files can't be passed off as photos
export function parsePhotoFile(data) {
  const start = Buffer.isBuffer(data) ? data.toString('latin1', 0, 12) : '';
  if (start.startsWith('\xff\xd8\xff')) return { type: 'image/jpeg', data };
  if (start.startsWith('\x89PNG\r\n\x1a\n')) return { type: 'image/png', data };
  if (start.startsWith('RIFF') && start.endsWith('WEBP')) return { type: 'image/webp', data };
  throw new HttpError(400, 'Photo must be a JPG, PNG or WebP image');
}

// ---- Accounts ----

export function parseUser(body) {
  const username = text(body?.username).toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
    throw new HttpError(400, 'Username must be 3-30 characters: letters, numbers, dots, dashes or underscores');
  }
  const email = parseEmail(body.email);
  const password = typeof body.password === 'string' ? body.password : '';
  if (password.length < 8 || password.length > 128) throw new HttpError(400, 'Password must be 8-128 characters');
  return { username, email, password };
}

export function parseLogin(body) {
  const login = text(body?.login).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!login || !password) throw new HttpError(400, 'Enter your username and password');
  if (login.length > 190 || password.length > 128) throw new HttpError(401, 'Wrong username or password');
  return { login, password };
}

// ---- Visitors ----

export function parseSubscriber(body) {
  const email = parseEmail(body?.email);
  if (body.consent !== true) throw new HttpError(400, 'Please agree to receive our news');
  return { email };
}
