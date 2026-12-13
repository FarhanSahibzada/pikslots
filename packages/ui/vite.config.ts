import tailwindcss from '@tailwindcss/vite';
import { sveltekit } from '@sveltejs/kit/vite';
import { paraglideVitePlugin } from '@inlang/paraglide-js';
import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit(),
		paraglideVitePlugin({
			project: './project.inlang',
			outdir: './src/lib/paraglide',
			// Same layout in dev, build and the `i18n:compile` CLI, so running `check` or `build`
			// next to a dev server does not swap the generated files under it.
			outputStructure: 'message-modules',
			// The app language comes from the business (see $lib/i18n/locale.ts) and is cached in
			// localStorage; before login the browser language is used.
			strategy: ['localStorage', 'preferredLanguage', 'baseLocale']
		})
	],
	envDir: resolve(__dirname, '../../'),
	server: {
		// Allow any *.localhost subdomain (e.g. afaq.localhost, app.localhost) for local
		// tenant-subdomain testing — browsers resolve these to 127.0.0.1 automatically.
		allowedHosts: ['.localhost']
	}
});
