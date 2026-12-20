<!--
	Umami's logo, as drawn in the header of umami.is. The outline and bowl follow the text
	colour and the face follows the background, so it reads in light and dark themes.
-->
<script lang="ts">
	let { class: className = 'size-10' }: { class?: string } = $props();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 428 389.11"
	class={className}
	role="img"
	aria-label="Umami"
>
	<circle
		cx="214.15"
		cy="181"
		r="171"
		class="fill-background stroke-current"
		stroke-miterlimit="10"
		stroke-width="20"
	/>
	<path
		class="fill-current"
		d="M413 134.11H15.29a15 15 0 0 0-15 15v15.3C.12 168 0 171.52 0 175.11c0 118.19 95.81 214 214 214 116.4 0 211.1-92.94 213.93-208.67 0-.44.07-.88.07-1.33v-30a15 15 0 0 0-15-15"
	/>
</svg>
