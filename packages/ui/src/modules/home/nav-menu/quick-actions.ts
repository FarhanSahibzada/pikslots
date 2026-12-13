import CalendarPlus from '@tabler/icons-svelte/icons/calendar-plus';
import UsersPlus from '@tabler/icons-svelte/icons/users-plus';
import Briefcase from '@tabler/icons-svelte/icons/briefcase';
import UserPlus from '@tabler/icons-svelte/icons/user-plus';
import School from '@tabler/icons-svelte/icons/school';
import type { Icon } from '@tabler/icons-svelte';
import type { UserRole } from '@pikslots/shared';
import { privilegedRoles } from './search-pages';
import { m } from '$lib/paraglide/messages';

/**
 * Shortcuts shown in the header "+" menu and on the home welcome banner.
 * Labels are getters so they are translated when read, not when this module is imported.
 */
export const quickActions: { label: string; icon: Icon; href: string; roles?: UserRole[] }[] = [
	{
		get label() {
			return m.quick_new_booking();
		},
		icon: CalendarPlus,
		href: '/home/bookings?create=true'
	},
	{
		get label() {
			return m.quick_add_team_member();
		},
		icon: UsersPlus,
		href: '/home/settings/team?invite=true',
		roles: privilegedRoles
	},
	{
		get label() {
			return m.quick_create_service();
		},
		icon: Briefcase,
		href: '/home/services/new',
		roles: privilegedRoles
	},
	{
		get label() {
			return m.quick_add_customer();
		},
		icon: UserPlus,
		href: '/home/customers?add=true',
		roles: privilegedRoles
	},
	{
		get label() {
			return m.quick_create_class();
		},
		icon: School,
		href: '/home/services/classes/new',
		roles: privilegedRoles
	}
];
