import { CheckCircle2, XCircle } from 'lucide-react';
import type { CheckResult } from '../types';

type ResultPanelProps = {
  result: CheckResult;
};

export default function ResultPanel({ result }: ResultPanelProps) {
  return (
    <div
      className={`mt-5 rounded-xl border p-4 transition ${
        result.available ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'
      }`}
    >
      <div className="flex items-center gap-2">
        {result.available ? (
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
        ) : (
          <XCircle className="h-5 w-5 text-red-600" />
        )}
        <span
          className={`text-sm font-semibold ${
            result.available ? 'text-emerald-800' : 'text-red-800'
          }`}
        >
          {result.available ? 'Available' : 'Unavailable'}
        </span>
      </div>
      {!result.available && (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-red-700">
          {result.reasons.map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
