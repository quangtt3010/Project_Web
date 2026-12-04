import { request } from './api';
import type { Booking, CreateBookingPayload, Slot } from '../types/booking';

interface BookingResult {
  message: string;
  data: Booking;
}

export function getAvailableSlots(courtId: string, date: string): Promise<Slot[]> {
  const query = new URLSearchParams({ courtId, date });
  return request<Slot[]>(`/bookings/available-slots?${query.toString()}`);
}

export function createBooking(payload: CreateBookingPayload): Promise<BookingResult> {
  return request<BookingResult>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function cancelBooking(id: string): Promise<BookingResult> {
  return request<BookingResult>(`/bookings/${id}/cancel`, { method: 'PATCH' });
}