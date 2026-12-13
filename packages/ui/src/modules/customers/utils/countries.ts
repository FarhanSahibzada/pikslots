import { getLocale } from '$lib/paraglide/runtime';

/** Countries a customer can be assigned to. The English name is what gets stored; the code is only used to translate it for display. */
const COUNTRY_CODES: Record<string, string> = {
	Afghanistan: 'AF',
	Albania: 'AL',
	Algeria: 'DZ',
	Argentina: 'AR',
	Australia: 'AU',
	Austria: 'AT',
	Bangladesh: 'BD',
	Belgium: 'BE',
	Brazil: 'BR',
	Canada: 'CA',
	China: 'CN',
	Denmark: 'DK',
	Egypt: 'EG',
	Ethiopia: 'ET',
	Finland: 'FI',
	France: 'FR',
	Germany: 'DE',
	Ghana: 'GH',
	Greece: 'GR',
	Hungary: 'HU',
	India: 'IN',
	Indonesia: 'ID',
	Iran: 'IR',
	Iraq: 'IQ',
	Ireland: 'IE',
	Israel: 'IL',
	Italy: 'IT',
	Japan: 'JP',
	Jordan: 'JO',
	Kenya: 'KE',
	Malaysia: 'MY',
	Mexico: 'MX',
	Morocco: 'MA',
	Netherlands: 'NL',
	'New Zealand': 'NZ',
	Nigeria: 'NG',
	Norway: 'NO',
	Pakistan: 'PK',
	Philippines: 'PH',
	Poland: 'PL',
	Portugal: 'PT',
	Qatar: 'QA',
	Romania: 'RO',
	Russia: 'RU',
	'Saudi Arabia': 'SA',
	Singapore: 'SG',
	'South Africa': 'ZA',
	'South Korea': 'KR',
	Spain: 'ES',
	Sweden: 'SE',
	Switzerland: 'CH',
	Thailand: 'TH',
	Turkey: 'TR',
	Ukraine: 'UA',
	'United Arab Emirates': 'AE',
	'United Kingdom': 'GB',
	'United States': 'US',
	Vietnam: 'VN'
};

export const COUNTRIES = Object.keys(COUNTRY_CODES);

/** Display name of a stored (English) country name in the app language */
export function countryLabel(country: string | null | undefined): string {
	if (!country) return '';
	const locale = getLocale();
	const code = COUNTRY_CODES[country];
	if (locale === 'en' || !code) return country;
	return new Intl.DisplayNames(locale, { type: 'region' }).of(code) ?? country;
}

/** Stored country names, ordered alphabetically by their display name in the app language */
export function sortedCountries(): string[] {
	const collator = new Intl.Collator(getLocale());
	return [...COUNTRIES].sort((a, b) => collator.compare(countryLabel(a), countryLabel(b)));
}
