import { Prisma } from '@prisma/client';
import { AppError } from '../../utils/AppError';
import {
  CreateEventData,
  UpdateEventData,
  createEventRecord,
  deleteEventRecord,
  findEventByCode,
  findEventById,
  findUpcomingEvents,
  searchEventRecords,
  updateEventRecord,
} from './events.repository';

function requireNonEmptyString(value: unknown, fieldName: string): string {
  if (!value || typeof value !== 'string' || !value.trim()) {
    throw new AppError(`${fieldName} is required`, 400);
  }
  return value.trim();
}

function parseDate(value: unknown): Date {
  const parsed = new Date(value as string);
  if (!value || Number.isNaN(parsed.getTime())) {
    throw new AppError('Invalid event dateTime', 400);
  }
  return parsed;
}

function validatePrice(value: unknown): number {
  if (typeof value !== 'number' || value < 0) {
    throw new AppError('Ticket price must be a non-negative number', 400);
  }
  return value;
}

function validateSeats(value: unknown, minSeats: number): number {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < minSeats) {
    throw new AppError(`Seats available must be a whole number of at least ${minSeats}`, 400);
  }
  return value;
}

export async function createNewEvent(body: Record<string, unknown>) {
  const data: CreateEventData = {
    eventCode: requireNonEmptyString(body.eventCode, 'Event code'),
    name: requireNonEmptyString(body.name, 'Event name'),
    venue: requireNonEmptyString(body.venue, 'Venue'),
    category: requireNonEmptyString(body.category, 'Category').toLowerCase(),
    dateTime: parseDate(body.dateTime),
    ticketPrice: validatePrice(body.ticketPrice),
    seatsAvailable: validateSeats(body.seatsAvailable, 1),
    imageUrl: typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : null,
  };

  const existing = await findEventByCode(data.eventCode);
  if (existing) {
    throw new AppError('An event with this event code already exists', 409);
  }

  return createEventRecord(data);
}

export function listUpcomingEvents() {
  return findUpcomingEvents();
}

function parseOptionalNumber(value: unknown, fieldName: string): number | undefined {
  if (value === undefined || value === '') return undefined;
  const parsed = Number(value);
  if (Number.isNaN(parsed) || parsed < 0) {
    throw new AppError(`Invalid ${fieldName} parameter`, 400);
  }
  return parsed;
}

function parseOptionalDate(value: unknown, fieldName: string): Date | undefined {
  if (value === undefined || value === '') return undefined;
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError(`Invalid ${fieldName} parameter`, 400);
  }
  return parsed;
}

export function searchUpcomingEvents(query: Record<string, unknown>) {
  const { name, venue, category, startDate, endDate, minPrice, maxPrice } = query;

  const now = new Date();
  const dateFilter: Prisma.DateTimeFilter = { gt: now };
  const parsedStart = parseOptionalDate(startDate, 'startDate');
  const parsedEnd = parseOptionalDate(endDate, 'endDate');

  if (parsedStart && parsedStart > now) dateFilter.gte = parsedStart;
  if (parsedEnd) dateFilter.lte = parsedEnd;

  const parsedMin = parseOptionalNumber(minPrice, 'minPrice');
  const parsedMax = parseOptionalNumber(maxPrice, 'maxPrice');
  const priceFilter: Prisma.FloatFilter = {
    ...(parsedMin !== undefined && { gte: parsedMin }),
    ...(parsedMax !== undefined && { lte: parsedMax }),
  };

  const where: Prisma.EventWhereInput = {
    dateTime: dateFilter,
  };

  if (typeof name === 'string' && name.trim()) {
    where.name = { contains: name.trim(), mode: 'insensitive' };
  }
  if (typeof venue === 'string' && venue.trim()) {
    where.venue = { contains: venue.trim(), mode: 'insensitive' };
  }
  if (typeof category === 'string' && category.trim()) {
    where.category = { equals: category.trim().toLowerCase(), mode: 'insensitive' };
  }
  if (parsedMin !== undefined || parsedMax !== undefined) {
    where.ticketPrice = priceFilter;
  }

  return searchEventRecords(where);
}

export async function updateExistingEvent(id: string, body: Record<string, unknown>) {
  const existing = await findEventById(id);
  if (!existing) {
    throw new AppError('Event not found', 404);
  }

  const updates: UpdateEventData = {};

  if (body.eventCode !== undefined) {
    const normalizedCode = requireNonEmptyString(body.eventCode, 'Event code');
    if (normalizedCode !== existing.eventCode) {
      const duplicate = await findEventByCode(normalizedCode);
      if (duplicate) {
        throw new AppError('An event with this event code already exists', 409);
      }
    }
    updates.eventCode = normalizedCode;
  }

  if (body.name !== undefined) updates.name = requireNonEmptyString(body.name, 'Event name');
  if (body.venue !== undefined) updates.venue = requireNonEmptyString(body.venue, 'Venue');
  if (body.category !== undefined) updates.category = requireNonEmptyString(body.category, 'Category').toLowerCase();
  if (body.dateTime !== undefined) updates.dateTime = parseDate(body.dateTime);
  if (body.ticketPrice !== undefined) updates.ticketPrice = validatePrice(body.ticketPrice);
  if (body.seatsAvailable !== undefined) updates.seatsAvailable = validateSeats(body.seatsAvailable, 0);
  if (body.imageUrl !== undefined) {
    updates.imageUrl = typeof body.imageUrl === 'string' && body.imageUrl.trim() ? body.imageUrl.trim() : null;
  }

  return updateEventRecord(id, updates);
}

export async function deleteExistingEvent(id: string) {
  const existing = await findEventById(id);
  if (!existing) {
    throw new AppError('Event not found', 404);
  }

  await deleteEventRecord(id);
}
