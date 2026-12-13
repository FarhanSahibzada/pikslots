import z from 'zod';
import { m } from '$lib/paraglide/messages';

export const CreateBookingSchema = z
	.object({
		serviceId: z.string().min(1, { error: () => m.bookings_validation_service() }),
		classId: z.string().default(''),
		customerId: z.string().min(1, { error: () => m.bookings_validation_customer() }),
		startTime: z.string().min(1, { error: () => m.bookings_validation_start() }),
		endTime: z.string().min(1, { error: () => m.bookings_validation_end() }),
		label: z
			.string()
			.max(50, { error: () => m.bookings_validation_label_length() })
			.optional()
			.or(z.literal(''))
	})
	.refine((data) => data.endTime > data.startTime, {
		error: () => m.bookings_validation_end_after_start(),
		path: ['endTime']
	});

export type CreateBookingSchemaType = z.infer<typeof CreateBookingSchema>;
