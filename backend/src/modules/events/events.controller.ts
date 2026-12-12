import { NextFunction, Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import prisma from '../../config/db';
import { AppError } from '../../utils/AppError';
import {
  createNewEvent,
  deleteExistingEvent,
  listUpcomingEvents,
  updateExistingEvent,
} from './events.service';

export async function createEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await createNewEvent(req.body);
    res.status(201).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function getUpcomingEvents(_req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const events = await listUpcomingEvents();
    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function searchEvents(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { name, venue, category, startDate, endDate, minPrice, maxPrice } = req.query;

    const dateFilter: Prisma.DateTimeFilter = { gt: new Date() };
    if (startDate !== undefined) {
      const parsedStart = new Date(String(startDate));
      if (Number.isNaN(parsedStart.getTime())) {
        throw new AppError('Invalid startDate parameter', 400);
      }
      if (parsedStart > new Date()) {
        dateFilter.gte = parsedStart;
      }
    }
    if (endDate !== undefined) {
      const parsedEnd = new Date(String(endDate));
      if (Number.isNaN(parsedEnd.getTime())) {
        throw new AppError('Invalid endDate parameter', 400);
      }
      dateFilter.lte = parsedEnd;
    }

    const priceFilter: Prisma.FloatFilter = {};
    if (minPrice !== undefined && minPrice !== '') {
      const parsedMin = Number(minPrice);
      if (Number.isNaN(parsedMin) || parsedMin < 0) {
        throw new AppError('Invalid minPrice parameter', 400);
      }
      priceFilter.gte = parsedMin;
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      const parsedMax = Number(maxPrice);
      if (Number.isNaN(parsedMax) || parsedMax < 0) {
        throw new AppError('Invalid maxPrice parameter', 400);
      }
      priceFilter.lte = parsedMax;
    }

    const where: Prisma.EventWhereInput = {
      dateTime: dateFilter,
      ...(name && { name: { contains: String(name).trim(), mode: 'insensitive' } }),
      ...(venue && { venue: { contains: String(venue).trim(), mode: 'insensitive' } }),
      ...(category && { category: { equals: String(category).trim().toLowerCase(), mode: 'insensitive' } }),
      ...((priceFilter.gte !== undefined || priceFilter.lte !== undefined) && { ticketPrice: priceFilter }),
    };

    const events = await prisma.event.findMany({
      where,
      orderBy: { dateTime: 'asc' },
    });

    res.status(200).json({ events });
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await updateExistingEvent(String(req.params.id), req.body);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}

export async function deleteEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await deleteExistingEvent(String(req.params.id));
    res.status(200).json({ message: 'Event deleted successfully' });
  } catch (err) {
    next(err);
  }
}
