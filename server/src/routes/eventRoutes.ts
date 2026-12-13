import { Router } from 'express';
import * as controller from '../controllers/eventController';
import { authenticate, requireAdmin } from '../middleware/auth';
import { uploadPoster } from '../middleware/upload';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.get('/search', asyncHandler(controller.search));
router.get('/', asyncHandler(controller.list));
router.post('/', authenticate, requireAdmin, uploadPoster, asyncHandler(controller.create));
router.put('/:id', authenticate, requireAdmin, uploadPoster, asyncHandler(controller.update));
router.delete('/:id', authenticate, requireAdmin, asyncHandler(controller.remove));
router.post('/:id/book', authenticate, asyncHandler(controller.book));
router.post('/:id/add-seats', authenticate, requireAdmin, asyncHandler(controller.addSeats));
export default router;
