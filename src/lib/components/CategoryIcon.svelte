<script lang="ts">
	let { category, class: className = 'h-6 w-6' }: { category: string; class?: string } = $props();

	function iconFor(name: string): 'laptop' | 'printer' | 'audio' | 'accessory' | 'network' | 'generic' {
		const n = name.toLowerCase();
		if (n.includes('laptop') || n.includes('komputer') || n.includes('pc')) return 'laptop';
		if (n.includes('printer') || n.includes('scan')) return 'printer';
		if (n.includes('audio') || n.includes('speaker') || n.includes('headset')) return 'audio';
		if (n.includes('aksesoris') || n.includes('mouse') || n.includes('keyboard')) return 'accessory';
		if (n.includes('network') || n.includes('jaringan') || n.includes('router')) return 'network';
		return 'generic';
	}

	let icon = $derived(iconFor(category));
</script>

{#if icon === 'laptop'}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class={className}>
		<rect x="4" y="4.5" width="16" height="10.5" rx="1.3" />
		<path stroke-linecap="round" d="M2.5 18.5h19l-1.5-2.5H4l-1.5 2.5Z" />
	</svg>
{:else if icon === 'printer'}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class={className}>
		<path stroke-linecap="round" stroke-linejoin="round" d="M6 8.5V3.75h12V8.5" />
		<rect x="3.5" y="8.5" width="17" height="8" rx="1.3" />
		<rect x="7" y="14" width="10" height="6.25" rx="0.6" />
	</svg>
{:else if icon === 'audio'}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class={className}>
		<path stroke-linecap="round" d="M4 13v-1.5a8 8 0 0 1 16 0V13" />
		<rect x="2.5" y="12.5" width="4" height="6" rx="1.3" />
		<rect x="17.5" y="12.5" width="4" height="6" rx="1.3" />
	</svg>
{:else if icon === 'accessory'}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class={className}>
		<rect x="8" y="3.5" width="8" height="14" rx="4" />
		<path stroke-linecap="round" d="M12 3.5v5" />
		<path stroke-linecap="round" stroke-linejoin="round" d="M4.5 19.5h15" />
	</svg>
{:else if icon === 'network'}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class={className}>
		<path stroke-linecap="round" d="M4.5 9.5a11 11 0 0 1 15 0" />
		<path stroke-linecap="round" d="M7.5 13a6.5 6.5 0 0 1 9 0" />
		<circle cx="12" cy="17.5" r="1.4" fill="currentColor" stroke="none" />
	</svg>
{:else}
	<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class={className}>
		<path
			stroke-linecap="round"
			stroke-linejoin="round"
			d="M3.75 8.25 12 3.75l8.25 4.5-8.25 4.5-8.25-4.5Z"
		/>
		<path stroke-linecap="round" stroke-linejoin="round" d="M3.75 8.25v7.5L12 20.25l8.25-4.5v-7.5" />
	</svg>
{/if}
