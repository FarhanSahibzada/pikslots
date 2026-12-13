import { m } from '$lib/paraglide/messages';

export const PREDEFINED_LABELS = [
	'Confirmed',
	'Pending',
	'Cancelled',
	'Completed',
	'No Show'
] as const;

export const LABEL_COLORS: Record<string, string> = {
	Confirmed: '#22c55e',
	Pending: '#f59e0b',
	Cancelled: '#ef4444',
	Completed: '#3b82f6',
	'No Show': '#a855f7'
};

const LABEL_TEXT: Record<string, () => string> = {
	Confirmed: () => m.booking_label_confirmed(),
	Pending: () => m.booking_label_pending(),
	Cancelled: () => m.booking_label_cancelled(),
	Completed: () => m.booking_label_completed(),
	'No Show': () => m.booking_label_no_show()
};

/** Display text of a booking label. Predefined labels are stored in English; custom ones are shown as typed. */
export function labelText(label: string): string {
	return LABEL_TEXT[label]?.() ?? label;
}
