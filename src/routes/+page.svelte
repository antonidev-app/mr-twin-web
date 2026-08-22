<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import Button from '$lib/components/Button.svelte';
	import CategoryIcon from '$lib/components/CategoryIcon.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let q = $state('');
	let displayCategory = $state('');
	let brand = $state('');
	let minPrice = $state('');
	let maxPrice = $state('');

	// Resync the filter form whenever `data` changes (pagination, browser
	// back/forward, or a fresh `load` after navigating) — a plain $state
	// initializer only captures data.filters once and would otherwise go
	// stale on subsequent navigations that don't remount this component.
	$effect(() => {
		q = data.filters.q ?? '';
		displayCategory = data.filters.display_category ?? '';
		brand = data.filters.brand ?? '';
		minPrice = data.filters.min_price ?? '';
		maxPrice = data.filters.max_price ?? '';
	});

	function applyFilters(e?: SubmitEvent) {
		e?.preventDefault();
		const params = new SvelteURLSearchParams();
		if (q) params.set('q', q);
		if (displayCategory) params.set('display_category', displayCategory);
		if (brand) params.set('brand', brand);
		if (minPrice) params.set('min_price', String(minPrice));
		if (maxPrice) params.set('max_price', String(maxPrice));
		goto(resolve(`/?${params.toString()}`));
	}

	function selectCategory(category: string) {
		displayCategory = category === displayCategory ? '' : category;
		applyFilters();
	}

	function clearFilters() {
		displayCategory = '';
		brand = '';
		minPrice = '';
		maxPrice = '';
		applyFilters();
	}

	function goToPage(pageNumber: number) {
		const params = new SvelteURLSearchParams(page.url.searchParams);
		params.set('page', String(pageNumber));
		goto(resolve(`/?${params.toString()}`));
	}

	let hasActiveFilters = $derived(!!(displayCategory || brand || minPrice || maxPrice));
</script>

<svelte:head>
	<title>Mr. Twin — Katalog</title>
</svelte:head>

<div class="bg-linear-to-br from-accent-600 via-accent-600 to-accent-700">
	<div class="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12">
		<p class="mb-2 text-xs font-semibold tracking-[0.14em] text-accent-100 uppercase">
			Semua kebutuhan IT, satu tempat belanja
		</p>
		<h1 class="text-3xl font-medium tracking-tight text-white sm:text-4xl">
			Upgrade Perangkat Kerja & Hiburan Kamu
		</h1>
		<p class="mt-2 text-sm text-accent-100">
			{data.products.meta.total} produk pilihan siap kirim, harga langsung dari gudang
		</p>
	</div>
</div>

<div class="border-b border-zinc-200 bg-white">
	<div class="mx-auto max-w-7xl px-4 sm:px-6">
		<div class="flex gap-6 overflow-x-auto py-4">
			{#each data.categories as category (category)}
				<button
					type="button"
					onclick={() => selectCategory(category)}
					class="flex shrink-0 flex-col items-center gap-1.5 text-xs font-medium transition {displayCategory ===
					category
						? 'text-accent-700'
						: 'text-zinc-600 hover:text-accent-700'}"
				>
					<span
						class="flex h-12 w-12 items-center justify-center rounded-full border-2 transition {displayCategory ===
						category
							? 'border-accent-600 bg-accent-50'
							: 'border-zinc-200 bg-zinc-50'}"
					>
						<CategoryIcon {category} class="h-5.5 w-5.5" />
					</span>
					<span class="max-w-20 truncate">{category}</span>
				</button>
			{/each}
		</div>
	</div>
</div>

