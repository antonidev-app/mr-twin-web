<script lang="ts">
	import { ApiError } from '$lib/api/client';
	import { fileReturn } from '$lib/api/orders';
	import type { Order } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import { formatPrice } from '$lib/format';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let { order, onFiled }: { order: Order; onFiled: () => Promise<void> } = $props();

	const REASONS: Record<string, string> = {
		damaged: 'Barang rusak',
		wrong_item: 'Salah kirim',
		not_as_described: 'Tidak sesuai deskripsi'
	};
	const STATUSES: Record<string, string> = {
		requested: 'Menunggu persetujuan',
		approved: 'Disetujui, silakan kirim barangnya',
		rejected: 'Ditolak',
		received: 'Barang sudah kami terima'
	};
	const MAX_PHOTO_BYTES = 2 * 1024 * 1024;

	let open = $state(false);
	let submitting = $state(false);
	let reason = $state('damaged');
	let description = $state('');
	let quantities = $state<Record<number, number>>({});
	let photos = $state<FileList | null>(null);

	let returnableItems = $derived(order.items.filter((item) => (item.returnable_quantity ?? 0) > 0));
	let selected = $derived(returnableItems.filter((item) => quantities[item.id] > 0));

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		const files = Array.from(photos ?? []);

		if (selected.length === 0) return toast.show('Isi jumlah barang yang diretur.', 'error');
		if (files.length < 1 || files.length > 3) return toast.show('Lampirkan 1–3 foto.', 'error');
		if (files.some((file) => file.size > MAX_PHOTO_BYTES))
			return toast.show('Ukuran tiap foto maksimal 2 MB.', 'error');

		const form = new FormData();
		form.set('reason', reason);
		form.set('description', description);
		selected.forEach((item, i) => {
			form.set(`items[${i}][order_item_id]`, String(item.id));
			form.set(`items[${i}][quantity]`, String(quantities[item.id]));
		});
		files.forEach((file) => form.append('photos[]', file));

		submitting = true;
		try {
			await fileReturn(order.id, form, auth.token!);
			open = false;
			description = '';
			quantities = {};
			photos = null;
			toast.show('Pengajuan retur terkirim.');
			await onFiled();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal mengajukan retur.', 'error');
		} finally {
			submitting = false;
		}
	}
</script>

{#if order.returns?.length || (order.can_return && returnableItems.length)}
	<div class="mb-5 border-t border-zinc-100 pt-5">
		<h2 class="mb-2 text-sm font-semibold text-zinc-700">Retur</h2>

		{#each order.returns ?? [] as entry (entry.id)}
			<div class="mb-3 rounded-lg bg-zinc-50 p-4 text-sm text-zinc-600">
				<p class="font-semibold text-zinc-900">{STATUSES[entry.status] ?? entry.status}</p>
				<p class="font-mono text-xs">{entry.return_number}</p>
				<p>{REASONS[entry.reason] ?? entry.reason}</p>
				{#each entry.items as line (line.id)}
					<p>{line.item_name} × {line.quantity}</p>
				{/each}
				{#if entry.admin_note}
					<p>Catatan toko: {entry.admin_note}</p>
				{/if}
				{#if entry.status !== 'rejected'}
					<p>
						Pengembalian dana {formatPrice(entry.refund_amount)}:
						{entry.refunded_at ? 'sudah dikirim' : 'belum dikirim'}
					</p>
				{/if}
			</div>
		{/each}

		{#if order.can_return && returnableItems.length}
			<p class="mb-2 text-xs text-zinc-500">
				Retur bisa diajukan sampai {new Date(order.return_deadline!).toLocaleString('id-ID')}.
			</p>

			{#if !open}
				<Button onclick={() => (open = true)} variant="outline">Ajukan Retur</Button>
			{:else}
				<form onsubmit={submit} class="space-y-3 rounded-lg bg-zinc-50 p-4">
					{#each returnableItems as item (item.id)}
						<label class="flex items-center justify-between gap-3 text-sm text-zinc-700">
							<span>{item.item_name} (maks. {item.returnable_quantity})</span>
							<input
								type="number"
								min="0"
								max={item.returnable_quantity}
								step="1"
								placeholder="0"
								bind:value={quantities[item.id]}
								class="field w-24"
							/>
						</label>
					{/each}
					<label class="block text-sm text-zinc-700">
						Alasan
						<select bind:value={reason} class="field mt-1">
							{#each Object.entries(REASONS) as [value, label] (value)}
								<option {value}>{label}</option>
							{/each}
						</select>
					</label>
					<label class="block text-sm text-zinc-700">
						Keterangan (opsional)
						<textarea bind:value={description} maxlength="1000" rows="3" class="field mt-1"
						></textarea>
					</label>
					<label class="block text-sm text-zinc-700">
						Foto barang (1–3 foto, maks. 2 MB per foto)
						<input
							type="file"
							accept="image/jpeg,image/png,image/webp"
							multiple
							required
							bind:files={photos}
							class="mt-1 block w-full text-sm"
						/>
					</label>
					<div class="flex gap-3">
						<Button type="submit" disabled={submitting}>
							{submitting ? 'Mengirim...' : 'Kirim Pengajuan'}
						</Button>
						<Button onclick={() => (open = false)} variant="ghost">Batal</Button>
					</div>
				</form>
			{/if}
		{/if}
	</div>
{/if}
