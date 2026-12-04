import type { CheckResult } from './types';
import type { ExplainInput, ExplainResult, ReasonCode } from './explainTypes';

const MAX_FIELD_LENGTH = 200;
const MAX_LATENCY_MS = 800;

const MATCHING_REASON: { code: ReasonCode; matches: (r: CheckResult) => boolean }[] = [
  { code: 'ROOM_NOT_FOUND', matches: (r) => r.reasons.some((x) => x.includes('could not be found')) },
  { code: 'ROOM_BLOCKED', matches: (r) => r.reasons.some((x) => x.includes('maintenance')) },
  { code: 'PAST_TIME', matches: (r) => r.reasons.some((x) => x.includes('after the current time')) },
  { code: 'INVALID_TIME', matches: (r) => r.reasons.some((x) => x.includes('valid start time') || x.includes('single day') || x.includes('after the start time')) },
  { code: 'OVER_MAX_DURATION', matches: (r) => r.reasons.some((x) => x.includes('cannot exceed')) },
  { code: 'OVERLAP', matches: (r) => r.reasons.some((x) => x.startsWith('Conflicts with an existing booking')) },
];

export function reasonCodeFor(result: CheckResult): ReasonCode {
  if (result.available) return 'AVAILABLE';
  for (const { code, matches } of MATCHING_REASON) {
    if (matches(result)) return code;
  }
  return 'UNKNOWN';
}

export function validateExplainInput(input: ExplainInput): string | null {
  if (typeof input !== 'object' || input === null) return 'Explanation request was malformed.';
  const { roomName, startTime, endTime } = input;
  if (typeof roomName !== 'string' || roomName.trim().length === 0) {
    return 'A room name is required to write an explanation.';
  }
  if (typeof startTime !== 'string' || startTime.trim().length === 0) {
    return 'A start time is required to write an explanation.';
  }
  if (typeof endTime !== 'string' || endTime.trim().length === 0) {
    return 'An end time is required to write an explanation.';
  }
  if (roomName.length > MAX_FIELD_LENGTH || startTime.length > MAX_FIELD_LENGTH || endTime.length > MAX_FIELD_LENGTH) {
    return 'Explanation request fields are over max duration.';
  }
  return null;
}

export function fallbackExplanation(input: ExplainInput): string {
  switch (input.reasonCode) {
    case 'AVAILABLE':
      return `${input.roomName} looks free from ${input.startTime} to ${input.endTime}. The confirmed result above is the authoritative answer.`;
    default:
      return `${input.roomName} is unavailable from ${input.startTime} to ${input.endTime}. The confirmed result above is the authoritative answer.`;
  }
}

// Mock LLM adapter. Resolves with a generated explanation, or rejects to
// simulate an API failure/timeout. Never decides availability.
export async function generateExplanation(input: ExplainInput): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 150));
  if (Math.random() < 0.1) throw new Error('Simulated API failure');

  const closed: Record<ReasonCode, string> = {
    AVAILABLE: `${input.roomName} is free between ${input.startTime} and ${input.endTime}, so you can go ahead and book it.`,
    INVALID_TIME: `The times you picked for ${input.roomName} are outside the valid booking window, so they need adjusting before the room can be checked.`,
    PAST_TIME: `${input.roomName} cannot be booked for a slot that starts at or before the current time, so pick a slightly later start.`,
    OVER_MAX_DURATION: `${input.roomName} can be booked for at most 120 minutes, so shortening your ${input.startTime} to ${input.endTime} slot should make it work.`,
    ROOM_NOT_FOUND: `We could not find a room matching ${input.roomName}, so double-check the selection and try again.`,
    ROOM_BLOCKED: `${input.roomName} is closed for maintenance right now, so it cannot be booked regardless of the time.`,
    OVERLAP: `Room ${input.roomName} is unavailable because another booking overlaps with your selected time.`,
    UNKNOWN: `${input.roomName} is unavailable from ${input.startTime} to ${input.endTime} for a reason that could not be classified.`,
  };
  return closed[input.reasonCode] ?? closed.UNKNOWN;
}

export async function explainWithFallback(input: ExplainInput): Promise<ExplainResult> {
  const validationError = validateExplainInput(input);
  if (validationError) return { status: 'error', message: validationError };

  try {
    const text = await Promise.race([
      generateExplanation(input),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Simulated timeout')), MAX_LATENCY_MS),
      ),
    ]);
    if (typeof text !== 'string' || text.trim().length === 0 || text.length > MAX_FIELD_LENGTH * 2) {
      return { status: 'ok', source: 'fallback', text: fallbackExplanation(input) };
    }
    return { status: 'ok', source: 'ai', text };
  } catch {
    return { status: 'ok', source: 'fallback', text: fallbackExplanation(input) };
  }
}
