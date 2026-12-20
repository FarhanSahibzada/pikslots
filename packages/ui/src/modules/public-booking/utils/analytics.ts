/**
 * Umami analytics on the public booking page, with the business's own Umami website
 * (Integrations → Umami analytics). The API only sends a website ID and script when
 * analytics are on and the script is on a host the platform allows.
 *
 * Umami records page views by itself, including moves between the business page,
 * `/{username}` and `/class/{classId}`. These events are added on top:
 *
 *   booking_start            the booking flow opens             { from }
 *   service_selected         a service is picked                { service }
 *   team_member_selected     a team member, or "any", is picked { choice }
 *   time_selected            a date and time are picked         { service }
 *   booking_completed        an appointment is booked           { service, revenue?, currency? }
 *   booking_failed           booking an appointment failed      { service }
 *   class_session_selected   a class session is picked          { class }
 *   class_booking_completed  a class seat is booked             { class, revenue?, currency? }
 *   class_booking_failed     booking a class seat failed        { class, reason? }
 *
 * `from` is "service", "team_member", "book_button" or "class". `revenue` and `currency`
 * feed Umami's revenue report and are left out for free bookings.
 *
 * Nothing about the customer is sent: no names, emails, phone numbers or answers. The
 * script loads in every build, dev included, whenever the business has a website set,
 * so point a local business at a separate dev website in Umami. Every call is a no-op
 * while the script is missing (not configured, or blocked by the visitor).
 */

type EventData = Record<string, string | number | boolean>;

declare global {
	interface Window {
		umami?: {
			track: (event: string, data?: EventData) => void;
		};
	}
}

interface UmamiSettings {
	websiteId: string;
	scriptUrl: string;
}

/** A tenant host only ever shows one business, so the script is added once per page load. */
let loadedWebsiteId: string | null = null;

export function loadUmami(umami: UmamiSettings | undefined): void {
	if (typeof document === 'undefined') return;
	if (!umami?.websiteId || !umami.scriptUrl || loadedWebsiteId) return;

	try {
		if (new URL(umami.scriptUrl).protocol !== 'https:') return;
	} catch {
		return;
	}

	const script = document.createElement('script');
	script.defer = true;
	script.src = umami.scriptUrl;
	script.dataset.websiteId = umami.websiteId;
	document.head.appendChild(script);
	loadedWebsiteId = umami.websiteId;
}

export function track(event: string, data?: EventData): void {
	try {
		window.umami?.track(event, data);
	} catch {
		// Analytics must never break a booking.
	}
}

/** `revenue` and `currency` for Umami's revenue report, or nothing for a free booking. */
export function revenueOf(cost: number, currency: string): EventData {
	return cost > 0 ? { revenue: cost, currency } : {};
}
