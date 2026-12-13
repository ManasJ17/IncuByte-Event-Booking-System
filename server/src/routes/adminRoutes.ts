import { Router } from 'express';
import * as controller from '../controllers/adminController';
import { authenticate, requireAdmin } from '../middleware/auth';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();
router.use(authenticate, requireAdmin);

router.get('/dashboard', asyncHandler(controller.dashboard));
router.get('/organizers/pending', asyncHandler(controller.pendingOrganizers));
router.get('/organizers', asyncHandler(controller.organizers));
router.put('/organizers/:id/:action', asyncHandler(controller.changeOrganizerStatus));

export default router;
