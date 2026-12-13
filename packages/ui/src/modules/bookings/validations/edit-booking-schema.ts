import z from 'zod';
import { m } from '$lib/paraglide/messages';

export const EditBookingSchema = z
	.object({
		serviceId: z.string().min(1, { error: () => m.bookings_validation_service() }),
		customerId: z.string().min(1, { error: () => m.bookings_validation_customer() }),
		startTime: z.string().min(1, { error: () => m.bookings_validation_start() }),
		endTime: z.string().min(1, { error: () => m.bookings_validation_end() })
	})
	.refine((data) => data.endTime > data.startTime, {
		error: () => m.bookings_validation_end_after_start(),
		path: ['endTime']
	});

export type EditBookingSchemaType = z.infer<typeof EditBookingSchema>;
