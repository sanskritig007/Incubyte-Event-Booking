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
  imageUrl?: string | null;
}

export interface SearchEventsParams {
  name?: string;
  venue?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: string;
  maxPrice?: string;
}

export function getEventsApi() {
  return apiRequest<{ events: EventItem[] }>('/events');
}

export function searchEventsApi(params: SearchEventsParams) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value && value.trim()) {
      query.set(key, value.trim());
    }
  });

  const qs = query.toString();
  return apiRequest<{ events: EventItem[] }>(qs ? `/events/search?${qs}` : '/events');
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
