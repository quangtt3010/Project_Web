import { slotKey } from '../store/bookingSlice';
import type { BookingRange, CartItem } from '../types/booking';

const CANCEL_LIMIT_MS = 2 * 60 * 60 * 1000;

export function groupSlotsIntoRanges(items: CartItem[]): BookingRange[] {
  const sorted = [...items].sort(
    (a, b) =>
      a.courtId.localeCompare(b.courtId) ||
      a.date.localeCompare(b.date) ||
      a.startTime.localeCompare(b.startTime)
  );

  const ranges: BookingRange[] = [];

  for (const item of sorted) {
    const last = ranges[ranges.length - 1];
    const isAdjacent =
      last !== undefined &&
      last.courtId === item.courtId &&
      last.date === item.date &&
      last.endTime === item.startTime;

    if (last !== undefined && isAdjacent) {
      last.endTime = item.endTime;
      last.price += item.price;
      last.keys.push(slotKey(item));
    } else {
      ranges.push({
        courtId: item.courtId,
        courtName: item.courtName,
        date: item.date,
        startTime: item.startTime,
        endTime: item.endTime,
        price: item.price,
        keys: [slotKey(item)],
      });
    }
  }

  return ranges;
}

export function canCancel(date: string, startTime: string): boolean {
  const startAt = new Date(`${date}T${startTime}:00`);
  return startAt.getTime() - Date.now() >= CANCEL_LIMIT_MS;
}