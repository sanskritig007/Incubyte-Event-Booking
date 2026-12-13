import { Router } from 'express';
import { authenticate } from '../../middlewares/auth.middleware';
import { cancelBooking, getMyBookings } from './bookings.controller';

const router = Router();

router.use(authenticate);

router.get('/me', getMyBookings);
router.post('/:id/cancel', cancelBooking);

export default router;
