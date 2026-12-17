import type { SeatsExceededErrorDetails } from '@pikslots/shared';
import axios from 'axios';

/** Returns the guest/seat counts when the API refused a session for having more guests than seats. */
export function seatsExceededDetails(error: unknown): SeatsExceededErrorDetails | null {
	if (!axios.isAxiosError(error)) return null;
	const body = error.response?.data as
		| { kind?: string; details?: SeatsExceededErrorDetails }
		| undefined;
	return body?.kind === 'seats_exceeded' && body.details ? body.details : null;
}
