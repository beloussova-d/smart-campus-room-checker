export type ReasonCode =
  | 'AVAILABLE'
  | 'INVALID_TIME'
  | 'PAST_TIME'
  | 'OVER_MAX_DURATION'
  | 'ROOM_NOT_FOUND'
  | 'ROOM_BLOCKED'
  | 'OVERLAP'
  | 'UNKNOWN';

export type ExplainInput = {
  roomName: string;
  startTime: string;
  endTime: string;
  isAvailable: boolean;
  reasonCode: ReasonCode;
};

export type ExplainResult =
  | { status: 'ok'; source: 'ai'; text: string }
  | { status: 'ok'; source: 'fallback'; text: string }
  | { status: 'error'; message: string };
