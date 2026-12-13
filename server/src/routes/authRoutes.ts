import { Router } from 'express';
import * as controller from '../controllers/authController';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.post('/register', asyncHandler(controller.register));
router.post('/login', asyncHandler(controller.login));
export default router;
