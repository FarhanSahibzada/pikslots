import type { ErrorShape } from '../../shared';

/**
 * No class session was found for the given lookup value.
 * @example { kind: 'class_session_not_found', by: 'id', value: '0193...' }
 */
export type ClassSessionNotFoundError = ErrorShape & {
  kind: 'class_session_not_found';
  by: 'id';
  value: string;
};

/**
 * More guests than seats on a session. The client should ask to raise the
 * seat count for this session and send the request again.
 * @example { kind: 'seats_exceeded', guests: 3, seats: 2 }
 */
export type SeatsExceededError = ErrorShape & {
  kind: 'seats_exceeded';
  guests: number;
  seats: number;
};
