import { Router } from 'express';
import { getStore } from '../store/index.js';
import { HttpError, parseId } from '../validate.js';

const router = Router();
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

// Everything the public pages show. Room types with no room available are left out.
router.get('/site', handle(async (req, res) => {
  const site = await getStore().getSite();
  res.json({ ...site, rooms: site.rooms.filter((r) => r.available > 0) });
}));

router.get('/photos/:id', handle(async (req, res) => {
  const photo = await getStore().getPhoto(parseId(req.params.id));
  if (!photo) throw new HttpError(404, 'Photo not found');
  // A photo never changes: a new upload gets a new id
  res.set({ 'Content-Type': photo.type, 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' });
  res.send(photo.data);
}));

export default router;
