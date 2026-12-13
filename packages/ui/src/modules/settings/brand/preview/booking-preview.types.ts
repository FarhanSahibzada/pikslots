import type { BrandButtonShape, BrandTheme, BusinessIndustry } from '@pikslots/shared';
import type { BusinessModel } from '../../../api/business/models/business-model';
import { DAYS, fromHHmm, weekdayLabel, type WeekdayKey } from '$utils/working-hours';
import { m } from '$lib/paraglide/messages';
import { baseLocale, isLocale, type Locale } from '$lib/paraglide/runtime';
import {
	getTimezoneLongName,
	getTodayKey
} from '../../../public-booking/utils/business-hours-status';

export type PreviewDevice = 'tablet' | 'desktop';

export type PreviewLink = { label: string; url: string };

export type PreviewDayHours = {
	key: WeekdayKey;
	label: string;
	enabled: boolean;
	/** 12h labels, e.g. "9:00 AM". */
	open: string;
	close: string;
};

export type BookingPreviewData = {
	name: string;
	slug: string;
	about: string;
	industryLabel: string;
	bannerUrl: string | null;
	logoUrl: string | null;
	brandColor: string;
	buttonShape: BrandButtonShape;
	theme: BrandTheme;
	galleryUrls: string[];
	primaryEmail: string;
	primaryPhone: string;
	locationLine: string;
	links: PreviewLink[];
	weekHours: PreviewDayHours[];
	timeZone: string;
	/** Booking page language (`bookingCustomization.language`) */
	language: string;
};

const INDUSTRY_LABELS: Record<BusinessIndustry, (options: { locale: Locale }) => string> = {
	salon_and_beauty: (o) => m.brand_industry_salon_and_beauty({}, o),
	health_and_wellness: (o) => m.brand_industry_health_and_wellness({}, o),
	fitness: (o) => m.brand_industry_fitness({}, o),
	medical: (o) => m.brand_industry_medical({}, o),
	education: (o) => m.brand_industry_education({}, o),
	legal: (o) => m.brand_industry_legal({}, o),
	financial: (o) => m.brand_industry_financial({}, o),
	hospitality: (o) => m.brand_industry_hospitality({}, o),
	retail: (o) => m.brand_industry_retail({}, o),
	other: (o) => m.brand_industry_other({}, o)
};

/** The preview mirrors the booking page, so it speaks the booking page language, not the app's */
export function previewLocale(language: string | undefined): Locale {
	return language && isLocale(language) ? language : baseLocale;
}

/** Industry name in the booking page language */
export function industryLabel(industry: string, language: string | undefined): string {
	const label = INDUSTRY_LABELS[industry as BusinessIndustry] ?? INDUSTRY_LABELS.other;
	return label({ locale: previewLocale(language) });
}

export function formatLocationLine(parts: {
	address: string;
	city: string;
	state: string;
	zip: string;
	country: string;
}): string {
	return [parts.address, parts.city, parts.state, parts.zip, parts.country]
		.filter(Boolean)
		.join(', ');
}

export function formatPhone(countryCode: string, number: string): string {
	return number ? `${countryCode} ${number}`.trim() : '';
}

/** Today's weekday in the business timezone, falling back to the browser's day. */
export function todayKeyIn(timeZone: string): WeekdayKey {
	try {
		if (timeZone) return getTodayKey(timeZone);
	} catch {
		// invalid or unsupported timezone
	}
	return DAYS[(new Date().getDay() + 6) % 7].key;
}

export function timeZoneLabel(timeZone: string, locale: Locale): string {
	try {
		return timeZone ? getTimezoneLongName(timeZone, new Date(), locale) : '';
	} catch {
		return timeZone;
	}
}

export function businessToPreview(business: BusinessModel | null): BookingPreviewData {
	if (!business) {
		return {
			name: '',
			slug: '',
			about: '',
			industryLabel: '',
			bannerUrl: null,
			logoUrl: null,
			brandColor: '#1a1a1a',
			buttonShape: 'pill',
			theme: 'light',
			galleryUrls: [],
			primaryEmail: '',
			primaryPhone: '',
			locationLine: '',
			links: [],
			weekHours: [],
			timeZone: '',
			language: baseLocale
		};
	}

	const language = business.bookingCustomization.language;

	return {
		name: business.name,
		slug: business.slug,
		about: business.about,
		industryLabel: industryLabel(business.industry, language),
		bannerUrl: business.brandDetail.bannerImageUrl || null,
		logoUrl: business.brandDetail.brandLogoUrl || null,
		brandColor: business.brandAppearanceDetails.brandColor,
		buttonShape: business.brandAppearanceDetails.brandButtonShape,
		theme: business.brandAppearanceDetails.theme,
		galleryUrls: business.brandAppearanceDetails.gallaryPhotosUrls,
		primaryEmail: business.contactDetails.primaryEmail,
		primaryPhone: formatPhone(
			business.contactDetails.primaryPhone.countryCode,
			business.contactDetails.primaryPhone.number
		),
		locationLine: formatLocationLine(business.locationDetails),
		links: Object.entries(business.businessLinks ?? {})
			.filter(([, url]) => !!url)
			.map(([label, url]) => ({ label, url })),
		weekHours: business.businessHours
			? DAYS.map(({ key }) => ({
					key,
					label: weekdayLabel(key, previewLocale(language)),
					enabled: business.businessHours[key].enabled,
					open: fromHHmm(business.businessHours[key].openTime),
					close: fromHHmm(business.businessHours[key].closeTime)
				}))
			: [],
		timeZone: business.locationDetails.timeZone,
		language
	};
}
