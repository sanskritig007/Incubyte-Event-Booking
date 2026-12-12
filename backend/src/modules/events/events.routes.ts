import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';
import { createEvent, deleteEvent, getUpcomingEvents, updateEvent } from './events.controller';

const router = Router();

router.use(authenticate);

router.get('/', getUpcomingEvents);
router.post('/', requireAdmin, createEvent);
router.put('/:id', requireAdmin, updateEvent);
router.delete('/:id', requireAdmin, deleteEvent);

export default router;
