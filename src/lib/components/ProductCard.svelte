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
	class="group flex h-full flex-col overflow-hidden rounded-3xl bg-white shadow-resting transition duration-200 hover:-translate-y-1 hover:shadow-lifted"
>
	<div class="relative aspect-square w-full overflow-hidden bg-zinc-100">
		<ProductImage
			src={product.images[0]}
			alt={product.name}
			class="h-full w-full object-contain p-5 mix-blend-multiply transition duration-300 group-hover:scale-[1.05]"
		/>
		{#if product.display_category}
			<span
				class="absolute top-3 left-3 max-w-[70%] truncate rounded-full bg-white/85 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-accent-700 uppercase backdrop-blur-sm"
			>
				{product.display_category}
			</span>
		{/if}
		{#if product.stock <= 0}
			<span
				class="absolute bottom-9 left-1/2 -translate-x-1/2 rounded-full bg-zinc-900 px-3 py-1 text-[11px] font-semibold whitespace-nowrap text-white"
			>
				Stok Habis
			</span>
		{:else if isLowStock}
			<span
				class="absolute bottom-9 left-1/2 -translate-x-1/2 rounded-full bg-warning-300 px-3 py-1 text-[11px] font-semibold whitespace-nowrap text-warning-900"
			>
				Stok Terbatas
			</span>
		{/if}
	</div>
	<div
		class="relative -mt-6 flex flex-1 flex-col items-center gap-3 rounded-t-3xl bg-white px-3 pt-4 pb-4 text-center"
	>
		<span class="line-clamp-2 min-h-10 text-sm leading-5 font-semibold text-zinc-800">
			{product.name}
		</span>
		<span
			class="mt-auto inline-flex items-center gap-1.5 rounded-full border border-accent-300 px-3.5 py-1 font-mono text-sm font-semibold text-accent-700 tabular-nums transition group-hover:border-accent-600 group-hover:bg-accent-600 group-hover:text-white"
		>
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				class="h-3.5 w-3.5"
				aria-hidden="true"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					d="M15.75 10.5V6a3.75 3.75 0 1 0-7.5 0v4.5m11.356-1.993 1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 0 1-1.12-1.243l1.264-12A1.125 1.125 0 0 1 5.513 7.5h12.974c.576 0 1.059.435 1.119 1.007Z"
				/>
			</svg>
			{formatPrice(product.price)}
		</span>
	</div>
</a>
