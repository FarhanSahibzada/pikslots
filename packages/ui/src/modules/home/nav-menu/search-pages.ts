import type { Icon } from '@tabler/icons-svelte';
import type { ResolvedPathname } from '$app/types';
import type { UserRole } from '@pikslots/shared';
import { resolve } from '$app/paths';
import { m } from '$lib/paraglide/messages';
import { keywords } from '$lib/i18n/locale';

import Home from '@tabler/icons-svelte/icons/home';
import CalendarCheck from '@tabler/icons-svelte/icons/calendar-check';
import Briefcase from '@tabler/icons-svelte/icons/briefcase';
import UserHeart from '@tabler/icons-svelte/icons/user-heart';
import Cash from '@tabler/icons-svelte/icons/cash';
import Puzzle from '@tabler/icons-svelte/icons/puzzle';
import BuildingStore from '@tabler/icons-svelte/icons/building-store';
import User from '@tabler/icons-svelte/icons/user';
import Users from '@tabler/icons-svelte/icons/users';
import AdjustmentsHorizontal from '@tabler/icons-svelte/icons/adjustments-horizontal';
import CalendarCog from '@tabler/icons-svelte/icons/calendar-cog';
import Bell from '@tabler/icons-svelte/icons/bell';
import Palette from '@tabler/icons-svelte/icons/palette';
import Phone from '@tabler/icons-svelte/icons/phone';
import MapPin from '@tabler/icons-svelte/icons/map-pin';
import Clock from '@tabler/icons-svelte/icons/clock';
import Link from '@tabler/icons-svelte/icons/link';
import Eye from '@tabler/icons-svelte/icons/eye';

export const privilegedRoles: UserRole[] = ['Platform Owner', 'Business Owner', 'Admin'];
export const customerAccess: UserRole[] = ['Platform Owner', 'Business Owner', 'Admin', 'Enhanced'];

export type SearchPage = {
	label: string;
	description: string;
	url: ResolvedPathname;
	icon: Icon;
	group: 'Pages' | 'Settings';
	keywords: string[];
	roles?: UserRole[];
};

