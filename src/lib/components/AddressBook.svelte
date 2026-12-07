<script lang="ts">
	import { onMount } from 'svelte';
	import {
		createAddress,
		deleteAddress,
		listAddresses,
		updateAddress,
		type AddressInput
	} from '$lib/api/account';
	import { ApiError } from '$lib/api/client';
	import { listShippingZones } from '$lib/api/orders';
	import type { Address, ShippingZone } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	const BLANK: AddressInput = {
		label: '',
		recipient_name: '',
		phone: '',
		address: '',
		shipping_zone_id: null,
		is_default: false
	};

	let addresses = $state<Address[]>([]);
	let zones = $state<ShippingZone[]>([]);
	// null: form closed. id null: a new address.
	let editing = $state<{ id: number | null; values: AddressInput } | null>(null);
	let busy = $state(false);

	async function load() {
		addresses = (await listAddresses(auth.token!)).data;
	}

	onMount(async () => {
		try {
			await load();
			zones = (await listShippingZones()).data;
		} catch {
			toast.show('Gagal memuat alamat.', 'error');
		}
	});

	async function run(action: () => Promise<unknown>, success: string) {
		busy = true;
		try {
			await action();
			editing = null;
			await load();
			toast.show(success);
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan alamat.', 'error');
		} finally {
			busy = false;
		}
	}

	function submit(e: SubmitEvent) {
		e.preventDefault();
		const { id, values } = editing!;
		run(
			() =>
				id === null ? createAddress(values, auth.token!) : updateAddress(id, values, auth.token!),
			'Alamat disimpan.'
		);
	}

	function edit({ id, ...values }: Address) {
		editing = { id, values };
	}

	function destroy(address: Address) {
		if (!confirm(`Hapus alamat "${address.label}"?`)) return;
		run(() => deleteAddress(address.id, auth.token!), 'Alamat dihapus.');
	}
</script>

<div class="surface space-y-3 p-6">
	<h2 class="text-sm font-semibold text-zinc-900">Buku Alamat</h2>

	{#each addresses as address (address.id)}
		<div class="rounded-lg bg-zinc-50 p-4 text-sm text-zinc-600">
			<p class="font-semibold text-zinc-900">
				{address.label}
				{#if address.is_default}
					<span class="ml-1 rounded bg-accent-100 px-2 py-0.5 text-xs text-accent-700">Utama</span>
				{/if}
			</p>
			<p>{address.recipient_name} · {address.phone}</p>
			<p class="whitespace-pre-line">{address.address}</p>
			<div class="mt-2 flex gap-4">
				<button onclick={() => edit(address)} class="font-medium text-accent-700 hover:underline">
					Ubah
				</button>
				<button onclick={() => destroy(address)} class="font-medium text-red-600 hover:underline">
					Hapus
				</button>
			</div>
		</div>
	{/each}

	{#if editing}
		<form onsubmit={submit} class="space-y-3 rounded-lg bg-zinc-50 p-4">
			<label class="block text-sm text-zinc-700">
				Label (mis. Rumah, Kantor)
				<input required maxlength="50" bind:value={editing.values.label} class="field mt-1" />
			</label>
			<label class="block text-sm text-zinc-700">
				Nama Penerima
				<input required bind:value={editing.values.recipient_name} class="field mt-1" />
			</label>
			<label class="block text-sm text-zinc-700">
				No. Telepon Penerima
				<input required bind:value={editing.values.phone} class="field mt-1" />
			</label>
			<label class="block text-sm text-zinc-700">
				Alamat
				<textarea required rows="3" bind:value={editing.values.address} class="field mt-1"
				></textarea>
			</label>
			{#if zones.length}
				<label class="block text-sm text-zinc-700">
					Zona Pengiriman
					<select bind:value={editing.values.shipping_zone_id} class="field mt-1">
						<option value={null}>Pilih saat checkout</option>
						{#each zones as zone (zone.id)}
							<option value={zone.id}>{zone.name}</option>
						{/each}
					</select>
				</label>
			{/if}
			<label class="flex items-center gap-2 text-sm text-zinc-700">
				<input type="checkbox" bind:checked={editing.values.is_default} />
				Jadikan alamat utama
			</label>
			<div class="flex gap-3">
				<Button type="submit" disabled={busy}>Simpan Alamat</Button>
				<Button onclick={() => (editing = null)} variant="ghost">Batal</Button>
			</div>
		</form>
	{:else}
		<Button onclick={() => (editing = { id: null, values: { ...BLANK } })} variant="outline">
			+ Tambah Alamat
		</Button>
	{/if}
</div>
