import { m } from '$lib/paraglide/messages';

const ROLE_LABELS: Record<string, () => string> = {
	'Platform Owner': () => m.role_platform_owner(),
	'Business Owner': () => m.role_business_owner(),
	Admin: () => m.role_admin(),
	Enhanced: () => m.role_enhanced(),
	Standard: () => m.role_standard()
};

/** Display name of a user role. The role value itself stays in English, as the API stores it. */
export function roleLabel(role: string | null | undefined): string {
	if (!role) return '';
	return ROLE_LABELS[role]?.() ?? role;
}
