import { Router } from 'express';
import * as controller from '../controllers/profileController';
import { authenticate, requireCustomer } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.use(authenticate, requireCustomer);
router.get('/', asyncHandler(controller.get));
router.put('/', asyncHandler(controller.update));
router.put('/password', asyncHandler(controller.changePassword));
export default router;
