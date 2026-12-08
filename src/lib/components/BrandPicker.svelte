<script lang="ts">
	import type { Brand } from '$lib/api/types';

	let {
		brands,
		selected,
		open = $bindable(false),
		onchoose
	}: {
		brands: Brand[];
		selected: string;
		open?: boolean;
		onchoose: (name: string) => void;
	} = $props();

	let dialog = $state<HTMLDialogElement>();
	let search = $state('');

	let visible = $derived(
		brands.filter((b) => b.name.toLowerCase().includes(search.trim().toLowerCase()))
	);

	$effect(() => {
		if (open) {
			search = '';
			dialog?.showModal();
		} else dialog?.close();
	});

	function choose(name: string) {
		open = false;
		onchoose(name);
	}
</script>

<dialog
	bind:this={dialog}
	onclose={() => (open = false)}
	aria-labelledby="brand-picker-title"
	class="m-auto w-[min(32rem,calc(100vw-1.5rem))] rounded-lg bg-white p-0 shadow-lifted backdrop:bg-zinc-900/40"
>
	<div class="border-b border-zinc-100 p-4">
		<div class="mb-3 flex items-center justify-between">
			<h2 id="brand-picker-title" class="text-base font-semibold text-zinc-900">Pilih Brand</h2>
			<button
				type="button"
				onclick={() => (open = false)}
				class="rounded-lg px-2 py-1 text-sm text-zinc-500 hover:bg-zinc-100"
			>
				Tutup
			</button>
		</div>
		<input
			type="search"
			aria-label="Cari brand"
			placeholder="Cari nama brand"
			bind:value={search}
			class="field"
		/>
		{#if selected}
			<button
				type="button"
				onclick={() => choose('')}
				class="mt-2 text-sm font-medium text-accent-700 hover:underline"
			>
				Tampilkan semua brand
			</button>
		{/if}
	</div>
	<div class="max-h-[50vh] overflow-y-auto p-3">
		{#if visible.length}
			<ul class="grid grid-cols-2 gap-2 sm:grid-cols-3">
				{#each visible as brand (brand.id)}
					<li>
						<button
							type="button"
							onclick={() => choose(brand.name)}
							aria-current={brand.name === selected}
							class="flex h-full w-full flex-col items-center gap-2 rounded-lg border p-3 text-center transition hover:border-accent-600 active:scale-[0.98] {brand.name ===
							selected
								? 'border-accent-600 bg-accent-100'
								: 'border-zinc-200'}"
						>
							<span class="flex h-14 w-full items-center justify-center rounded-lg bg-white">
								{#if brand.logo}
									<img src={brand.logo} alt="" class="h-full w-full object-contain p-1" />
								{:else}
									<span class="text-2xl font-semibold text-zinc-400" aria-hidden="true">
										{brand.name.charAt(0).toUpperCase()}
									</span>
								{/if}
							</span>
							<span class="w-full text-sm font-medium wrap-break-word text-zinc-900">
								{brand.name}
							</span>
							<span class="text-xs text-zinc-500">{brand.products_count} produk</span>
						</button>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="p-3 text-sm text-zinc-500">Tidak ada brand yang cocok.</p>
		{/if}
	</div>
</dialog>
