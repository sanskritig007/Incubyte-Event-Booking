import { NextFunction, Request, Response } from 'express';
import prisma from '../../config/db';
import { AppError } from '../../utils/AppError';

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = req.body;

    if (
      !eventCode || typeof eventCode !== 'string' || !eventCode.trim() ||
      !name || typeof name !== 'string' || !name.trim() ||
      !venue || typeof venue !== 'string' || !venue.trim() ||
      !category || typeof category !== 'string' || !category.trim() ||
      !dateTime
    ) {
      throw new AppError('All event fields are required', 400);
    }

    const parsedDate = new Date(dateTime);
    if (Number.isNaN(parsedDate.getTime())) {
      throw new AppError('Invalid event dateTime', 400);
    }

    if (typeof ticketPrice !== 'number' || ticketPrice < 0) {
      throw new AppError('Ticket price must be a non-negative number', 400);
    }

    if (typeof seatsAvailable !== 'number' || !Number.isInteger(seatsAvailable) || seatsAvailable < 1) {
      throw new AppError('Seats available must be a whole number of at least 1', 400);
    }

    const normalizedCode = eventCode.trim();
    const existing = await prisma.event.findUnique({ where: { eventCode: normalizedCode } });
    if (existing) {
      throw new AppError('An event with this event code already exists', 409);
    }

    const event = await prisma.event.create({
      data: {
        eventCode: normalizedCode,
        name: name.trim(),
        venue: venue.trim(),
        category: category.trim().toLowerCase(),
        dateTime: parsedDate,
        ticketPrice,
        seatsAvailable,
      },
    });

    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function getUpcomingEvents(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const events = await prisma.event.findMany({
      where: {
        dateTime: { gt: new Date() },
      },
      orderBy: { dateTime: 'asc' },
    });

    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id);
    const existing = await prisma.event.findUnique({ where: { id } });

    if (!existing) {
      throw new AppError('Event not found', 404);
    }

    const { eventCode, name, venue, category, dateTime, ticketPrice, seatsAvailable } = req.body;

    if (eventCode !== undefined) {
      if (typeof eventCode !== 'string' || !eventCode.trim()) {
        throw new AppError('Event code must be a non-empty string', 400);
      }
      const normalizedCode = eventCode.trim();
      if (normalizedCode !== existing.eventCode) {
        const duplicate = await prisma.event.findUnique({ where: { eventCode: normalizedCode } });
        if (duplicate) {
          throw new AppError('An event with this event code already exists', 409);
        }
      }
    }

    if (ticketPrice !== undefined && (typeof ticketPrice !== 'number' || ticketPrice < 0)) {
      throw new AppError('Ticket price must be a non-negative number', 400);
    }

    if (
      seatsAvailable !== undefined &&
      (typeof seatsAvailable !== 'number' || !Number.isInteger(seatsAvailable) || seatsAvailable < 0)
    ) {
      throw new AppError('Seats available must be a non-negative integer', 400);
    }

    const event = await prisma.event.update({
      where: { id },
      data: {
        ...(eventCode !== undefined && { eventCode: eventCode.trim() }),
        ...(name !== undefined && { name: String(name).trim() }),
        ...(venue !== undefined && { venue: String(venue).trim() }),
        ...(category !== undefined && { category: String(category).trim().toLowerCase() }),
        ...(dateTime !== undefined && { dateTime: new Date(dateTime) }),
        ...(ticketPrice !== undefined && { ticketPrice }),
        ...(seatsAvailable !== undefined && { seatsAvailable }),
      },
    });

    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const id = String(req.params.id);
    const existing = await prisma.event.findUnique({ where: { id } });

    if (!existing) {
      throw new AppError('Event not found', 404);
    }

    await prisma.event.delete({ where: { id } });
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
}