<div class="mx-auto max-w-7xl px-4 py-8 sm:px-6">
	<div class="flex flex-col gap-8 lg:flex-row">
		<aside class="shrink-0 lg:w-52">
			<form onsubmit={applyFilters} class="space-y-6">
				<div class="sm:hidden">
					<label
						class="mb-1.5 block text-xs font-semibold tracking-wide text-zinc-500 uppercase"
						for="q-mobile"
					>
						Cari
					</label>
					<input
						id="q-mobile"
						type="text"
						placeholder="Cari produk..."
						bind:value={q}
						class="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 focus:outline-none"
					/>
				</div>

				<div>
					<span class="mb-2.5 block text-xs font-semibold tracking-wide text-zinc-500 uppercase"
						>Kategori</span
					>
					<div class="space-y-2">
						<label class="flex items-center gap-2 text-sm text-zinc-700">
							<input type="radio" bind:group={displayCategory} value="" class="accent-accent-600" />
							Semua Kategori
						</label>
						{#each data.categories as category (category)}
							<label class="flex items-center gap-2 text-sm text-zinc-700">
								<input
									type="radio"
									bind:group={displayCategory}
									value={category}
									class="accent-accent-600"
								/>
								{category}
							</label>
						{/each}
					</div>
				</div>

				<div>
					<label
						class="mb-2.5 block text-xs font-semibold tracking-wide text-zinc-500 uppercase"
						for="brand"
					>
						Brand
					</label>
					<input
						id="brand"
						type="text"
						placeholder="Semua brand"
						bind:value={brand}
						class="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 focus:outline-none"
					/>
				</div>

				<div>
					<span class="mb-2.5 block text-xs font-semibold tracking-wide text-zinc-500 uppercase"
						>Harga</span
					>
					<div class="flex items-center gap-2">
						<input
							type="number"
							placeholder="Min"
							bind:value={minPrice}
							class="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 focus:outline-none"
						/>
						<span class="text-zinc-300">–</span>
						<input
							type="number"
							placeholder="Max"
							bind:value={maxPrice}
							class="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 focus:outline-none"
						/>
					</div>
				</div>

				<div class="flex flex-col gap-2 pt-1">
					<Button type="submit" variant="dark" class="w-full">Terapkan</Button>
					{#if hasActiveFilters}
						<button
							type="button"
							onclick={clearFilters}
							class="w-full rounded-xl px-4 py-2 text-sm font-medium text-zinc-500 transition hover:bg-zinc-100 active:scale-[0.98]"
						>
							Reset Filter
						</button>
					{/if}
				</div>
			</form>
		</aside>

		<div class="min-w-0 flex-1">
			{#if data.products.data.length === 0}
				<div
					class="flex flex-col items-center gap-2 rounded-xl border border-dashed border-zinc-300 bg-white py-20 text-center"
				>
					<p class="font-medium text-zinc-600">Tidak ada produk ditemukan</p>
					<p class="text-sm text-zinc-500">Coba ubah atau reset filter yang sedang aktif.</p>
				</div>
			{:else}
				<div
					class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6"
				>
					{#each data.products.data as product, i (product.id)}
						<div
							class="motion-safe:animate-[fade-in-up_0.4s_ease-out_backwards]"
							style="animation-delay: {Math.min(i, 8) * 40}ms"
						>
							<ProductCard {product} />
						</div>
					{/each}
				</div>

				{#if data.products.meta.last_page > 1}
					<div class="mt-10 flex items-center justify-center gap-1">
						<button
							onclick={() => goToPage(data.products.meta.current_page - 1)}
							disabled={data.products.meta.current_page <= 1}
							aria-label="Halaman sebelumnya"
							class="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-zinc-100 disabled:pointer-events-none disabled:opacity-30"
						>
							<svg viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
								<path
									fill-rule="evenodd"
									d="M12.79 5.23a.75.75 0 0 1 0 1.06L9.06 10l3.73 3.71a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z"
									clip-rule="evenodd"
								/>
							</svg>
						</button>
						{#each Array.from({ length: data.products.meta.last_page }, (_, i) => i + 1) as pageNumber (pageNumber)}
							<button
								onclick={() => goToPage(pageNumber)}
								class="h-9 w-9 rounded-xl text-sm font-medium transition active:scale-[0.98] {data
									.products.meta.current_page === pageNumber
									? 'bg-zinc-900 text-white'
									: 'text-zinc-600 hover:bg-zinc-100'}"
							>
								{pageNumber}
							</button>
						{/each}
						<button
							onclick={() => goToPage(data.products.meta.current_page + 1)}
							disabled={data.products.meta.current_page >= data.products.meta.last_page}
							aria-label="Halaman berikutnya"
							class="flex h-9 w-9 items-center justify-center rounded-xl text-zinc-500 transition hover:bg-zinc-100 disabled:pointer-events-none disabled:opacity-30"
						>
							<svg viewBox="0 0 20 20" fill="currentColor" class="h-4 w-4">
								<path
									fill-rule="evenodd"
									d="M7.21 14.77a.75.75 0 0 1 0-1.06L10.94 10 7.21 6.29a.75.75 0 1 1 1.06-1.06l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0Z"
									clip-rule="evenodd"
								/>
							</svg>
						</button>
					</div>
				{/if}
			{/if}
		</div>
	</div>
</div>
