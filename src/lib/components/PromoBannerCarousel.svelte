<script lang="ts">
	import type { Banner } from '$lib/api/types';

	let { banners }: { banners: Banner[] } = $props();

	const AUTOPLAY_MS = 5000;

	let index = $state(0);
	let paused = $state(false);

	function next() {
		index = (index + 1) % banners.length;
	}

	function prev() {
		index = (index - 1 + banners.length) % banners.length;
	}

	// Autoplay pauses on hover so a caption/CTA can actually be read.
	$effect(() => {
		if (banners.length <= 1 || paused) return;
		const id = setInterval(next, AUTOPLAY_MS);
		return () => clearInterval(id);
	});
</script>

<div
	class="relative overflow-hidden rounded-3xl bg-white shadow-resting"
	role="region"
	aria-label="Banner promosi"
	onmouseenter={() => (paused = true)}
	onmouseleave={() => (paused = false)}
>
	<div
		class="flex transition-transform duration-500 ease-out"
		style="transform: translateX(-{index * 100}%)"
	>
		{#each banners as banner (banner.id)}
			<div class="aspect-21/6 w-full shrink-0">
				{#if banner.link_url}
					<a
						href={banner.link_url}
						target="_blank"
						rel="noopener noreferrer"
						class="block h-full w-full"
					>
						<img src={banner.image} alt={banner.title} class="h-full w-full object-cover" />
					</a>
				{:else}
					<img src={banner.image} alt={banner.title} class="h-full w-full object-cover" />
				{/if}
			</div>
		{/each}
	</div>

	{#if banners.length > 1}
		<button
			type="button"
			onclick={prev}
			aria-label="Banner sebelumnya"
			class="absolute top-1/2 left-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-zinc-700 backdrop-blur transition hover:bg-white active:scale-[0.96]"
		>
			<svg viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
				<path
					fill-rule="evenodd"
					d="M12.79 5.23a.75.75 0 0 1 0 1.06L9.06 10l3.73 3.71a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
					clip-rule="evenodd"
				/>
			</svg>
		</button>
		<button
			type="button"
			onclick={next}
			aria-label="Banner berikutnya"
			class="absolute top-1/2 right-3 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-zinc-700 backdrop-blur transition hover:bg-white active:scale-[0.96]"
		>
			<svg viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
				<path
					fill-rule="evenodd"
					d="M7.21 14.77a.75.75 0 0 1 0-1.06L10.94 10 7.21 6.29a.75.75 0 1 1 1.06-1.06l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0Z"
					clip-rule="evenodd"
				/>
			</svg>
		</button>

		<div class="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
			{#each banners as banner, i (banner.id)}
				<button
					type="button"
					onclick={() => (index = i)}
					aria-label="Ke banner {i + 1}"
					aria-current={i === index}
					class="h-1.5 rounded-full transition-all {i === index
						? 'w-5 bg-white'
						: 'w-1.5 bg-white/60'}"
				></button>
			{/each}
		</div>
	{/if}
</div>
