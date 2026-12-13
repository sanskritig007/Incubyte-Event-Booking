import { apiRequest } from './client';
import { BookingItem, EventItem } from '../types';

export function bookEventApi(eventId: string, tickets: number) {
  return apiRequest<{ booking: BookingItem }>(`/events/${eventId}/book`, {
    method: 'POST',
    body: JSON.stringify({ tickets }),
  });
}

export function addSeatsApi(eventId: string, seats: number) {
  return apiRequest<{ event: EventItem }>(`/events/${eventId}/add-seats`, {
    method: 'POST',
    body: JSON.stringify({ seats }),
  });
}
