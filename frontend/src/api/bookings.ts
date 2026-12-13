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

export function getMyBookingsApi() {
  return apiRequest<{ bookings: BookingItem[] }>('/bookings/me');
}

export function cancelBookingApi(bookingId: string) {
  return apiRequest<{ booking: BookingItem }>(`/bookings/${bookingId}/cancel`, {
    method: 'POST',
  });
}
