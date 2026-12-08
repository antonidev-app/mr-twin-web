<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { slide } from 'svelte/transition';
	import ProductImage from '$lib/components/ProductImage.svelte';
	import Button from '$lib/components/Button.svelte';
	import { branchPicker, stockAtBranch } from '$lib/branch.svelte';
	import { formatPrice } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { cart } from '$lib/stores/cart.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let branch = $derived(data.branches.find((b) => b.id === data.branchId));
	let stocks = $state<Record<number, number>>({});
	// A string, so changing a quantity doesn't refetch.
	let productIds = $derived(cart.items.map((item) => item.productId).join(','));
	let short = $derived(
		cart.items.some((item) => item.quantity > (stocks[item.productId] ?? Infinity))
	);

	$effect(() => {
		const branchId = data.branchId;
		const ids = productIds ? productIds.split(',').map(Number) : [];
		stocks = {};
		if (!branchId) return;

		let stale = false;
		stockAtBranch(ids, branchId, auth.token).then((result) => {
			if (!stale) stocks = result;
		});
		return () => (stale = true);
	});

	function proceedToCheckout() {
		if (!auth.isLoggedIn) {
			goto(resolve('/login?redirect=/checkout'));
			return;
		}
		goto(resolve('/checkout'));
	}
</script>

<svelte:head>
	<title>Keranjang — Mr. Twin</title>
</svelte:head>

<div class="px-3 pt-2 pb-4 sm:px-5">
	<h1 class="mb-5 text-3xl font-medium tracking-tight text-zinc-900">Keranjang Belanja</h1>

	{#if cart.items.length === 0}
		<div class="surface flex flex-col items-center gap-3 py-20 text-center">
			<svg
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1"
				class="h-12 w-12 text-zinc-300"
			>
				<path
					stroke-linecap="round"
					stroke-linejoin="round"
					d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 0 0-3 3h15.75m-12.75-3h11.218c1.121-2.3 1.802-4.638 2.032-7.006A1.9 1.9 0 0 0 19.5 5.25H5.106M7.5 14.25 5.106 5.25"
				/>
			</svg>
			<p class="font-medium text-zinc-600">Keranjang kamu masih kosong</p>
			<Button href={resolve('/')} class="mt-1">Lihat Katalog</Button>
		</div>
	{:else}
		<div class="flex flex-col gap-4 md:flex-row md:items-start">
			<div class="flex-1 space-y-3">
				{#each cart.items as item (item.productId)}
					<div
						transition:slide|local={{ duration: 200 }}
						class="surface flex flex-wrap items-center gap-3 p-4 sm:flex-nowrap sm:gap-4"
					>
						<div class="flex min-w-50 flex-1 items-center gap-3">
							<div class="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
								<ProductImage
									src={item.image}
									alt={item.name}
									class="h-full w-full object-contain p-1.5 mix-blend-multiply"
								/>
							</div>
							<div class="min-w-0 flex-1">
								<a
									href={resolve('/products/[id]', { id: String(item.productId) })}
									class="line-clamp-1 text-sm font-medium text-zinc-800 hover:underline"
								>
									{item.name}
								</a>
								<p class="font-mono text-sm text-zinc-500 tabular-nums">
									{formatPrice(item.price)}
								</p>
								{#if item.quantity > (stocks[item.productId] ?? Infinity)}
									<p class="text-xs font-medium text-red-600">
										Stok di {branch?.name}: {stocks[item.productId]}
									</p>
								{/if}
							</div>
						</div>

						<div class="flex w-full items-center justify-between gap-3 sm:w-auto sm:justify-normal">
							<div class="flex items-center rounded-lg bg-zinc-100">
								<button
									type="button"
									onclick={() => cart.updateQuantity(item.productId, item.quantity - 1)}
									class="rounded-l-lg px-3 py-1.5 text-zinc-500 transition hover:bg-zinc-200/70 active:scale-[0.98]"
									aria-label="Kurangi jumlah"
								>
									−
								</button>
								<span class="w-8 text-center text-sm">{item.quantity}</span>
								<button
									type="button"
									onclick={() => cart.updateQuantity(item.productId, item.quantity + 1)}
									class="rounded-r-lg px-3 py-1.5 text-zinc-500 transition hover:bg-zinc-200/70 active:scale-[0.98]"
									aria-label="Tambah jumlah"
								>
									+
								</button>
							</div>
							<p
								class="w-24 shrink-0 text-right font-mono text-sm font-semibold text-zinc-900 tabular-nums"
							>
								{formatPrice(item.price * item.quantity)}
							</p>
							<button
								onclick={() => cart.remove(item.productId)}
								class="shrink-0 rounded-lg p-2 text-zinc-400 transition hover:bg-red-50 hover:text-red-500 active:scale-[0.98]"
								aria-label="Hapus dari keranjang"
							>
								<svg
									viewBox="0 0 24 24"
									fill="none"
									stroke="currentColor"
									stroke-width="1.5"
									class="h-4 w-4"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"
									/>
								</svg>
							</button>
						</div>
					</div>
				{/each}
			</div>

			<div class="surface h-fit p-6 md:sticky md:top-24 md:w-80">
				<h2 class="mb-4 text-sm font-semibold text-zinc-700">Ringkasan Belanja</h2>
				<div class="flex justify-between border-b border-zinc-100 pb-3 text-sm text-zinc-500">
					<span>Subtotal ({cart.itemCount} barang)</span>
					<span class="font-mono tabular-nums">{formatPrice(cart.total)}</span>
				</div>
				<div class="flex justify-between py-3 text-base font-semibold text-zinc-900">
					<span>Total</span>
					<span class="font-mono text-accent-700 tabular-nums">{formatPrice(cart.total)}</span>
				</div>
				{#if data.branches.length}
					<p class="mb-2 text-sm text-zinc-600">
						{branch ? `Dari ${branch.name}` : 'Cabang belum dipilih'} ·
						<button
							type="button"
							onclick={() => (branchPicker.open = true)}
							class="font-medium text-accent-700 hover:underline"
						>
							{branch ? 'Ganti' : 'Pilih'}
						</button>
					</p>
				{/if}
				{#if short}
					<p class="mb-2 text-sm text-red-600">Kurangi jumlah yang melebihi stok cabang.</p>
				{/if}
				<Button onclick={proceedToCheckout} disabled={short} class="mt-2 w-full">Checkout</Button>
			</div>
		</div>
	{/if}
</div>
