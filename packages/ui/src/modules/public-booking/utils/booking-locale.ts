import {
	baseLocale,
	getLocale,
	isLocale,
	overwriteGetLocale,
	type Locale
} from '$lib/paraglide/runtime';
import { intlLocale } from '$lib/i18n/locale';
import { fromHHmm, timeLabel, type WeekdayKey, WEEKDAYS } from '$utils/working-hours';

// The app's own way of resolving the locale (saved choice, then browser language)
const resolveAppLocale = getLocale;

/**
 * Shows the booking page in the business's booking page language
 * (`bookingCustomization.language`), whatever the visitor's browser or a previously saved
 * app language says. Nothing is persisted: it only lasts while the booking page is open.
 */
export function useBookingLanguage(language: string): Locale {
	const locale: Locale = isLocale(language) ? language : baseLocale;
	overwriteGetLocale(() => locale);
	document.documentElement.lang = locale;
	return locale;
}

/** Hands locale resolution back to the app when the booking page is left */
export function resetBookingLanguage(): void {
	overwriteGetLocale(resolveAppLocale);
	document.documentElement.lang = getLocale();
}

/** '09:00' -> '9 AM' / '9:30 AM' in English, the local clock format ("09:00") otherwise */
export function hourLabel(hhmm: string): string {
	if (getLocale() === 'en') return fromHHmm(hhmm).replace(':00 ', ' ');
	return timeLabel(fromHHmm(hhmm));
}

/** Short weekday name ("Wed", "ср") in the booking page language */
export function shortWeekdayLabel(key: WeekdayKey): string {
	// 1 Jan 2024 is a Monday
	const date = new Date(Date.UTC(2024, 0, 1 + WEEKDAYS.indexOf(key)));
	return new Intl.DateTimeFormat(intlLocale(), { weekday: 'short', timeZone: 'UTC' }).format(date);
}

const UNITS: Record<string, string> = {
	minutes: 'minute',
	hours: 'hour',
	days: 'day',
	weeks: 'week',
	months: 'month'
};

/** "2 hours" / "2 часа" for a stored `{ value, unit }` period; empty when there is no real period */
export function periodLabel(value: number | undefined, unit: string | undefined): string {
	const intlUnit = unit ? UNITS[unit] : undefined;
	if (!intlUnit || !value) return '';
	return new Intl.NumberFormat(intlLocale(), {
		style: 'unit',
		unit: intlUnit,
		unitDisplay: 'long'
	}).format(value);
}
