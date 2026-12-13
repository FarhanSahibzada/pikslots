import { m } from '$lib/paraglide/messages';

/** Display names of audit log actions. Unknown (newer) actions fall back to a readable form of the key. */
const ACTION_LABELS: Record<string, () => string> = {
	'audit.log.user.login': () => m.log_action_user_login(),
	'audit.log.user.logout': () => m.log_action_user_logout(),
	'audit.log.user.working.hours.updated': () => m.log_action_user_working_hours_updated(),
	'audit.log.user.unbanned': () => m.log_action_user_unbanned(),
	'audit.log.user.switch.business': () => m.log_action_user_switch_business(),
	'audit.log.user.profile.updated': () => m.log_action_user_profile_updated(),
	'audit.log.user.password.reset': () => m.log_action_user_password_reset(),
	'audit.log.user.password.reset.requested': () => m.log_action_user_password_reset_requested(),
	'audit.log.user.notification.preferences.updated': () =>
		m.log_action_user_notification_preferences_updated(),
	'audit.log.user.invited': () => m.log_action_user_invited(),
	'audit.log.user.invite.resent': () => m.log_action_user_invite_resent(),
	'audit.log.user.invite.otp.requested': () => m.log_action_user_invite_otp_requested(),
	'audit.log.user.invite.accepted': () => m.log_action_user_invite_accepted(),
	'audit.log.user.deleted': () => m.log_action_user_deleted(),
	'audit.log.user.banned': () => m.log_action_user_banned(),
	'audit.log.timeoff.updated': () => m.log_action_timeoff_updated(),
	'audit.log.timeoff.deleted': () => m.log_action_timeoff_deleted(),
	'audit.log.timeoff.created': () => m.log_action_timeoff_created(),
	'audit.log.service.user.unassigned': () => m.log_action_service_user_unassigned(),
	'audit.log.service.user.assigned': () => m.log_action_service_user_assigned(),
	'audit.log.service.updated': () => m.log_action_service_updated(),
	'audit.log.service.deleted': () => m.log_action_service_deleted(),
	'audit.log.service.created': () => m.log_action_service_created(),
	'audit.log.customer.updated': () => m.log_action_customer_updated(),
	'audit.log.customer.deleted': () => m.log_action_customer_deleted(),
	'audit.log.customer.created': () => m.log_action_customer_created(),
	'audit.log.class.updated': () => m.log_action_class_updated(),
	'audit.log.class.deleted': () => m.log_action_class_deleted(),
	'audit.log.class.created': () => m.log_action_class_created(),
	'audit.log.business.visibility.updated': () => m.log_action_business_visibility_updated(),
	'audit.log.business.team.notifications.updated': () =>
		m.log_action_business_team_notifications_updated(),
	'audit.log.business.registered': () => m.log_action_business_registered(),
	'audit.log.business.notification.customization.updated': () =>
		m.log_action_business_notification_customization_updated(),
	'audit.log.business.location.updated': () => m.log_action_business_location_updated(),
	'audit.log.business.links.updated': () => m.log_action_business_links_updated(),
	'audit.log.business.hours.updated': () => m.log_action_business_hours_updated(),
	'audit.log.business.general.updated': () => m.log_action_business_general_updated(),
	'audit.log.business.gallery.updated': () => m.log_action_business_gallery_updated(),
	'audit.log.business.customer.notifications.updated': () =>
		m.log_action_business_customer_notifications_updated(),
	'audit.log.business.contact.details.updated': () =>
		m.log_action_business_contact_details_updated(),
	'audit.log.business.brand.images.updated': () => m.log_action_business_brand_images_updated(),
	'audit.log.business.brand.details.updated': () => m.log_action_business_brand_details_updated(),
	'audit.log.business.booking.setup.updated': () => m.log_action_business_booking_setup_updated(),
	'audit.log.business.booking.policies.updated': () =>
		m.log_action_business_booking_policies_updated(),
	'audit.log.business.booking.customization.updated': () =>
		m.log_action_business_booking_customization_updated(),
	'audit.log.business.appearance.updated': () => m.log_action_business_appearance_updated(),
	'audit.log.booking.updated': () => m.log_action_booking_updated(),
	'audit.log.booking.deleted': () => m.log_action_booking_deleted(),
	'audit.log.booking.created': () => m.log_action_booking_created()
};

const ENTITY_LABELS: Record<string, () => string> = {
	booking: () => m.log_entity_booking(),
	'business-settings': () => m.log_entity_business_settings(),
	business: () => m.log_entity_business(),
	class: () => m.log_entity_class(),
	customer: () => m.log_entity_customer(),
	service: () => m.log_entity_service(),
	timeoff: () => m.log_entity_timeoff(),
	user: () => m.log_entity_user()
};

/** "audit.log.booking.created" -> "Booking Created" */
function humanize(action: string): string {
	return action
		.replace(/^audit\.log\./, '')
		.split('.')
		.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
		.join(' ');
}

export function actionLabel(action: string): string {
	return ACTION_LABELS[action]?.() ?? humanize(action);
}

export function entityTypeLabel(type: string): string {
	return ENTITY_LABELS[type]?.() ?? type.charAt(0).toUpperCase() + type.slice(1);
}
