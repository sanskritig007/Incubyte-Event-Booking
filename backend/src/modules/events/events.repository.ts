import { Prisma } from '@prisma/client';
import prisma from '../../config/db';

export interface CreateEventData {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: Date;
  ticketPrice: number;
  seatsAvailable: number;
  imageUrl?: string | null;
}

export type UpdateEventData = Partial<CreateEventData>;

export function findEventById(id: string) {
  return prisma.event.findUnique({ where: { id } });
}

export function findEventByCode(eventCode: string) {
  return prisma.event.findUnique({ where: { eventCode } });
}

export function findUpcomingEvents() {
  return prisma.event.findMany({
    where: { dateTime: { gt: new Date() } },
    orderBy: { dateTime: 'asc' },
  });
}

export function searchEventRecords(where: Prisma.EventWhereInput) {
  return prisma.event.findMany({
    where,
    orderBy: { dateTime: 'asc' },
  });
}

export function createEventRecord(data: CreateEventData) {
  return prisma.event.create({ data });
}

export function updateEventRecord(id: string, data: UpdateEventData) {
  return prisma.event.update({ where: { id }, data });
}

export function deleteEventRecord(id: string) {
  return prisma.event.delete({ where: { id } });
}
