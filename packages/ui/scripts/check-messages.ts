/**
 * Guards the translation files: every locale must define exactly the keys of the base
 * locale, with the same `{placeholders}`. Run with `bun scripts/check-messages.ts`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Message = string | unknown[];

const dir = join(import.meta.dir, '..');
const settings = JSON.parse(readFileSync(join(dir, 'project.inlang/settings.json'), 'utf8')) as {
	baseLocale: string;
	locales: string[];
};

function load(locale: string): Record<string, Message> {
	const messages = JSON.parse(readFileSync(join(dir, `messages/${locale}.json`), 'utf8'));
	delete messages.$schema;
	return messages;
}

/** Placeholder names used by a message, across all of its plural variants */
function placeholders(message: Message): string[] {
	const names = new Set<string>();
	for (const match of JSON.stringify(message).matchAll(/\{([a-zA-Z_][a-zA-Z0-9_]*)\}/g)) {
		names.add(match[1]);
	}
	return [...names].sort();
}

const base = load(settings.baseLocale);
const problems: string[] = [];

for (const locale of settings.locales.filter((l) => l !== settings.baseLocale)) {
	const messages = load(locale);

	for (const key of Object.keys(base)) {
		if (!(key in messages)) {
			problems.push(`${locale}: missing "${key}"`);
			continue;
		}
		if (typeof messages[key] === 'string' && !messages[key].trim()) {
			problems.push(`${locale}: "${key}" is empty`);
		}
		const expected = placeholders(base[key]).join(', ');
		const actual = placeholders(messages[key]).join(', ');
		if (expected !== actual) {
			problems.push(
				`${locale}: "${key}" uses {${actual}} but ${settings.baseLocale} uses {${expected}}`
			);
		}
	}

	for (const key of Object.keys(messages)) {
		if (!(key in base))
			problems.push(`${locale}: "${key}" does not exist in ${settings.baseLocale}`);
	}
}

if (problems.length > 0) {
	console.error(`Translation check failed (${problems.length}):\n  ${problems.join('\n  ')}`);
	process.exit(1);
}

console.log(
	`Translations OK: ${Object.keys(base).length} messages in ${settings.locales.join(', ')}`
);
