<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import { onMount } from 'svelte';
	import { ApiError } from '$lib/api/client';
	import { getOrder, payOrder } from '$lib/api/orders';
	import type { Order } from '$lib/api/types';
	import { formatCountdown, formatPrice, orderStatusClass, paymentStatusClass } from '$lib/format';
	import { loadMidtransSnap } from '$lib/payment/midtrans';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let order = $state<Order | null>(null);
	let loading = $state(true);
	let notFound = $state(false);
	let paying = $state(false);
	let remainingSeconds = $state<number | null>(null);

	let isPastDeadline = $derived(remainingSeconds !== null && remainingSeconds <= 0);

	async function loadOrder() {
		const result = await getOrder(page.params.id!, auth.token!);
		order = result.data;
	}

	// Countdown ticks locally off `expires_at`; it's a UX hint, not the
	// source of truth. Once it hits zero we re-fetch once to pick up
	// whatever the server has actually decided (`payment_status: expired`
	// once the deadline guard on POST /pay or the Midtrans webhook lands).
	$effect(() => {
		if (!order || order.payment_status === 'paid' || !order.expires_at) {
			remainingSeconds = null;
			return;
		}

		const deadline = new Date(order.expires_at).getTime();
		let synced = false;

		const tick = () => {
			const secondsLeft = Math.max(0, Math.floor((deadline - Date.now()) / 1000));
			remainingSeconds = secondsLeft;

			if (secondsLeft === 0 && !synced) {
				synced = true;
				loadOrder().catch(() => {});
			}
		};

		tick();
		const interval = setInterval(tick, 1000);
		return () => clearInterval(interval);
	});

	onMount(async () => {
		if (!auth.isLoggedIn) {
			goto(resolve(`/login?redirect=/orders/${page.params.id}` as PathnameWithSearchOrHash));
			return;
		}
		try {
			await loadOrder();
		} catch {
			notFound = true;
		} finally {
			loading = false;
		}
	});

	async function payNow() {
		paying = true;
		try {
			const result = await payOrder(page.params.id!, auth.token!);
			order = result.data;

			if (order.snap_token) {
				await loadMidtransSnap();
				// Same rule as checkout: callbacks are UX-only, re-fetch from the
				// server afterwards instead of trusting what they report.
				window.snap.pay(order.snap_token, {
					onSuccess: () => loadOrder(),
					onPending: () => loadOrder(),
					onError: () => loadOrder(),
					onClose: () => loadOrder()
				});
			}
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal memulai pembayaran.', 'error');
		} finally {
			paying = false;
		}
	}
</script>

<svelte:head>
	<title>Detail Pesanan — Mr. Twin</title>
</svelte:head>

<div class="mx-auto max-w-7xl px-4 py-6">
	<a
		href={resolve('/orders')}
		class="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 transition hover:text-accent-700"
	>
		&larr; Pesanan Saya
	</a>

	{#if loading}
		<div class="h-56 animate-pulse rounded-lg bg-zinc-100"></div>
	{:else if notFound || !order}
		<div
			class="rounded-lg border border-dashed border-zinc-300 bg-white py-16 text-center text-zinc-500"
		>
			Pesanan tidak ditemukan.
		</div>
	{:else}
		<div class="rounded-lg bg-white p-6">
			<div class="mb-4 flex items-start justify-between">
				<div>
					<h1 class="font-mono text-lg font-bold text-zinc-900">{order.order_number}</h1>
					<p class="text-xs text-zinc-500">{new Date(order.created_at).toLocaleString('id-ID')}</p>
				</div>
				<div class="flex flex-col items-end gap-1.5">
					<span
						class="rounded-full px-3 py-1 text-xs font-medium capitalize {orderStatusClass(
							order.status
						)}"
					>
						{order.status}
					</span>
					<span
						class="rounded-full px-3 py-1 text-xs font-medium capitalize {paymentStatusClass(
							order.payment_status
						)}"
					>
						{order.payment_status}
					</span>
				</div>
			</div>

			{#if order.payment_status !== 'paid'}
				<div class="mb-4 rounded-lg border border-dashed border-zinc-300 p-4">
					{#if isPastDeadline}
						<p class="text-sm text-zinc-600">
							Batas waktu pembayaran pesanan ini sudah lewat. Silakan buat pesanan baru.
						</p>
					{:else}
						<p class="mb-3 text-sm text-zinc-600">
							{order.payment_status === 'failed'
								? 'Pembayaran sebelumnya gagal. Kamu bisa coba bayar lagi.'
								: order.payment_status === 'expired'
									? 'Sesi pembayaran sebelumnya kedaluwarsa. Kamu bisa coba bayar lagi.'
									: 'Pesanan ini belum dibayar.'}
						</p>
						{#if remainingSeconds !== null}
							<p class="mb-3 text-xs text-zinc-500">
								Selesaikan pembayaran dalam
								<span class="font-mono font-semibold text-zinc-700"
									>{formatCountdown(remainingSeconds)}</span
								>
							</p>
						{/if}
						<button
							onclick={payNow}
							disabled={paying}
							class="rounded-lg bg-accent-400 px-4 py-2 text-sm font-semibold text-zinc-900 transition hover:bg-accent-300 active:scale-[0.98] disabled:opacity-50"
						>
							{paying ? 'Memproses...' : 'Bayar Sekarang'}
						</button>
					{/if}
				</div>
			{/if}

			<div class="mb-4 border-t border-zinc-100 pt-4">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">Item Pesanan</h2>
				{#each order.items as item (item.sku)}
					<div class="flex justify-between py-1 text-sm text-zinc-600">
						<span>{item.item_name} × {item.quantity}</span>
						<span class="font-mono tabular-nums">{formatPrice(item.subtotal)}</span>
					</div>
				{/each}
				<div
					class="mt-2 flex justify-between border-t border-zinc-100 pt-2 text-sm font-semibold text-zinc-900"
				>
					<span>Total</span>
					<span class="font-mono tabular-nums">{formatPrice(order.total_amount)}</span>
				</div>
			</div>

			<div class="border-t border-zinc-100 pt-4">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">Pengiriman</h2>
				<p class="text-sm text-zinc-600">{order.shipping_name}</p>
				<p class="text-sm text-zinc-600">{order.shipping_phone}</p>
				<p class="text-sm text-zinc-600">{order.shipping_address}</p>
			</div>
		</div>
	{/if}
</div>
