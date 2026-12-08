<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import PromoBannerCarousel from '$lib/components/PromoBannerCarousel.svelte';
	import Button from '$lib/components/Button.svelte';
	import BrandPicker from '$lib/components/BrandPicker.svelte';
	import { branchPicker } from '$lib/branch.svelte';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let branch = $derived(data.branches.find((b) => b.id === data.branchId));

	let q = $state('');
	let displayCategory = $state('');
	let brand = $state('');
	let brandPickerOpen = $state(false);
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
		displayCategory = category;
		applyFilters();
	}

	function selectBrand(name: string) {
		brand = name;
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

<div class="space-y-5 px-3 pt-2 pb-4 sm:px-5">
	<h1 class="sr-only">Katalog Mr. Twin</h1>

	{#if data.banners.length > 0}
		<PromoBannerCarousel banners={data.banners} />
	{/if}

	<nav aria-label="Kategori" class="-mx-3 overflow-x-auto px-3 sm:mx-0 sm:px-0">
		<div class="flex w-max gap-2 pb-1 sm:w-auto sm:flex-wrap">
			{#each ['', ...data.categories] as category (category)}
				<button
					type="button"
					onclick={() => selectCategory(category)}
					aria-pressed={displayCategory === category}
					class="rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap transition active:scale-[0.98] {displayCategory ===
					category
						? 'bg-accent-600 text-white shadow-resting'
						: 'bg-white text-zinc-700 shadow-resting hover:bg-accent-50 hover:text-accent-700'}"
				>
					{category || 'Semua Kategori'}
				</button>
			{/each}
		</div>
	</nav>

	<div class="flex flex-col gap-5 lg:flex-row lg:items-start">
		<aside class="shrink-0 lg:sticky lg:top-24 lg:w-64">
			<form onsubmit={applyFilters} class="space-y-3">
				<div class="surface p-5 sm:hidden">
					<label class="mb-2 block text-sm font-semibold text-zinc-900" for="q-mobile">Cari</label>
					<input
						id="q-mobile"
						type="text"
						placeholder="Cari produk..."
						bind:value={q}
						class="field"
					/>
				</div>

				{#if data.branches.length}
					<div class="surface p-5">
						<span class="mb-2 block text-sm font-semibold text-zinc-900">Cabang</span>
						<!-- Applies at once: it is a preference, not part of the search. -->
						<button
							type="button"
							onclick={() => (branchPicker.open = true)}
							aria-label="Pilih cabang"
							class="field flex items-center justify-between gap-2 text-left"
						>
							<span class="truncate {branch ? 'text-zinc-900' : 'text-zinc-500'}">
								{branch?.name ?? 'Semua cabang'}
							</span>
							<span class="shrink-0 text-xs font-medium text-accent-700">
								{branch ? 'Ganti' : 'Pilih'}
							</span>
						</button>
					</div>
				{/if}

				{#if data.brands.length || brand}
					<div class="surface p-5">
						<span class="mb-2 block text-sm font-semibold text-zinc-900">Brand</span>
						<button
							type="button"
							onclick={() => (brandPickerOpen = true)}
							aria-label="Pilih brand"
							class="field flex items-center justify-between gap-2 text-left"
						>
							<span class="truncate {brand ? 'text-zinc-900' : 'text-zinc-500'}">
								{brand || 'Semua brand'}
							</span>
							<span class="shrink-0 text-xs font-medium text-accent-700">
								{brand ? 'Ganti' : 'Pilih'}
							</span>
						</button>
					</div>
				{/if}

				<div class="surface p-5">
					<span class="mb-2 block text-sm font-semibold text-zinc-900">Rentang Harga</span>
					<div class="flex items-center gap-2">
						<input
							type="number"
							min="0"
							placeholder="Min"
							aria-label="Harga minimum"
							bind:value={minPrice}
							class="field"
						/>
						<span class="text-zinc-300">–</span>
						<input
							type="number"
							min="0"
							placeholder="Max"
							aria-label="Harga maksimum"
							bind:value={maxPrice}
							class="field"
						/>
					</div>
				</div>

				<div class="flex flex-col gap-2">
					<Button type="submit" class="w-full">Terapkan Filter</Button>
					{#if hasActiveFilters}
						<Button type="button" variant="ghost" onclick={clearFilters} class="w-full">
							Reset Filter
						</Button>
					{/if}
				</div>
			</form>
		</aside>

		<div class="min-w-0 flex-1">
			{#if data.products.data.length === 0}
				<div class="surface flex flex-col items-center gap-2 py-20 text-center">
					<p class="font-medium text-zinc-700">Tidak ada produk ditemukan</p>
					<p class="text-sm text-zinc-500">Coba ubah atau reset filter yang sedang aktif.</p>
				</div>
			{:else}
				<div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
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
					<div class="mt-8 flex flex-wrap items-center justify-center gap-1.5">
						<button
							onclick={() => goToPage(data.products.meta.current_page - 1)}
							disabled={data.products.meta.current_page <= 1}
							aria-label="Halaman sebelumnya"
							class="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-zinc-600 shadow-resting transition hover:bg-accent-50 hover:text-accent-700 disabled:pointer-events-none disabled:opacity-30"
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
								aria-current={data.products.meta.current_page === pageNumber ? 'page' : undefined}
								class="h-10 w-10 rounded-lg text-sm font-medium transition active:scale-[0.98] {data
									.products.meta.current_page === pageNumber
									? 'bg-accent-600 text-white shadow-resting'
									: 'bg-white text-zinc-600 shadow-resting hover:bg-accent-50 hover:text-accent-700'}"
							>
								{pageNumber}
							</button>
						{/each}
						<button
							onclick={() => goToPage(data.products.meta.current_page + 1)}
							disabled={data.products.meta.current_page >= data.products.meta.last_page}
							aria-label="Halaman berikutnya"
							class="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-zinc-600 shadow-resting transition hover:bg-accent-50 hover:text-accent-700 disabled:pointer-events-none disabled:opacity-30"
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

<BrandPicker
	brands={data.brands}
	selected={brand}
	bind:open={brandPickerOpen}
	onchoose={selectBrand}
/>
