<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import type { CustomFieldAnswer } from '@pikslots/shared';

	let {
		answers,
		class: className = ''
	}: {
		/** As saved on the booking: each answer carries the field's label and type at booking time. */
		answers: CustomFieldAnswer[];
		class?: string;
	} = $props();

	function formatAnswer(answer: CustomFieldAnswer): string {
		if (answer.type === 'checkbox' || answer.type === 'switch') {
			return answer.value === 'true' ? m.custom_field_answer_yes() : m.custom_field_answer_no();
		}
		return answer.value;
	}
</script>

<dl class="flex flex-col gap-2 {className}">
	{#each answers as answer, i (i)}
		<div class="flex flex-col gap-0.5">
			<dt class="text-xs text-muted-foreground">{answer.label}</dt>
			<dd class="text-sm break-words whitespace-pre-line">{formatAnswer(answer)}</dd>
		</div>
	{/each}
</dl>
