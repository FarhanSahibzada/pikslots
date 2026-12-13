import { m } from '$lib/paraglide/messages';

/** Brand panel surface: bright indigo in light mode, a dark gradient in dark mode. Pair with BrandBackdrop. */
export const brandSurfaceClass =
	'relative overflow-hidden bg-primary text-primary-foreground dark:bg-linear-to-br dark:from-card dark:via-background dark:to-background';

// Getters, so the quotes are translated when read rather than when this module is imported
export const timeQuotes: { text: string; author: string }[] = [
	{
		get text() {
			return m.quote_penn_text();
		},
		get author() {
			return m.quote_penn_author();
		}
	},
	{
		get text() {
			return m.quote_covey_text();
		},
		get author() {
			return m.quote_covey_author();
		}
	},
	{
		get text() {
			return m.quote_franklin_text();
		},
		get author() {
			return m.quote_franklin_author();
		}
	},
	{
		get text() {
			return m.quote_drucker_text();
		},
		get author() {
			return m.quote_drucker_author();
		}
	},
	{
		get text() {
			return m.quote_altshuler_text();
		},
		get author() {
			return m.quote_altshuler_author();
		}
	},
	{
		get text() {
			return m.quote_levenson_text();
		},
		get author() {
			return m.quote_levenson_author();
		}
	}
];
