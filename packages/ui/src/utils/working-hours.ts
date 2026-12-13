import { intlLocale } from '$lib/i18n/locale';
import { getLocale } from '$lib/paraglide/runtime';

export const WEEKDAYS = [
	'monday',
	'tuesday',
	'wednesday',
	'thursday',
	'friday',
	'saturday',
	'sunday'
] as const;

export type WeekdayKey = (typeof WEEKDAYS)[number];

/** Weekday name in the app language, capitalized ("Monday", "Понедельник") */
export function weekdayLabel(key: WeekdayKey): string {
	// 1 Jan 2024 is a Monday
	const date = new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(key)));
	const name = new Intl.DateTimeFormat(intlLocale(), { weekday: 'long', timeZone: 'UTC' }).format(
		date
	);
	return name.charAt(0).toUpperCase() + name.slice(1);
}

/** English weekday name, for the booking page preview, which is not translated yet */
export function englishWeekdayLabel(key: WeekdayKey): string {
	return key.charAt(0).toUpperCase() + key.slice(1);
}

export const DAYS: { key: WeekdayKey; label: string }[] = WEEKDAYS.map((key) => ({
	key,
	get label() {
		return weekdayLabel(key);
	}
}));

/**
 * Display form of a stored 12-hour time ("9:00 AM"). English keeps it as is; other
 * languages get their own clock format ("09:00"). The stored value is never changed.
 */
export function timeLabel(display: string): string {
	if (getLocale() === 'en') return display;
	const match = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i.exec(display.trim());
	if (!match) return display;
	const hours = (Number(match[1]) % 12) + (match[3].toUpperCase() === 'PM' ? 12 : 0);
	return new Intl.DateTimeFormat(intlLocale(), {
		hour: '2-digit',
		minute: '2-digit',
		timeZone: 'UTC'
	}).format(new Date(Date.UTC(2024, 0, 1, hours, Number(match[2]))));
}

/** 30-minute interval times used on working-hours selects */
export const halfHourTimes: string[] = [
	'12:00 AM',
	'12:30 AM',
	'1:00 AM',
	'1:30 AM',
	'2:00 AM',
	'2:30 AM',
	'3:00 AM',
	'3:30 AM',
	'4:00 AM',
	'4:30 AM',
	'5:00 AM',
	'5:30 AM',
	'6:00 AM',
	'6:30 AM',
	'7:00 AM',
	'7:30 AM',
	'8:00 AM',
	'8:30 AM',
	'9:00 AM',
	'9:30 AM',
	'10:00 AM',
	'10:30 AM',
	'11:00 AM',
	'11:30 AM',
	'12:00 PM',
	'12:30 PM',
	'1:00 PM',
	'1:30 PM',
	'2:00 PM',
	'2:30 PM',
	'3:00 PM',
	'3:30 PM',
	'4:00 PM',
	'4:30 PM',
	'5:00 PM',
	'5:30 PM',
	'6:00 PM',
	'6:30 PM',
	'7:00 PM',
	'7:30 PM',
	'8:00 PM',
	'8:30 PM',
	'9:00 PM',
	'9:30 PM',
	'10:00 PM',
	'10:30 PM',
	'11:00 PM',
	'11:30 PM'
];

/** 15-minute interval times used on break selects */
export const quarterHourTimes: string[] = [
	'12:00 AM',
	'12:15 AM',
	'12:30 AM',
	'12:45 AM',
	'1:00 AM',
	'1:15 AM',
	'1:30 AM',
	'1:45 AM',
	'2:00 AM',
	'2:15 AM',
	'2:30 AM',
	'2:45 AM',
	'3:00 AM',
	'3:15 AM',
	'3:30 AM',
	'3:45 AM',
	'4:00 AM',
	'4:15 AM',
	'4:30 AM',
	'4:45 AM',
	'5:00 AM',
	'5:15 AM',
	'5:30 AM',
	'5:45 AM',
	'6:00 AM',
	'6:15 AM',
	'6:30 AM',
	'6:45 AM',
	'7:00 AM',
	'7:15 AM',
	'7:30 AM',
	'7:45 AM',
	'8:00 AM',
	'8:15 AM',
	'8:30 AM',
	'8:45 AM',
	'9:00 AM',
	'9:15 AM',
	'9:30 AM',
	'9:45 AM',
	'10:00 AM',
	'10:15 AM',
	'10:30 AM',
	'10:45 AM',
	'11:00 AM',
	'11:15 AM',
	'11:30 AM',
	'11:45 AM',
	'12:00 PM',
	'12:15 PM',
	'12:30 PM',
	'12:45 PM',
	'1:00 PM',
	'1:15 PM',
	'1:30 PM',
	'1:45 PM',
	'2:00 PM',
	'2:15 PM',
	'2:30 PM',
	'2:45 PM',
	'3:00 PM',
	'3:15 PM',
	'3:30 PM',
	'3:45 PM',
	'4:00 PM',
	'4:15 PM',
	'4:30 PM',
	'4:45 PM',
	'5:00 PM',
	'5:15 PM',
	'5:30 PM',
	'5:45 PM',
	'6:00 PM',
	'6:15 PM',
	'6:30 PM',
	'6:45 PM',
	'7:00 PM',
	'7:15 PM',
	'7:30 PM',
	'7:45 PM',
	'8:00 PM',
	'8:15 PM',
	'8:30 PM',
	'8:45 PM',
	'9:00 PM',
	'9:15 PM',
	'9:30 PM',
	'9:45 PM',
	'10:00 PM',
	'10:15 PM',
	'10:30 PM',
	'10:45 PM',
	'11:00 PM',
	'11:15 PM',
	'11:30 PM',
	'11:45 PM'
];

/** '09:00' → '9:00 AM' */
export function fromHHmm(hhmm: string): string {
	const [h, m] = hhmm.split(':').map(Number);
	const period = h < 12 ? 'AM' : 'PM';
	const hour = h % 12 || 12;
	return `${hour}:${String(m).padStart(2, '0')} ${period}`;
}

/** '9:00 AM' → '09:00' */
export function toHHmm(display: string): string {
	const [time, period] = display.split(' ');
	const [rawHour, m] = time.split(':').map(Number);
	let h = rawHour;
	if (period === 'AM' && h === 12) h = 0;
	if (period === 'PM' && h !== 12) h += 12;
	return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
