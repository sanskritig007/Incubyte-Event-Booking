import prisma from '../../config/db';
import { AppError } from '../../utils/AppError';

export function createBookingTransaction(userId: string, eventId: string, tickets: number) {
  return prisma.$transaction(async (tx) => {
    const event = await tx.event.findUnique({ where: { id: eventId } });
    if (!event) {
      throw new AppError('Event not found', 404);
    }

    if (event.dateTime <= new Date()) {
      throw new AppError('Cannot book tickets for a past event', 400);
    }

    const updated = await tx.event.updateMany({
      where: {
        id: eventId,
        seatsAvailable: { gte: tickets },
      },
      data: {
        seatsAvailable: { decrement: tickets },
      },
    });

    if (updated.count === 0) {
      throw new AppError('Not enough seats available', 400);
    }

    return tx.booking.create({
      data: {
        userId,
        eventId,
        tickets,
        totalPrice: event.ticketPrice * tickets,
        status: 'CONFIRMED',
      },
    });
  });
}

export function incrementEventSeats(eventId: string, seats: number) {
  return prisma.event.update({
    where: { id: eventId },
    data: {
      seatsAvailable: { increment: seats },
    },
  });
}
