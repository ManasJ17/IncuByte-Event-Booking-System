import { Router } from 'express';
import * as controller from '../controllers/organizerController';
import * as eventController from '../controllers/eventController';
import { authenticate, requireOrganizer } from '../middleware/auth';
import { uploadPoster } from '../middleware/upload';
import { asyncHandler } from '../utils/asyncHandler';

const router = Router();

router.post('/auth/register', asyncHandler(controller.register));
router.post('/auth/login', asyncHandler(controller.login));

router.get('/dashboard', authenticate, requireOrganizer, asyncHandler(controller.dashboard));
router.get('/events', authenticate, requireOrganizer, asyncHandler(controller.events));
router.get('/bookings', authenticate, requireOrganizer, asyncHandler(controller.bookings));
router.post('/events', authenticate, requireOrganizer, uploadPoster, asyncHandler(eventController.create));
router.put('/events/:id', authenticate, requireOrganizer, uploadPoster, asyncHandler(eventController.update));
router.delete('/events/:id', authenticate, requireOrganizer, asyncHandler(eventController.remove));
router.post('/events/:id/add-seats', authenticate, requireOrganizer, asyncHandler(eventController.addSeats));

export default router;
