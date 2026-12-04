import { SearchX } from 'lucide-react';

type NoRoomsMatchProps = {
  canClearEquipment: boolean;
  onClearEquipment: () => void;
};

export default function NoRoomsMatch({ canClearEquipment, onClearEquipment }: NoRoomsMatchProps) {
  return (
    <div className="mt-5 flex flex-col items-start gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <SearchX className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" />
        <div>
          <p className="text-sm font-semibold text-slate-800">No rooms match these requirements.</p>
          <p className="text-sm text-slate-500">Try fewer attendees or remove an equipment filter.</p>
        </div>
      </div>
      {canClearEquipment && (
        <button
          type="button"
          onClick={onClearEquipment}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-blue-400 hover:text-blue-700"
        >
          Clear equipment filters
        </button>
      )}
    </div>
  );
}
