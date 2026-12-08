<script lang="ts">
	import { resolve } from '$app/paths';
	import { getRelatedProducts } from '$lib/api/catalog';
	import type { Product } from '$lib/api/types';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import ProductImage from '$lib/components/ProductImage.svelte';
	import Button from '$lib/components/Button.svelte';
	import { branchPicker } from '$lib/branch.svelte';
	import { formatPrice } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import { cart } from '$lib/stores/cart.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let quantity = $state(1);
	let branch = $derived(data.branches.find((b) => b.id === data.branchId));

	// Another branch may hold fewer units than the quantity already picked.
	$effect(() => {
		if (quantity > data.product.stock) quantity = Math.max(1, data.product.stock);
	});

	let justAdded = $state(false);

	let related = $state<Product[]>([]);
	let relatedLoading = $state(true);

	// Keyed on product id (not onMount) — SvelteKit reuses this component
	// instance when navigating between /products/[id] pages (e.g. clicking a
	// related product), so this needs to re-run on every product change.
	$effect(() => {
		const productId = data.product.id;
		relatedLoading = true;

		getRelatedProducts(productId, undefined, auth.token, data.branchId)
			.then((result) => {
				related = result.data;
			})
			.catch(() => {
				related = [];
			})
			.finally(() => {
				relatedLoading = false;
			});
	});

	function addToCart() {
		cart.add(
			{
				productId: data.product.id,
				name: data.product.name,
				price: data.product.price,
				image: data.product.images[0] ?? null
			},
			quantity
		);
		toast.show(`${data.product.name} ditambahkan ke keranjang`);
		justAdded = true;
		setTimeout(() => (justAdded = false), 400);
	}
</script>

<svelte:head>
	<title>{data.product.name} — Mr. Twin</title>
</svelte:head>

<div class="px-3 pt-2 pb-4 sm:px-5">
	<nav
		aria-label="Breadcrumb"
		class="mb-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-sm text-zinc-500 shadow-resting"
	>
		<a href={resolve('/')} class="transition hover:text-accent-700">Katalog</a>
		{#if data.product.display_category}
			<span>/</span>
			<a
				href={resolve(
					`/?display_category=${encodeURIComponent(data.product.display_category)}` as '/'
				)}
				class="transition hover:text-accent-700"
			>
				{data.product.display_category}
			</a>
		{/if}
	</nav>

	<div class="grid grid-cols-1 gap-4 md:grid-cols-2">
		<div class="aspect-square overflow-hidden rounded-lg bg-white shadow-resting">
			<ProductImage
				src={data.product.images[0]}
				alt={data.product.name}
				class="h-full w-full object-contain p-8 mix-blend-multiply"
			/>
		</div>

		<div class="surface p-6 sm:p-8">
			<div class="mb-3 flex items-center gap-2 text-xs text-zinc-500">
				{#if data.product.brand}
					<span>{data.product.brand}</span>
					<span>·</span>
				{/if}
				<span class="font-mono">SKU {data.product.sku}</span>
			</div>
			<h1 class="mb-4 text-3xl font-medium tracking-tight text-zinc-900">
				{data.product.name}
			</h1>
			<p class="mb-5 font-mono text-3xl font-semibold text-accent-700 tabular-nums">
				{formatPrice(data.product.price)}
			</p>

			<div class="mb-6">
				{#if data.product.stock > 0}
					<span
						class="inline-flex items-center gap-1.5 rounded-lg bg-accent-100 px-3 py-1 text-sm font-medium text-accent-700"
					>
						<span class="h-1.5 w-1.5 rounded-full bg-accent-500"></span>
						{branch ? `Stok di ${branch.name}` : 'Stok tersedia'} · {data.product.stock}
					</span>
				{:else}
					<span
						class="inline-flex items-center gap-1.5 rounded-lg bg-red-100 px-3 py-1 text-sm font-medium text-red-700"
					>
						<span class="h-1.5 w-1.5 rounded-full bg-red-500"></span>
						{branch ? `Stok habis di ${branch.name}` : 'Stok habis'}
					</span>
				{/if}
			</div>

			{#if data.branches.length}
				<p class="-mt-3 mb-6 text-sm text-zinc-500">
					{branch ? '' : 'Angka ini gabungan semua cabang. '}
					<button
						type="button"
						onclick={() => (branchPicker.open = true)}
						class="font-medium text-accent-700 hover:underline"
					>
						{branch ? 'Ganti cabang' : 'Pilih cabang'}
					</button>
				</p>
			{/if}

			{#if data.product.description}
				<p class="mb-8 max-w-[60ch] text-sm leading-relaxed whitespace-pre-line text-zinc-600">
					{data.product.description}
				</p>
			{/if}

			{#if data.product.stock > 0}
				<div class="flex items-center gap-3">
					<div class="flex items-center rounded-lg bg-zinc-100">
						<button
							type="button"
							onclick={() => (quantity = Math.max(1, quantity - 1))}
							class="rounded-l-lg px-4 py-2.5 text-zinc-500 transition hover:bg-zinc-200/70 active:scale-[0.98]"
							aria-label="Kurangi jumlah"
						>
							−
						</button>
						<input
							type="number"
							min="1"
							max={data.product.stock}
							bind:value={quantity}
							class="w-14 [appearance:textfield] bg-transparent py-2.5 text-center text-sm font-medium [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
						/>
						<button
							type="button"
							onclick={() => (quantity = Math.min(data.product.stock, quantity + 1))}
							class="rounded-r-lg px-4 py-2.5 text-zinc-500 transition hover:bg-zinc-200/70 active:scale-[0.98]"
							aria-label="Tambah jumlah"
						>
							+
						</button>
					</div>
					<Button
						onclick={addToCart}
						class="flex-1 {justAdded ? 'motion-safe:animate-[pulse-once_0.4s_ease-out]' : ''}"
					>
						Tambah ke Keranjang
					</Button>
				</div>
			{:else}
				<button
					disabled
					class="w-full cursor-not-allowed rounded-lg bg-zinc-100 px-4 py-2.5 text-sm font-medium text-zinc-400"
				>
					Stok Habis
				</button>
			{/if}
		</div>
	</div>

	{#if relatedLoading || related.length > 0}
		<div class="mt-10">
			<h2 class="mb-4 text-xl font-medium tracking-tight text-zinc-900">Produk Terkait</h2>
			<div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
				{#if relatedLoading}
					{#each Array(4) as _, i (i)}
						<div class="aspect-square animate-pulse rounded-lg bg-white"></div>
					{/each}
				{:else}
					{#each related as product (product.id)}
						<ProductCard {product} />
					{/each}
				{/if}
			</div>
		</div>
	{/if}
</div>
