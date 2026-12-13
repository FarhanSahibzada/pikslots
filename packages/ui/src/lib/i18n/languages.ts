import { SUPPORTED_LANGUAGES, type SupportedLanguage } from '@pikslots/shared';
import { m } from '$lib/paraglide/messages';
import { getLocale } from '$lib/paraglide/runtime';

/** Languages offered when creating a business, each shown under its own name */
export const LANGUAGE_OPTIONS: { value: SupportedLanguage; label: string }[] = [
	{
		value: 'en',
		get label() {
			return m.language_native_en();
		}
	},
	{
		value: 'ru',
		get label() {
			return m.language_native_ru();
		}
	}
];

/** The language the form is being read in, offered as the default choice */
export function currentLanguage(): SupportedLanguage {
	const locale = getLocale();
	return (SUPPORTED_LANGUAGES as readonly string[]).includes(locale)
		? (locale as SupportedLanguage)
		: 'en';
}
