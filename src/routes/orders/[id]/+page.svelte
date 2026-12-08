<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { onMount } from 'svelte';
	import { ApiError } from '$lib/api/client';
	import { cancelOrder, completeOrder, getOrder, payOrder } from '$lib/api/orders';
	import type { Order } from '$lib/api/types';
	import {
		formatCountdown,
		formatPrice,
		orderStatusClass,
		orderStatusLabel,
		paymentStatusClass
	} from '$lib/format';
	import { loadMidtransSnap } from '$lib/payment/midtrans';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';
	import Button from '$lib/components/Button.svelte';
	import OrderReturns from '$lib/components/OrderReturns.svelte';

	let order = $state<Order | null>(null);
	let loading = $state(true);
	let notFound = $state(false);
	let paying = $state(false);
	let cancelling = $state(false);
	let completing = $state(false);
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
		if (
			!order ||
			order.status !== 'pending' ||
			order.payment_status === 'paid' ||
			!order.expires_at
		) {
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
			goto(resolve(`/login?redirect=/orders/${page.params.id}` as '/'));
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

	async function cancel() {
		if (!confirm('Batalkan pesanan ini?')) return;

		cancelling = true;
		try {
			order = (await cancelOrder(page.params.id!, auth.token!)).data;
			toast.show('Pesanan dibatalkan.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal membatalkan pesanan.', 'error');
			await loadOrder().catch(() => {});
		} finally {
			cancelling = false;
		}
	}

	async function confirmReceived() {
		if (!confirm('Pastikan barang sudah kamu terima. Selesaikan pesanan?')) return;

		completing = true;
		try {
			order = (await completeOrder(page.params.id!, auth.token!)).data;
			toast.show('Terima kasih, pesanan selesai.');
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyelesaikan pesanan.', 'error');
			await loadOrder().catch(() => {});
		} finally {
			completing = false;
		}
	}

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

<div class="px-3 pt-2 pb-4 sm:px-5">
	<a
		href={resolve('/orders')}
		class="mb-4 inline-flex items-center gap-1 rounded-lg bg-white px-4 py-2 text-sm text-zinc-500 shadow-resting transition hover:text-accent-700"
	>
		&larr; Pesanan Saya
	</a>

	{#if loading}
		<div class="h-56 animate-pulse rounded-lg bg-white"></div>
	{:else if notFound || !order}
		<div class="surface py-20 text-center text-zinc-500">Pesanan tidak ditemukan.</div>
	{:else}
		<div class="surface p-6 sm:p-8">
			<div class="mb-5 flex items-start justify-between">
				<div>
					<h1 class="font-mono text-lg font-bold text-zinc-900">{order.order_number}</h1>
					<p class="text-xs text-zinc-500">{new Date(order.created_at).toLocaleString('id-ID')}</p>
				</div>
				<div class="flex flex-col items-end gap-1.5">
					<span
						class="rounded-lg px-3 py-1 text-xs font-medium capitalize {orderStatusClass(
							order.status
						)}"
					>
						{orderStatusLabel(order)}
					</span>
					<span
						class="rounded-lg px-3 py-1 text-xs font-medium capitalize {paymentStatusClass(
							order.payment_status
						)}"
					>
						{order.payment_status}
					</span>
				</div>
			</div>

			{#if order.status === 'cancelled'}
				<div class="mb-5 rounded-lg bg-zinc-50 p-5">
					<p class="text-sm text-zinc-600">
						{order.payment_status === 'paid'
							? 'Pesanan ini dibatalkan. Kami akan menghubungi kamu soal pembayaran yang sudah masuk.'
							: 'Pesanan ini sudah dibatalkan. Silakan buat pesanan baru bila masih berminat.'}
					</p>
				</div>
			{:else if order.status === 'pending' && order.payment_status !== 'paid'}
				<div class="mb-5 rounded-lg bg-warning-50 p-5">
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
								<span class="font-mono text-sm font-semibold text-zinc-700"
									>{formatCountdown(remainingSeconds)}</span
								>
							</p>
						{/if}
						<div class="flex flex-wrap gap-3">
							<Button onclick={payNow} disabled={paying || cancelling}>
								{paying ? 'Memproses...' : 'Bayar Sekarang'}
							</Button>
							<Button onclick={cancel} disabled={paying || cancelling} variant="outline">
								{cancelling ? 'Membatalkan...' : 'Batalkan Pesanan'}
							</Button>
						</div>
					{/if}
				</div>
			{/if}

			{#if order.pickup_code}
				<div class="mb-5 rounded-lg bg-accent-100 p-5 text-sm text-zinc-700">
					<p>
						{order.status === 'shipped'
							? `Pesanan sudah siap diambil di ${order.branch_name}.`
							: `Pesanan sedang disiapkan di ${order.branch_name}. Kami kabari lewat email saat siap.`}
					</p>
					<p class="mt-3 text-xs text-zinc-500">Kode pengambilan, tunjukkan ke kasir</p>
					<p class="font-mono text-3xl font-semibold tracking-widest text-zinc-900">
						{order.pickup_code}
					</p>
				</div>
			{/if}

			{#if order.shipped_at && order.fulfillment_method === 'delivery'}
				<div class="mb-5 rounded-lg bg-zinc-50 p-5 text-sm text-zinc-600">
					<p>
						Dikirim {new Date(order.shipped_at).toLocaleString('id-ID')} via
						<span class="font-semibold text-zinc-900">{order.courier}</span>
					</p>
					{#if order.tracking_number}
						<p>
							Nomor resi:
							<span class="font-mono font-semibold text-zinc-900">{order.tracking_number}</span>
						</p>
					{/if}
					{#if order.status === 'shipped'}
						<Button onclick={confirmReceived} disabled={completing} class="mt-3">
							{completing ? 'Memproses...' : 'Pesanan Diterima'}
						</Button>
					{/if}
				</div>
			{/if}

			<div class="mb-5 border-t border-zinc-100 pt-5">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">Item Pesanan</h2>
				{#each order.items as item (item.sku)}
					<div class="flex justify-between py-1 text-sm text-zinc-600">
						<span>{item.item_name} × {item.quantity}</span>
						<span class="font-mono tabular-nums">{formatPrice(item.subtotal)}</span>
					</div>
				{/each}
				{#if order.shipping_zone_name}
					<div class="flex justify-between py-1 text-sm text-zinc-600">
						<span>Ongkos kirim ({order.shipping_zone_name})</span>
						<span class="font-mono tabular-nums">{formatPrice(order.shipping_cost)}</span>
					</div>
				{/if}
				<div
					class="mt-2 flex justify-between border-t border-zinc-100 pt-2 text-sm font-semibold text-zinc-900"
				>
					<span>Total</span>
					<span class="font-mono text-accent-700 tabular-nums"
						>{formatPrice(order.total_amount)}</span
					>
				</div>
				{#if order.payment_status === 'paid' && order.status !== 'cancelled'}
					<Button
						href={resolve('/orders/[id]/invoice', { id: String(order.id) })}
						variant="outline"
						class="mt-3"
					>
						Cetak Invoice
					</Button>
				{/if}
			</div>

			<OrderReturns {order} onFiled={loadOrder} />

			<div class="border-t border-zinc-100 pt-5">
				<h2 class="mb-2 text-sm font-semibold text-zinc-700">
					{order.fulfillment_method === 'pickup' ? 'Pengambilan' : 'Pengiriman'}
				</h2>
				<p class="text-sm text-zinc-600">{order.shipping_name}</p>
				<p class="text-sm text-zinc-600">{order.shipping_phone}</p>
				<p class="text-sm text-zinc-600">{order.shipping_address}</p>
				{#if order.fulfillment_method === 'pickup'}
					<p class="mt-2 text-sm text-zinc-500">
						Ambil di {order.branch_name}
						{#if order.branch?.address}
							<span class="block">{order.branch.address}</span>
						{/if}
						{#if order.branch?.phone}
							<span class="block">{order.branch.phone}</span>
						{/if}
					</p>
				{:else if order.branch_name}
					<p class="mt-2 text-sm text-zinc-500">Dikirim dari {order.branch_name}</p>
				{/if}
			</div>
		</div>
	{/if}
</div>
