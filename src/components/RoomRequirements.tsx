import { Check, Users } from 'lucide-react';
import { INPUT_CLASS, LABEL_CLASS } from './formStyles';

type RoomRequirementsProps = {
  attendees: number;
  onAttendeesChange: (value: number) => void;
  equipmentOptions: string[];
  selectedEquipment: string[];
  onToggleEquipment: (item: string) => void;
};

export default function RoomRequirements({
  attendees,
  onAttendeesChange,
  equipmentOptions,
  selectedEquipment,
  onToggleEquipment,
}: RoomRequirementsProps) {
  const attendeesValid = Number.isInteger(attendees) && attendees >= 1;

  return (
    <div className="mb-5 rounded-xl border border-slate-200 bg-slate-50 p-4">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-700">
        <Users className="h-4 w-4 text-blue-600" />
        Room Requirements
      </h3>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,180px)_1fr]">
        <label className="block">
          <span className={LABEL_CLASS}>Attendees</span>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={Number.isNaN(attendees) ? '' : attendees}
            onChange={(e) =>
              onAttendeesChange(e.target.value === '' ? NaN : Number(e.target.value))
            }
            aria-invalid={!attendeesValid}
            className={`${INPUT_CLASS} aria-[invalid=true]:border-red-400`}
          />
          {!attendeesValid && (
            <span className="mt-1.5 block text-xs text-red-600">
              Enter at least 1 attendee.
            </span>
          )}
        </label>

        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-slate-600">
            Required Equipment
          </legend>
          <div className="flex flex-wrap gap-2">
            {equipmentOptions.map((item) => {
              const selected = selectedEquipment.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onToggleEquipment(item)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 ${
                    selected
                      ? 'border-blue-600 bg-blue-600 text-white hover:bg-blue-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:border-blue-400 hover:text-blue-700'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" />}
                  {item}
                </button>
              );
            })}
          </div>
        </fieldset>
      </div>
    </div>
  );
}
