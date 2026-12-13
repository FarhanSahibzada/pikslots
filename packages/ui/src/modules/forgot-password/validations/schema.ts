import z from 'zod';
import { m } from '$lib/paraglide/messages';

export const EmailFormSchema = z.object({
	email: z.string().email({ error: () => m.auth_email_invalid() })
});

export { OtpFormSchema, SetPasswordFormSchema } from '../../user-invite/validations/schema';
