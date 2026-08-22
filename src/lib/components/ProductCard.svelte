<script lang="ts">
	import { resolve } from '$app/paths';
	import { formatPrice } from '$lib/format';
	import type { Product } from '$lib/api/types';
	import ProductImage from './ProductImage.svelte';

	let { product }: { product: Product } = $props();

	let isLowStock = $derived(product.stock > 0 && product.stock <= 5);
</script>

<a
	href={resolve('/products/[id]', { id: String(product.id) })}
	class="group flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white transition duration-200 hover:-translate-y-0.5 hover:border-accent-300 hover:shadow-lifted"
>
	<div class="relative aspect-square w-full overflow-hidden bg-zinc-50">
		<ProductImage
			src={product.images[0]}
			alt={product.name}
			class="h-full w-full object-cover transition duration-300 group-hover:scale-[1.05]"
		/>
		{#if product.stock <= 0}
			<span
				class="absolute top-2 left-2 rounded bg-zinc-900/85 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-sm"
			>
				Stok Habis
			</span>
		{:else if isLowStock}
			<span
				class="absolute top-2 left-2 rounded bg-warning-500 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white"
			>
				Stok Terbatas
			</span>
		{/if}
	</div>
	<div class="flex flex-1 flex-col gap-1 p-2.5">
		<span class="text-[10px] font-semibold tracking-wide text-accent-600 uppercase"
			>{product.display_category ?? '—'}</span
		>
		<span class="line-clamp-2 flex-1 text-sm leading-snug text-zinc-700">{product.name}</span>
		<span class="font-mono text-base font-bold text-accent-700 tabular-nums"
			>{formatPrice(product.price)}</span
		>
	</div>
</a>
