import { useState } from 'react';
import { CalendarCheck, DoorClosed } from 'lucide-react';
import { rooms } from './data';
import { deriveCheckerView } from './checkerView';
import { listEquipment } from './roomFilter';
import { INPUT_CLASS, LABEL_CLASS } from './components/formStyles';
import NoRoomsMatch from './components/NoRoomsMatch';
import ExplainAvailability from './components/ExplainAvailability';
import ResultPanel from './components/ResultPanel';
import RoomBookings from './components/RoomBookings';
import RoomRequirements from './components/RoomRequirements';
import TimeField from './components/TimeField';

const equipmentOptions = listEquipment(rooms);

export default function App() {
  const [roomId, setRoomId] = useState('r1');
  const [attendees, setAttendees] = useState(1);
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [startTime, setStartTime] = useState('10:30');
  const [endTime, setEndTime] = useState('11:00');
  const [currentTime, setCurrentTime] = useState('09:00');
  const [hasChecked, setHasChecked] = useState(false);

  const { matchingRooms, activeRoom, result } = deriveCheckerView(
    { rooms },
    {
      roomId,
      attendees,
      equipment: selectedEquipment,
      startTime,
      endTime,
      currentTime,
      hasChecked,
    },
  );

  const toggleEquipment = (item: string) => {
    setSelectedEquipment((prev) =>
      prev.includes(item) ? prev.filter((e) => e !== item) : [...prev, item],
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 px-4 py-8 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <header className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-600/30">
            <CalendarCheck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold leading-tight text-slate-900 sm:text-2xl">
              Smart Campus Room Booking
            </h1>
            <p className="text-sm text-slate-500">Eligibility Checker</p>
          </div>
        </header>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-800">
            <DoorClosed className="h-4 w-4 text-blue-600" />
            Check a Requested Slot
          </h2>

          <RoomRequirements
            attendees={attendees}
            onAttendeesChange={setAttendees}
            equipmentOptions={equipmentOptions}
            selectedEquipment={selectedEquipment}
            onToggleEquipment={toggleEquipment}
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="block">
              <span className={LABEL_CLASS}>Room</span>
              <select
                value={activeRoom?.id ?? ''}
                onChange={(e) => setRoomId(e.target.value)}
                disabled={matchingRooms.length === 0}
                className={`${INPUT_CLASS} disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400`}
              >
                {matchingRooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} — {r.building}
                    {r.blocked ? ' (blocked)' : ''}
                  </option>
                ))}
              </select>
              {activeRoom && (
                <span className="mt-1.5 block text-xs text-slate-500">
                  Capacity {activeRoom.capacity} · {activeRoom.equipment.join(', ')}
                </span>
              )}
            </label>

            <TimeField label="Current Time" value={currentTime} onChange={setCurrentTime} />
            <TimeField label="Start Time" value={startTime} onChange={setStartTime} />
            <TimeField label="End Time" value={endTime} onChange={setEndTime} />
          </div>

          <button
            onClick={() => setHasChecked(true)}
            disabled={!activeRoom}
            className="mt-5 w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
          >
            Check Availability
          </button>

          {!activeRoom && (
            <NoRoomsMatch
              canClearEquipment={selectedEquipment.length > 0}
              onClearEquipment={() => setSelectedEquipment([])}
            />
          )}

          {result && activeRoom && (
            <>
              <ResultPanel result={result} />
              <ExplainAvailability
                roomName={activeRoom.name}
                startTime={startTime}
                endTime={endTime}
                result={result}
              />
            </>
          )}
        </section>

        {activeRoom && <RoomBookings room={activeRoom} />}
      </div>
    </div>
  );
}
