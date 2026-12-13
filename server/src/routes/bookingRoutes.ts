import { Router } from 'express';
import * as controller from '../controllers/bookingController';
import { authenticate, requireCustomer } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.use(authenticate, requireCustomer);
router.get('/me', asyncHandler(controller.mine));
router.get('/:id/ticket', asyncHandler(controller.ticket));
router.post('/:id/cancel', asyncHandler(controller.cancel));
export default router;
