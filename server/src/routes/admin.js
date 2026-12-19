import express, { Router } from 'express';
import { getStore } from '../store/index.js';
import { HttpError, parseCollection, parseContent, parseHotelInfo, parseId, parsePhotoFile } from '../validate.js';

// Every route here needs the admin: see requireAdmin in index.js
const router = Router();
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

router.get('/site', handle(async (req, res) => {
  res.json(await getStore().getSite());
}));

router.put('/hotel', handle(async (req, res) => {
  res.json(await getStore().saveHotelInfo(parseHotelInfo(req.body)));
}));

// The page makes photos smaller before sending them, so this limit is rarely reached
router.post('/photos', express.raw({ type: 'image/*', limit: '5mb' }), handle(async (req, res) => {
  const id = await getStore().createPhoto(parsePhotoFile(req.body));
  res.status(201).json({ url: `/api/photos/${id}` });
}));

// The collections are rooms, services, posts and gallery
router.post('/:collection', handle(async (req, res) => {
  const collection = parseCollection(req.params.collection);
  res.status(201).json(await getStore().createContent(collection, parseContent(collection, req.body)));
}));

router.put('/:collection/:id', handle(async (req, res) => {
  const collection = parseCollection(req.params.collection);
  const row = await getStore().updateContent(collection, parseId(req.params.id), parseContent(collection, req.body));
  if (!row) throw new HttpError(404, 'This entry no longer exists');
  res.json(row);
}));

router.delete('/:collection/:id', handle(async (req, res) => {
  const collection = parseCollection(req.params.collection);
  if (!(await getStore().deleteContent(collection, parseId(req.params.id)))) throw new HttpError(404, 'This entry no longer exists');
  res.status(204).end();
}));

export default router;
