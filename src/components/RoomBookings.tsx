import { CalendarX } from 'lucide-react';
import { minutesToLabel } from '../checker';
import type { Room } from '../types';

type RoomBookingsProps = {
  room: Room;
};

export default function RoomBookings({ room }: RoomBookingsProps) {
  const count = room.bookings.length;

  return (
    <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-800">Existing Bookings — {room.name}</h2>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
          {count} {count === 1 ? 'slot' : 'slots'}
        </span>
      </div>
      {count === 0 ? (
        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-500">
          <CalendarX className="h-4 w-4" />
          No existing bookings for this room.
        </div>
      ) : (
        <ul className="space-y-2">
          {room.bookings.map((b) => (
            <li
              key={b.id}
              className="flex items-center justify-between rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5 text-sm"
            >
              <span className="font-medium text-slate-700">
                {minutesToLabel(b.start)} – {minutesToLabel(b.end)}
              </span>
              <span className="text-slate-500">{b.bookedBy}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
