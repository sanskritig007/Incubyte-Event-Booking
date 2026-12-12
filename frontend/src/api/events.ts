import { apiRequest } from './client';
import { EventItem } from '../types';

export interface EventPayload {
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
}

export function getEventsApi() {
  return apiRequest<{ events: EventItem[] }>('/events');
}

export function createEventApi(payload: EventPayload) {
  return apiRequest<{ event: EventItem }>('/events', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateEventApi(id: string, payload: Partial<EventPayload>) {
  return apiRequest<{ event: EventItem }>(`/events/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export function deleteEventApi(id: string) {
  return apiRequest<{ message: string }>(`/events/${id}`, {
    method: 'DELETE',
  });
}
