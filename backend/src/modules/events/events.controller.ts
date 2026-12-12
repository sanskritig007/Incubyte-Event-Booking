import { NextFunction, Request, Response } from 'express';
import {
  createNewEvent,
  deleteExistingEvent,
  listUpcomingEvents,
  searchUpcomingEvents,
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
    const events = await searchUpcomingEvents(req.query as Record<string, unknown>);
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
