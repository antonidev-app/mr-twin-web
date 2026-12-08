<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount, untrack } from 'svelte';
	import { createAddress, listAddresses } from '$lib/api/account';
	import { ApiError } from '$lib/api/client';
	import { checkout, listShippingZones } from '$lib/api/orders';
	import type { Address, ShippingZone } from '$lib/api/types';
	import ProductImage from '$lib/components/ProductImage.svelte';
	import Button from '$lib/components/Button.svelte';
	import { branchPicker, stockAtBranch } from '$lib/branch.svelte';
	import { loadMidtransSnap } from '$lib/payment/midtrans';
	import { formatPrice } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { cart } from '$lib/stores/cart.svelte';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let branch = $derived(data.branches.find((b) => b.id === data.branchId));
	let method = $state<'delivery' | 'pickup'>('delivery');
	// Pickup needs a branch to pick up from.
	let pickup = $derived(method === 'pickup' && data.branches.length > 0);
	let needsBranch = $derived(data.branches.length > 0 && !branch);
	let stocks = $state<Record<number, number>>({});
	let shortItems = $derived(
		cart.items.filter((item) => item.quantity > (stocks[item.productId] ?? Infinity))
	);

	$effect(() => {
		const branchId = data.branchId;
		stocks = {};
		errorMessage = '';
		if (!branchId) return;

		let stale = false;
		stockAtBranch(
			untrack(() => cart.items.map((item) => item.productId)),
			branchId,
			auth.token
		).then((result) => {
			if (!stale) stocks = result;
		});
		return () => (stale = true);
	});

	let shippingName = $state('');
	let shippingPhone = $state('');
	let shippingAddress = $state('');
	let submitting = $state(false);
	let addresses = $state<Address[]>([]);
	let addressId = $state<number | null>(null);
	let saveAddress = $state(false);
	// null until loaded: ordering before then would skip the shipping choice.
	let zones = $state<ShippingZone[] | null>(null);
	let zoneId = $state<number | null>(null);
	let shippingCost = $derived(pickup ? 0 : (zones?.find((zone) => zone.id === zoneId)?.rate ?? 0));
	let errorMessage = $state('');

	onMount(() => {
		if (!auth.isLoggedIn) {
			goto(resolve('/login?redirect=/checkout'));
			return;
		}
		if (cart.items.length === 0) {
			goto(resolve('/cart'));
			return;
		}
		shippingName = auth.customer?.name ?? '';
		shippingPhone = auth.customer?.phone ?? '';
		listShippingZones()
			.then(({ data }) => (zones = data))
			.catch(() => (errorMessage = 'Gagal memuat ongkos kirim. Muat ulang halaman ini.'));
		// The address book is a shortcut: if it fails, the form still works by hand.
		listAddresses(auth.token!)
			.then(({ data }) => {
				addresses = data;
				const preferred = data.find((a) => a.is_default);
				if (preferred && !shippingAddress) useAddress(preferred.id);
			})
			.catch(() => {});
	});

	function useAddress(id: number | null) {
		addressId = id;
		const saved = addresses.find((a) => a.id === id);
		if (!saved) return;

		shippingName = saved.recipient_name;
		shippingPhone = saved.phone;
		shippingAddress = saved.address;
		zoneId = saved.shipping_zone_id;
	}

	// A saved zone may since have been switched off.
	$effect(() => {
		if (zones && zoneId !== null && !zones.some((zone) => zone.id === zoneId)) zoneId = null;
	});

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			const { data: order } = await checkout(
				{
					items: cart.items.map((item) => ({
						product_id: item.productId,
						quantity: item.quantity
					})),
					shipping_name: shippingName,
					shipping_phone: shippingPhone,
					shipping_address: pickup ? null : shippingAddress,
					shipping_zone_id: pickup ? null : zoneId,
					fulfillment_method: pickup ? 'pickup' : 'delivery',
					branch_id: data.branchId
				},
				auth.token!
			);
			cart.clear();

			if (!pickup && saveAddress && addressId === null) {
				// The order is placed; failing to remember the address must not undo that.
				await createAddress(
					{
						label: shippingName.slice(0, 50),
						recipient_name: shippingName,
						phone: shippingPhone,
						address: shippingAddress,
						shipping_zone_id: zoneId,
						is_default: false
					},
					auth.token!
				).catch(() => {});
			}

			const orderUrl = resolve('/orders/[id]', { id: String(order.id) });

			// The order already exists at this point regardless of what happens
			// below — a Snap-loading failure here must not surface as a checkout
			// error, it should just fall through to the order page, which has its
			// own "Bayar Sekarang" retry.
			try {
				if (order.snap_token) {
					await loadMidtransSnap();
					// Every outcome just navigates to the order page — that page
					// shows the real payment_status from the server, never what
					// these callbacks report, since only the webhook is trusted.
					window.snap.pay(order.snap_token, {
						onSuccess: () => goto(orderUrl),
						onPending: () => goto(orderUrl),
						onError: () => goto(orderUrl),
						onClose: () => goto(orderUrl)
					});
				} else {
					goto(orderUrl);
				}
			} catch {
				goto(orderUrl);
			}
		} catch (err) {
			errorMessage = err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Checkout — Mr. Twin</title>
</svelte:head>

<div class="px-3 pt-2 pb-4 sm:px-5">
	<h1 class="mb-5 text-3xl font-medium tracking-tight text-zinc-900">Checkout</h1>

	<div class="flex flex-col gap-4 md:flex-row md:items-start">
		<form id="checkout-form" onsubmit={submit} class="order-2 flex-1 space-y-4 md:order-1">
			{#if data.branches.length}
				<div class="surface p-6">
					<fieldset class="mb-4 flex gap-3">
						<legend class="mb-2 text-sm font-semibold text-zinc-900">Cara Terima Barang</legend>
						{#each [['delivery', 'Diantar'], ['pickup', 'Ambil di toko']] as [value, label] (value)}
							<label
								class="flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm {method ===
								value
									? 'border-accent-600 bg-accent-100 text-accent-700'
									: 'border-zinc-200 text-zinc-600'}"
							>
								<input type="radio" name="method" {value} bind:group={method} />
								{label}
							</label>
						{/each}
					</fieldset>
					<div class="flex items-start justify-between gap-3">
						<div>
							<h2 class="mb-1 text-sm font-semibold text-zinc-900">
								{pickup ? 'Diambil di Cabang' : 'Dikirim dari Cabang'}
							</h2>
							<p class="text-sm text-zinc-600">{branch?.name ?? 'Belum dipilih'}</p>
							{#if branch}
								<p class="text-xs text-zinc-500">
									{[branch.address, branch.city].filter(Boolean).join(', ')}
								</p>
							{/if}
						</div>
						<button
							type="button"
							onclick={() => (branchPicker.open = true)}
							class="text-sm font-medium text-accent-700 hover:underline"
						>
							{branch ? 'Ganti' : 'Pilih cabang'}
						</button>
					</div>
					{#each shortItems as item (item.productId)}
						<p class="mt-2 text-sm text-red-600">
							{item.name}: stok di cabang ini {stocks[item.productId]}.
							<a href={resolve('/cart')} class="font-medium underline">Ubah keranjang</a>
						</p>
					{/each}
				</div>
			{/if}

			<div class="surface p-6">
				<h2 class="mb-4 text-sm font-semibold text-zinc-900">
					{pickup ? 'Data Pengambil' : 'Informasi Pengiriman'}
				</h2>

				{#if errorMessage}
					<div class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
						{errorMessage}
					</div>
				{/if}

				<div class="space-y-4">
					{#if addresses.length && !pickup}
						<label class="block text-sm font-medium text-zinc-700">
							Alamat tersimpan
							<select
								value={addressId}
								onchange={(e) => useAddress(Number(e.currentTarget.value) || null)}
								class="field mt-1.5"
							>
								<option value={null}>Isi alamat lain</option>
								{#each addresses as saved (saved.id)}
									<option value={saved.id}>{saved.label} — {saved.recipient_name}</option>
								{/each}
							</select>
						</label>
					{/if}
					<div>
						<label for="shipping_name" class="mb-1.5 block text-sm font-medium text-zinc-700"
							>{pickup ? 'Nama Pengambil' : 'Nama Penerima'}</label
						>
						<input
							id="shipping_name"
							type="text"
							required
							bind:value={shippingName}
							class="field"
						/>
					</div>
					<div>
						<label for="shipping_phone" class="mb-1.5 block text-sm font-medium text-zinc-700"
							>No. Telepon</label
						>
						<input
							id="shipping_phone"
							type="text"
							required
							bind:value={shippingPhone}
							class="field"
						/>
					</div>
					{#if !pickup}
						<div>
							<label for="shipping_address" class="mb-1.5 block text-sm font-medium text-zinc-700">
								Alamat Pengiriman
							</label>
							<textarea
								id="shipping_address"
								required
								rows="3"
								bind:value={shippingAddress}
								class="field"></textarea>
						</div>
					{/if}
					{#if zones?.length && !pickup}
						<div>
							<label for="shipping_zone" class="mb-1.5 block text-sm font-medium text-zinc-700">
								Zona Pengiriman
							</label>
							<select id="shipping_zone" required bind:value={zoneId} class="field">
								<option value={null} disabled>Pilih zona</option>
								{#each zones as zone (zone.id)}
									<option value={zone.id}>{zone.name} — {formatPrice(zone.rate)}</option>
								{/each}
							</select>
						</div>
					{/if}
					{#if addressId === null && !pickup}
						<label class="flex items-center gap-2 text-sm text-zinc-700">
							<input type="checkbox" bind:checked={saveAddress} />
							Simpan alamat ini
						</label>
					{/if}
				</div>
			</div>

			<Button
				type="submit"
				disabled={submitting || zones === null || needsBranch || shortItems.length > 0}
				class="w-full md:hidden"
			>
				{submitting ? 'Memproses...' : 'Buat Pesanan'}
			</Button>
		</form>

		<div class="surface order-1 h-fit p-6 md:sticky md:top-24 md:order-2 md:w-96">
			<h2 class="mb-4 text-sm font-semibold text-zinc-900">Ringkasan Pesanan</h2>
			<div class="max-h-64 space-y-3 overflow-y-auto">
				{#each cart.items as item (item.productId)}
					<div class="flex items-center gap-3">
						<div class="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
							<ProductImage
								src={item.image}
								alt={item.name}
								class="h-full w-full object-contain p-1 mix-blend-multiply"
							/>
						</div>
						<div class="min-w-0 flex-1">
							<p class="line-clamp-1 text-sm text-zinc-700">{item.name}</p>
							<p class="font-mono text-xs text-zinc-500 tabular-nums">
								{item.quantity} × {formatPrice(item.price)}
							</p>
						</div>
						<p class="shrink-0 font-mono text-sm font-medium text-zinc-900 tabular-nums">
							{formatPrice(item.price * item.quantity)}
						</p>
					</div>
				{/each}
			</div>
			{#if zones?.length && !pickup}
				<div class="mt-4 flex justify-between text-sm text-zinc-600">
					<span>Ongkos kirim</span>
					<span class="font-mono tabular-nums">
						{zoneId === null ? 'Pilih zona' : formatPrice(shippingCost)}
					</span>
				</div>
			{/if}
			<div
				class="mt-4 flex justify-between border-t border-zinc-100 pt-4 text-base font-semibold text-zinc-900"
			>
				<span>Total</span>
				<span class="font-mono text-accent-700 tabular-nums"
					>{formatPrice(cart.total + shippingCost)}</span
				>
			</div>
			<Button
				type="submit"
				form="checkout-form"
				disabled={submitting || zones === null || needsBranch || shortItems.length > 0}
				class="mt-4 hidden w-full md:flex"
			>
				{submitting ? 'Memproses...' : 'Buat Pesanan'}
			</Button>
		</div>
	</div>
</div>
