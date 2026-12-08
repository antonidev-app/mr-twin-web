<script lang="ts">
	import { onDestroy } from 'svelte';
	import { ApiError } from '$lib/api/client';
	import { fileReturn } from '$lib/api/orders';
	import type { Order } from '$lib/api/types';
	import Button from '$lib/components/Button.svelte';
	import ImageDropzone from '$lib/components/ImageDropzone.svelte';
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
	// Mirrors the backend rule in Customer\OrderReturnController.
	const MAX_PHOTO_BYTES = 2 * 1024 * 1024;
	const MAX_PHOTOS = 3;
	const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

	let open = $state(false);
	let submitting = $state(false);
	let reason = $state('damaged');
	let description = $state('');
	let quantities = $state<Record<number, number>>({});
	let photos = $state<{ file: File; preview: string }[]>([]);

	let returnableItems = $derived(order.items.filter((item) => (item.returnable_quantity ?? 0) > 0));
	let selected = $derived(returnableItems.filter((item) => quantities[item.id] > 0));

	function addPhotos(files: File[]) {
		for (const file of files) {
			if (!PHOTO_TYPES.includes(file.type)) {
				toast.show(`${file.name}: gunakan JPG, PNG, atau WebP.`, 'error');
			} else if (file.size > MAX_PHOTO_BYTES) {
				toast.show(`${file.name}: ukuran melebihi 2 MB.`, 'error');
			} else if (photos.length >= MAX_PHOTOS) {
				toast.show(`Maksimal ${MAX_PHOTOS} foto.`, 'error');
				break;
			} else {
				photos.push({ file, preview: URL.createObjectURL(file) });
			}
		}
	}

	function removePhoto(index: number) {
		URL.revokeObjectURL(photos[index].preview);
		photos.splice(index, 1);
	}

	function clearPhotos() {
		photos.forEach((photo) => URL.revokeObjectURL(photo.preview));
		photos = [];
	}

	onDestroy(clearPhotos);

	async function submit(e: SubmitEvent) {
		e.preventDefault();

		if (selected.length === 0) return toast.show('Isi jumlah barang yang diretur.', 'error');
		if (photos.length === 0) return toast.show('Lampirkan 1–3 foto.', 'error');

		const form = new FormData();
		form.set('reason', reason);
		form.set('description', description);
		selected.forEach((item, i) => {
			form.set(`items[${i}][order_item_id]`, String(item.id));
			form.set(`items[${i}][quantity]`, String(quantities[item.id]));
		});
		photos.forEach((photo) => form.append('photos[]', photo.file));

		submitting = true;
		try {
			await fileReturn(order.id, form, auth.token!);
			open = false;
			description = '';
			quantities = {};
			clearPhotos();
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
					<div class="space-y-2 text-sm text-zinc-700">
						<p>Foto barang</p>
						{#if photos.length}
							<ul class="flex flex-wrap gap-3">
								{#each photos as photo, i (photo.preview)}
									<li class="relative h-28 w-28 overflow-hidden rounded-lg bg-zinc-100">
										<img
											src={photo.preview}
											alt={photo.file.name}
											class="h-full w-full object-cover"
										/>
										<button
											type="button"
											onclick={() => removePhoto(i)}
											aria-label="Hapus foto {i + 1}"
											class="absolute top-1.5 right-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-white/90 text-zinc-500 shadow-resting transition hover:bg-red-50 hover:text-red-600"
										>
											✕
										</button>
									</li>
								{/each}
							</ul>
						{/if}
						{#if photos.length < MAX_PHOTOS}
							<ImageDropzone
								onfiles={addPhotos}
								large={photos.length === 0}
								accept={PHOTO_TYPES.join(',')}
								hint="JPG, PNG, WebP · 1–3 foto · maks. 2 MB per foto"
							/>
						{/if}
					</div>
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
