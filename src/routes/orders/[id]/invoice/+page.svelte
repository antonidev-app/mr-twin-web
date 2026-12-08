<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { getOrder } from '$lib/api/orders';
	import type { Order } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import Invoice from '$lib/components/Invoice.svelte';
	import { auth } from '$lib/stores/auth.svelte';

	let order = $state<Order | null>(null);
	let loading = $state(true);
	let paid = $derived(order?.payment_status === 'paid' && order.status !== 'cancelled');

	onMount(async () => {
		if (!auth.isLoggedIn) {
			goto(resolve(`/login?redirect=/orders/${page.params.id}/invoice` as '/'));
			return;
		}
		try {
			order = (await getOrder(page.params.id!, auth.token!)).data;
		} catch {
			order = null;
		} finally {
			loading = false;
		}
	});
</script>

<svelte:head>
	<title>Invoice {order?.order_number ?? ''} — Mr. Twin</title>
</svelte:head>

<div class="px-3 pt-2 pb-4 sm:px-5 print:p-0">
	<div class="mb-4 flex items-center justify-between print:hidden">
		<a
			href={resolve('/orders/[id]', { id: page.params.id! })}
			class="inline-flex items-center gap-1 rounded-lg bg-white px-4 py-2 text-sm text-zinc-500 shadow-resting transition hover:text-accent-700"
		>
			&larr; Kembali ke Pesanan
		</a>
		{#if paid}
			<Button onclick={() => window.print()}>Cetak / Simpan PDF</Button>
		{/if}
	</div>

	{#if loading}
		<div class="h-56 animate-pulse rounded-lg bg-white"></div>
	{:else if !order}
		<div class="surface py-20 text-center text-zinc-500">Pesanan tidak ditemukan.</div>
	{:else if !paid}
		<div class="surface py-20 text-center text-zinc-500">
			Invoice tersedia setelah pesanan dibayar.
		</div>
	{:else}
		<div class="overflow-x-auto"><Invoice {order} /></div>
	{/if}
</div>
