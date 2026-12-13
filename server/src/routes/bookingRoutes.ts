import { Router } from 'express';
import * as controller from '../controllers/bookingController';
import { authenticate } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.use(authenticate);
router.get('/me', asyncHandler(controller.mine));
router.post('/:id/cancel', asyncHandler(controller.cancel));
export default router;
