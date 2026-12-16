import type { BusinessHours } from '@pikslots/shared';
import { WEEKDAYS, type WeekdayKey } from '$utils/working-hours';
import { m } from '$lib/paraglide/messages';
import { intlLocale } from '$lib/i18n/locale';
import { hourLabel, shortWeekdayLabel } from './booking-locale';

export interface BusinessHoursStatus {
	isOpenNow: boolean;
	/** When that changes next, e.g. "Closes 5 PM" or "Opens 9 AM Thu"; null if never open */
	nextChange: string | null;
}

function toMinutes(hhmm: string): number {
	const [h, m] = hhmm.split(':').map(Number);
	return h * 60 + m;
}

/** Returns the current weekday key and minutes-since-midnight in the given IANA timezone. */
export function getNowInTimezone(
	timeZone: string,
	now: Date = new Date()
): { weekday: WeekdayKey; minutesSinceMidnight: number } {
	const parts = new Intl.DateTimeFormat('en-US', {
		timeZone,
		weekday: 'long',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23'
	}).formatToParts(now);

	const weekday = parts.find((p) => p.type === 'weekday')!.value.toLowerCase() as WeekdayKey;
	const hour = Number(parts.find((p) => p.type === 'hour')!.value);
	const minute = Number(parts.find((p) => p.type === 'minute')!.value);

	return { weekday, minutesSinceMidnight: hour * 60 + minute };
}

export function getTodayKey(timeZone: string, now: Date = new Date()): WeekdayKey {
	return getNowInTimezone(timeZone, now).weekday;
}

export function getTimezoneLongName(
	timeZone: string,
	now: Date = new Date(),
	/** Defaults to the current locale; the settings preview passes the booking page language */
	locale: string = intlLocale()
): string {
	const parts = new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : locale, {
		timeZone,
		timeZoneName: 'long'
	}).formatToParts(now);
	return parts.find((p) => p.type === 'timeZoneName')?.value ?? timeZone;
}

/**
 * Whether the business is open right now, and when that next changes
 * ("Closes 5 PM" while open, "Opens 9 AM Wed" while closed).
 */
export function getBusinessHoursStatus(
	businessHours: BusinessHours,
	timeZone: string,
	now: Date = new Date()
): BusinessHoursStatus {
	const { weekday: todayKey, minutesSinceMidnight } = getNowInTimezone(timeZone, now);
	const todayIndex = WEEKDAYS.indexOf(todayKey);

	const today = businessHours[todayKey];
	if (
		today.enabled &&
		minutesSinceMidnight >= toMinutes(today.openTime) &&
		minutesSinceMidnight < toMinutes(today.closeTime)
	) {
		return {
			isOpenNow: true,
			nextChange: m.public_status_closes_at({ time: hourLabel(today.closeTime) })
		};
	}

	// Walk forward (today included, for a later opening time today) to find the next open slot.
	for (let offset = 0; offset < 7; offset++) {
		const dayKey = WEEKDAYS[(todayIndex + offset) % 7];
		const day = businessHours[dayKey];
		if (!day.enabled) continue;

		const isLaterToday = offset === 0 && toMinutes(day.openTime) > minutesSinceMidnight;
		if (offset === 0 && !isLaterToday) continue;

		return {
			isOpenNow: false,
			nextChange: m.public_status_opens_at({
				time: hourLabel(day.openTime),
				day: shortWeekdayLabel(dayKey)
			})
		};
	}

	return { isOpenNow: false, nextChange: null };
}
