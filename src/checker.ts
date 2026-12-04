import type { Room, CheckInput, CheckResult, CampusData } from './types';

const MINUTES_PER_DAY = 1440;
const MAX_BOOKING_MINUTES = 120;

export function minutesToLabel(m: number): string {
  const h = Math.floor(m / 60);
  const min = m % 60;
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
}

// Returns NaN for anything that is not a valid HH:MM time between 00:00 and 24:00.
export function timeToMinutes(t: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(t);
  if (!match) return NaN;
  const h = Number(match[1]);
  const m = Number(match[2]);
  if (m > 59 || h > 24 || (h === 24 && m !== 0)) return NaN;
  return h * 60 + m;
}

export function checkAvailability(input: CheckInput, data: CampusData): CheckResult {
  const { roomId, start, end, currentTime } = input;

  if (![start, end, currentTime].every(Number.isFinite)) {
    return {
      available: false,
      reasons: ['Please enter a valid start time, end time, and current time.'],
    };
  }

  const reasons: string[] = [];

  // AC1 – valid interval and start after current time
  if (start < 0 || end > MINUTES_PER_DAY) {
    reasons.push('Times must fall within a single day, from 00:00 to 24:00.');
  } else if (start >= end) {
    reasons.push('End time must be after the start time.');
  }
  if (start <= currentTime) {
    reasons.push('Start time must be after the current time.');
  }

  // AC2 – maximum booking length
  if (end - start > MAX_BOOKING_MINUTES) {
    reasons.push(`Duration ${end - start} minutes is too long. The maximum is ${MAX_BOOKING_MINUTES} minutes (2 hours).`);
  }

  // AC3 – room exists and is not blocked
  const room: Room | undefined = data.rooms.find((r) => r.id === roomId);
  if (!room) {
    reasons.push('The selected room could not be found.');
  } else if (room.blocked) {
    reasons.push(`${room.name} is blocked for maintenance and cannot be booked.`);
  }

  // AC4 – no overlap with this room's own bookings (touching endpoints allowed)
  for (const b of room?.bookings ?? []) {
    if (b.start < end && start < b.end) {
      reasons.push(
        `Conflicts with an existing booking from ${minutesToLabel(b.start)} to ${minutesToLabel(b.end)} (${b.bookedBy}).`,
      );
    }
  }

  return { available: reasons.length === 0, reasons };
}
