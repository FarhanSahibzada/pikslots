import z from 'zod';
import { m } from '$lib/paraglide/messages';

export const SetPasswordFormSchema = z
	.object({
		newPassword: z.string().min(8, { error: () => m.auth_password_min() }),
		retypeNewPassword: z.string().min(1, { error: () => m.auth_confirm_password_required() })
	})
	.refine((data) => data.newPassword === data.retypeNewPassword, {
		error: () => m.auth_passwords_mismatch(),
		path: ['retypeNewPassword']
	});

export const OtpFormSchema = z.object({
	otp: z.string().length(6, { error: () => m.auth_otp_length() })
});
