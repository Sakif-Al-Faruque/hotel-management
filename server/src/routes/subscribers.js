import { Router } from 'express';
import { getStore } from '../store/index.js';
import { parseSubscriber } from '../validate.js';

const router = Router();
// Express 4 doesn't catch errors in async handlers by itself
const handle = (fn) => (req, res, next) => fn(req, res).catch(next);

router.post('/', handle(async (req, res) => {
  await getStore().addSubscriber(parseSubscriber(req.body));
  res.status(204).end();
}));

export default router;
