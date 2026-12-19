import { m } from '$lib/paraglide/messages';
import type { CustomContactField, CustomContactFieldType } from '@pikslots/shared';
import LetterCase from '@tabler/icons-svelte/icons/letter-case';
import AlignLeft from '@tabler/icons-svelte/icons/align-left';
import Checkbox from '@tabler/icons-svelte/icons/checkbox';
import ToggleRight from '@tabler/icons-svelte/icons/toggle-right';
import Selector from '@tabler/icons-svelte/icons/selector';

/** The field types a business can pick for a custom contact field, in picker order. */
export const CUSTOM_FIELD_TYPES: {
	value: CustomContactFieldType;
	label: () => string;
	icon: typeof LetterCase;
}[] = [
	{ value: 'text', label: m.prefs_field_type_text, icon: LetterCase },
	{ value: 'textarea', label: m.prefs_field_type_textarea, icon: AlignLeft },
	{ value: 'checkbox', label: m.prefs_field_type_checkbox, icon: Checkbox },
	{ value: 'switch', label: m.prefs_field_type_switch, icon: ToggleRight },
	{ value: 'select', label: m.prefs_field_type_select, icon: Selector }
];

export function customFieldType(type: CustomContactFieldType) {
	return CUSTOM_FIELD_TYPES.find((t) => t.value === type) ?? CUSTOM_FIELD_TYPES[0];
}

/**
 * The first reason the custom fields can't be saved, or `null` when they can.
 * Mirrors the API's check, so Save is only offered for fields it will accept.
 */
export function customFieldsProblem(fields: CustomContactField[]): string | null {
	const labels = new Set<string>();
	for (const field of fields) {
		const label = field.label.trim();
		if (label.length === 0) return m.prefs_field_label_missing();
		const key = label.toLowerCase();
		if (labels.has(key)) return m.prefs_field_label_duplicate({ label });
		labels.add(key);

		if (field.type !== 'select') continue;
		const options = (field.options ?? []).map((o) => o.trim());
		if (options.length === 0) return m.prefs_field_needs_option({ label });
		if (options.some((o) => o.length === 0)) return m.prefs_field_option_empty({ label });
		if (new Set(options.map((o) => o.toLowerCase())).size !== options.length)
			return m.prefs_field_option_duplicate({ label });
	}
	return null;
}

/** The field as the API expects it: options only on a select. */
export function toCustomFieldPayload(field: CustomContactField): CustomContactField {
	const { label, enabled, required, type } = field;
	return type === 'select'
		? { label, enabled, required, type, options: [...(field.options ?? [])] }
		: { label, enabled, required, type };
}
