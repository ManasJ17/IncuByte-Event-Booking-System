import { Router } from 'express';
import * as controller from '../controllers/eventController';
import { authenticate, optionalAuthenticate, requireCustomer, requireEventManager } from '../middleware/auth';
import { uploadPoster } from '../middleware/upload';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.get('/categories', asyncHandler(controller.categories));
router.get('/search', asyncHandler(controller.search));
router.get('/', optionalAuthenticate, asyncHandler(controller.list));
router.get('/:id', asyncHandler(controller.details));
router.post('/', authenticate, requireEventManager, uploadPoster, asyncHandler(controller.create));
router.put('/:id', authenticate, requireEventManager, uploadPoster, asyncHandler(controller.update));
router.delete('/:id', authenticate, requireEventManager, asyncHandler(controller.remove));
router.post('/:id/book', authenticate, requireCustomer, asyncHandler(controller.book));
router.post('/:id/add-seats', authenticate, requireEventManager, asyncHandler(controller.addSeats));
export default router;
