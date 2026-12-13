import { baseLocale, getLocale, isLocale, setLocale } from '$lib/paraglide/runtime';

/**
 * Applies the business's app language (`locationDetails.language`).
 *
 * The locale is cached in localStorage by Paraglide, so a returning user gets the right
 * language on first paint. When the business turns out to use a different language, the
 * locale is switched and the page reloads once so every message re-renders.
 */
export function syncLocaleWithBusiness(language: string): void {
	const next = isLocale(language) ? language : baseLocale;
	if (next !== getLocale()) setLocale(next);
}

/**
 * Locale tag for `Intl` / `toLocale*String` calls. English keeps the regional variant the
 * call site was written for (`en-GB` for day-first dates), other locales use the app locale.
 */
export function intlLocale(english: 'en-US' | 'en-GB' = 'en-US'): string {
	const locale = getLocale();
	return locale === 'en' ? english : locale;
}

/** Splits a translated, comma-separated keyword message into search keywords */
export function keywords(message: string): string[] {
	return message
		.split(',')
		.map((keyword) => keyword.trim())
		.filter(Boolean);
}

/**
 * Splits a message around one of its parameters so the value can be rendered as its own
 * element (e.g. bold) without `{@html}`: `const [before, after] = splitAround((email) => m.x({ email }))`.
 */
export function splitAround(message: (placeholder: string) => string): [string, string] {
	const placeholder = '\uE000';
	const [before, after = ''] = message(placeholder).split(placeholder);
	return [before, after];
}

/** Formats a UTC ISO timestamp for display in the given timezone, in the app locale */
export function formatInTimeZone(
	iso: string,
	timeZone: string,
	options: Intl.DateTimeFormatOptions,
	english: 'en-US' | 'en-GB' = 'en-US'
): string {
	return new Intl.DateTimeFormat(intlLocale(english), { ...options, timeZone }).format(
		new Date(iso)
	);
}
