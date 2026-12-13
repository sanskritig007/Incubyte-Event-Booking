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

export function findBookingsByUserId(userId: string) {
  return prisma.booking.findMany({
    where: { userId },
    include: { event: true },
    orderBy: { bookedAt: 'desc' },
  });
}

export function cancelBookingTransaction(bookingId: string, userId: string) {
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({
      where: { id: bookingId },
      include: { event: true },
    });

    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.userId !== userId) {
      throw new AppError('You can only cancel your own bookings', 403);
    }

    if (booking.status === 'CANCELLED') {
      throw new AppError('Booking is already cancelled', 400);
    }

    if (booking.event.dateTime <= new Date()) {
      throw new AppError('Cannot cancel booking after event has started', 400);
    }

    await tx.event.update({
      where: { id: booking.eventId },
      data: {
        seatsAvailable: { increment: booking.tickets },
      },
    });

    return tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
      include: { event: true },
    });
  });
}
