<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import { intlLocale, splitAround } from '$lib/i18n/locale';
	import { Button } from '$lib/components/ui/button/index.js';
	import { Switch } from '$lib/components/ui/switch/index.js';
	import InfoCircle from '@tabler/icons-svelte/icons/info-circle';
	import Plus from '@tabler/icons-svelte/icons/plus';

	let acceptPayments = $state(false);
	let requireFullPayment = $state(false);

	const providerList = new Intl.ListFormat(intlLocale('en-GB'), { type: 'disjunction' }).format([
		'Square',
		'Stripe',
		'PayPal',
		'LawPay'
	]);
	const connectFirst = splitAround((providers) => m.payments_connect_first({ providers }));
	const verify = splitAround((link) => m.payments_verify({ link }));
</script>

<div class="flex flex-col">
	<!-- Page header -->
	<div class="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6">
		<h1 class="text-base font-semibold">{m.payments_title()}</h1>
		<Button>{m.common_save()}</Button>
	</div>

	<div class="flex w-full max-w-3xl flex-col gap-6 px-4 py-4 sm:px-6">
		<!-- Booking Page payments -->
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-0.5">
				<h2 class="text-sm font-semibold">{m.payments_booking_page_title()}</h2>
				<span class="text-xs text-muted-foreground">{m.payments_booking_page_subtitle()}</span>
			</div>

			<div class="flex items-start gap-2 text-xs text-muted-foreground">
				<InfoCircle size={15} class="mt-0.5 shrink-0" />
				<p>
					{connectFirst[0]}<strong class="font-medium text-foreground">{providerList}</strong
					>{connectFirst[1]}
				</p>
			</div>

			<div class="flex flex-col gap-3">
				<div class="flex items-start gap-3">
					<Switch bind:checked={acceptPayments} disabled class="mt-0.5 opacity-40" />
					<div class="flex flex-col gap-0.5">
						<span class="text-xs text-muted-foreground">{m.payments_accept()}</span>
						<span class="text-xs text-muted-foreground">{m.payments_accept_hint()}</span>
					</div>
				</div>

				<div class="flex items-start gap-3">
					<Switch bind:checked={requireFullPayment} disabled class="mt-0.5 opacity-40" />
					<div class="flex flex-col gap-0.5">
						<span class="text-xs text-muted-foreground">{m.payments_require_full()}</span>
						<span class="text-xs text-muted-foreground">{m.payments_require_full_hint()}</span>
					</div>
				</div>
			</div>
		</div>

		<!-- Charges and reductions -->
		<div class="flex flex-col gap-3">
			<div class="flex flex-col gap-0.5">
				<span class="text-xs font-medium">{m.payments_charges()}</span>
				<span class="text-xs text-muted-foreground">{m.payments_charges_hint()}</span>
			</div>

			<Button variant="outline" class="w-fit gap-1.5 text-xs">
				<Plus size={14} />
				{m.payments_add_charge()}
			</Button>

			<div class="flex items-start gap-2 text-xs text-muted-foreground">
				<InfoCircle size={15} class="mt-0.5 shrink-0" />
				<p>
					{verify[0]}
					<button type="button" class="font-medium text-foreground underline underline-offset-2">
						{m.payments_verify_link()}</button
					>{verify[1]}
				</p>
			</div>
		</div>
	</div>
</div>
