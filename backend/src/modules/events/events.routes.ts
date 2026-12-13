import { Router } from 'express';
import { authenticate, requireAdmin } from '../../middlewares/auth.middleware';
import { addSeats, bookEvent } from '../bookings/bookings.controller';
import {
  createEvent,
  deleteEvent,
  getUpcomingEvents,
  searchEvents,
  updateEvent,
} from './events.controller';

const router = Router();

router.use(authenticate);

router.get('/', getUpcomingEvents);
router.get('/search', searchEvents);
router.post('/', requireAdmin, createEvent);
router.put('/:id', requireAdmin, updateEvent);
router.delete('/:id', requireAdmin, deleteEvent);
router.post('/:id/book', bookEvent);
router.post('/:id/add-seats', requireAdmin, addSeats);

export default router;
