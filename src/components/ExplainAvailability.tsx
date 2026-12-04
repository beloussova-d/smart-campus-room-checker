import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { CheckResult } from '../types';
import { explainWithFallback, reasonCodeFor } from '../explain';

type ExplainAvailabilityProps = {
  roomName: string;
  startTime: string;
  endTime: string;
  result: CheckResult;
};

export default function ExplainAvailability({
  roomName,
  startTime,
  endTime,
  result,
}: ExplainAvailabilityProps) {
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [text, setText] = useState<string | null>(null);
  const [source, setSource] = useState<'ai' | 'fallback'>('ai');
  const [error, setError] = useState<string | null>(null);

  const handleExplain = async () => {
    setState('loading');
    setError(null);
    const outcome = await explainWithFallback({
      roomName,
      startTime,
      endTime,
      isAvailable: result.available,
      reasonCode: reasonCodeFor(result),
    });
    if (outcome.status === 'error') {
      setError(outcome.message);
      setText(null);
    } else {
      setText(outcome.text);
      setSource(outcome.source);
    }
    setState('done');
  };

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={handleExplain}
        disabled={state === 'loading'}
        className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-wait disabled:opacity-70"
      >
        <Sparkles className="h-3.5 w-3.5" />
        {state === 'loading' ? 'Writing explanation…' : 'Explain Availability'}
      </button>

      {error && (
        <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">{error}</p>
      )}

      {text && !error && (
        <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            {source === 'ai' ? 'AI-generated suggestion' : 'Fallback explanation'}
          </p>
          <p className="mt-1 text-sm text-slate-700">{text}</p>
          <p className="mt-1.5 text-xs text-slate-500">
            The confirmed result above is the authoritative answer.
          </p>
        </div>
      )}
    </div>
  );
}
