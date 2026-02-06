import { Router } from 'express';
import {
  createShortUrl,
  deleteShortnerUrl,
  getUserShortUrls,
  updateShortnerUrl,
} from './shortner.controller';

const shortnerRouter = Router();

shortnerRouter.post('/shortner', createShortUrl);
shortnerRouter.get('/shortner', getUserShortUrls);
shortnerRouter.patch('/shortner/:id', updateShortnerUrl);
shortnerRouter.delete('/shortner/:id', deleteShortnerUrl);

export default shortnerRouter;
