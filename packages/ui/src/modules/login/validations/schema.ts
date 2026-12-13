import z from 'zod';
import { m } from '$lib/paraglide/messages';

export const LoginUserFormSchema = z.object({
	userNameOrEmail: z.string().min(1, { error: () => m.login_username_required() }),
	password: z.string().min(8, { error: () => m.login_password_min() })
});