// Labels, descriptions and keywords are getters so they are translated when read, not when
// this module is imported
export const searchPages: SearchPage[] = [
	{
		get label() {
			return m.nav_home();
		},
		get description() {
			return m.search_home_description();
		},
		url: resolve('/home'),
		icon: Home,
		group: 'Pages',
		get keywords() {
			return keywords(m.search_home_keywords());
		}
	},
	{
		get label() {
			return m.nav_notifications();
		},
		get description() {
			return m.search_notifications_description();
		},
		url: resolve('/home/notifications'),
		icon: Bell,
		group: 'Pages',
		get keywords() {
			return keywords(m.search_notifications_keywords());
		}
	},
	{
		get label() {
			return m.nav_bookings();
		},
		get description() {
			return m.search_bookings_description();
		},
		url: resolve('/home/bookings'),
		icon: CalendarCheck,
		group: 'Pages',
		get keywords() {
			return keywords(m.search_bookings_keywords());
		}
	},
	{
		get label() {
			return m.nav_services();
		},
		get description() {
			return m.search_services_description();
		},
		url: resolve('/home/services'),
		icon: Briefcase,
		group: 'Pages',
		get keywords() {
			return keywords(m.search_services_keywords());
		}
	},
	{
		get label() {
			return m.nav_customers();
		},
		get description() {
			return m.search_customers_description();
		},
		url: resolve('/home/customers'),
		icon: UserHeart,
		group: 'Pages',
		get keywords() {
			return keywords(m.search_customers_keywords());
		},
		roles: customerAccess
	},
	{
		get label() {
			return m.nav_payments();
		},
		get description() {
			return m.search_payments_description();
		},
		url: resolve('/home/payments'),
		icon: Cash,
		group: 'Pages',
		get keywords() {
			return keywords(m.search_payments_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.nav_integrations();
		},
		get description() {
			return m.search_integrations_description();
		},
		url: resolve('/home/integrations'),
		icon: Puzzle,
		group: 'Pages',
		get keywords() {
			return keywords(m.search_integrations_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_your_brand();
		},
		get description() {
			return m.search_your_brand_description();
		},
		url: resolve('/home/settings/your-brand'),
		icon: BuildingStore,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_your_brand_keywords());
		}
	},
	{
		get label() {
			return m.settings_your_profile();
		},
		get description() {
			return m.search_your_profile_description();
		},
		url: resolve('/home/settings/profile'),
		icon: User,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_your_profile_keywords());
		}
	},
	{
		get label() {
			return m.settings_your_team();
		},
		get description() {
			return m.search_your_team_description();
		},
		url: resolve('/home/settings/team'),
		icon: Users,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_your_team_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_general();
		},
		get description() {
			return m.search_general_description();
		},
		url: resolve('/home/settings/general'),
		icon: AdjustmentsHorizontal,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_general_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_brand_details();
		},
		get description() {
			return m.search_brand_details_description();
		},
		url: resolve('/home/settings/brand/brand-details'),
		icon: BuildingStore,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_brand_details_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_appearance();
		},
		get description() {
			return m.search_appearance_description();
		},
		url: resolve('/home/settings/brand/appearance'),
		icon: Palette,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_appearance_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_contact_details();
		},
		get description() {
			return m.search_contact_details_description();
		},
		url: resolve('/home/settings/brand/contact'),
		icon: Phone,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_contact_details_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_location();
		},
		get description() {
			return m.search_location_description();
		},
		url: resolve('/home/settings/brand/location'),
		icon: MapPin,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_location_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_business_hours();
		},
		get description() {
			return m.search_business_hours_description();
		},
		url: resolve('/home/settings/brand/business-hours'),
		icon: Clock,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_business_hours_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_your_links();
		},
		get description() {
			return m.search_your_links_description();
		},
		url: resolve('/home/settings/brand/links'),
		icon: Link,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_your_links_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_booking_policies();
		},
		get description() {
			return m.search_booking_policies_description();
		},
		url: resolve('/home/settings/booking-preferences/booking-policies'),
		icon: CalendarCog,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_booking_policies_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_booking_setup();
		},
		get description() {
			return m.search_booking_setup_description();
		},
		url: resolve('/home/settings/booking-preferences/booking-setup'),
		icon: CalendarCheck,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_booking_setup_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_customization();
		},
		get description() {
			return m.search_customization_description();
		},
		url: resolve('/home/settings/booking-preferences/customization'),
		icon: Palette,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_customization_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_booking_page_visibility();
		},
		get description() {
			return m.search_booking_page_visibility_description();
		},
		url: resolve('/home/settings/booking-preferences/booking-page-visibility'),
		icon: Eye,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_booking_page_visibility_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_your_notifications();
		},
		get description() {
			return m.search_your_notifications_description();
		},
		url: resolve('/home/settings/notifications/your-notifications'),
		icon: Bell,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_your_notifications_keywords());
		}
	},
	{
		get label() {
			return m.settings_team_notifications();
		},
		get description() {
			return m.search_team_notifications_description();
		},
		url: resolve('/home/settings/notifications/team-notifications'),
		icon: Users,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_team_notifications_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_customer_notifications();
		},
		get description() {
			return m.search_customer_notifications_description();
		},
		url: resolve('/home/settings/notifications/customer-notifications'),
		icon: UserHeart,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_customer_notifications_keywords());
		},
		roles: privilegedRoles
	},
	{
		get label() {
			return m.settings_notification_customization();
		},
		get description() {
			return m.search_notification_customization_description();
		},
		url: resolve('/home/settings/notifications/customization'),
		icon: Palette,
		group: 'Settings',
		get keywords() {
			return keywords(m.search_notification_customization_keywords());
		},
		roles: privilegedRoles
	}
];

export function getSearchPages(role: UserRole | undefined): SearchPage[] {
	if (!role) return [];
	return searchPages.filter((page) => !page.roles || page.roles.includes(role));
}
