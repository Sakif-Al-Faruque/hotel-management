// Dates are plain YYYY-MM-DD text, so time zones can't shift them by a day
const pad = (n) => String(n).padStart(2, '0');

export function today() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export const addDays = (date, days) => new Date(Date.parse(date) + days * 86400000).toISOString().slice(0, 10);

export const nightsBetween = (from, to) => Math.round((Date.parse(to) - Date.parse(from)) / 86400000);
