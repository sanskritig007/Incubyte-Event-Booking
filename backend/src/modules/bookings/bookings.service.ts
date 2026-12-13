import { AppError } from '../../utils/AppError';
import { findEventById } from '../events/events.repository';
import {
  cancelBookingTransaction,
  createBookingTransaction,
  findBookingsByUserId,
  incrementEventSeats,
} from './bookings.repository';

function requirePositiveInt(value: unknown, label: string): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) {
    throw new AppError(`${label} must be a whole number of at least 1`, 400);
  }
  return value;
}

export function bookTicketsForEvent(userId: string, eventId: string, tickets: unknown) {
  const validTickets = requirePositiveInt(tickets, 'Number of tickets');
  return createBookingTransaction(userId, eventId, validTickets);
}

export async function addSeatsToEvent(eventId: string, seats: unknown) {
  const validSeats = requirePositiveInt(seats, 'Seats to add');

  const existing = await findEventById(eventId);
  if (!existing) {
    throw new AppError('Event not found', 404);
  }

  return incrementEventSeats(eventId, validSeats);
}

export function getUserBookings(userId: string) {
  return findBookingsByUserId(userId);
}

export function cancelUserBooking(bookingId: string, userId: string) {
  return cancelBookingTransaction(bookingId, userId);
}
