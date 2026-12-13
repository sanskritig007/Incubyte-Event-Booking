import { NextFunction, Request, Response } from 'express';
import { addSeatsToEvent, bookTicketsForEvent } from './bookings.service';

export async function bookEvent(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const booking = await bookTicketsForEvent(
      req.user!.userId,
      String(req.params.id),
      req.body.tickets
    );
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}

export async function addSeats(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const event = await addSeatsToEvent(String(req.params.id), req.body.seats);
    res.status(200).json({ event });
  } catch (err) {
    next(err);
  }
}
