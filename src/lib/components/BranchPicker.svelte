<script lang="ts">
	import type { Branch } from '$lib/api/types';
	import { branchPicker, chooseBranch, distanceKm } from '$lib/branch.svelte';

	let { branches, branchId }: { branches: Branch[]; branchId: number | null } = $props();

	let dialog = $state<HTMLDialogElement>();
	let search = $state('');
	let position = $state<{ latitude: number; longitude: number } | null>(null);
	let locating = $state(false);
	let locationError = $state('');

	let canLocate = $derived(branches.some((b) => b.latitude !== null));

	let visible = $derived(
		branches
			.filter((b) =>
				`${b.name} ${b.city ?? ''} ${b.address ?? ''}`.toLowerCase().includes(search.toLowerCase())
			)
			.map((branch) => ({ branch, km: position ? distanceKm(position, branch) : null }))
			// Nearest first; branches without a map point go last.
			.sort((a, b) => (position ? (a.km ?? Infinity) - (b.km ?? Infinity) : 0))
	);

	$effect(() => {
		if (branchPicker.open) dialog?.showModal();
		else dialog?.close();
	});

	function locate() {
		locationError = '';
		locating = true;
		navigator.geolocation.getCurrentPosition(
			({ coords }) => {
				position = { latitude: coords.latitude, longitude: coords.longitude };
				locating = false;
			},
			() => {
				locationError = 'Lokasi tidak bisa dibaca. Pilih cabang dari daftar.';
				locating = false;
			},
			{ timeout: 10000 }
		);
	}
</script>

<dialog
	bind:this={dialog}
	onclose={() => (branchPicker.open = false)}
	aria-labelledby="branch-picker-title"
	class="m-auto w-[min(32rem,calc(100vw-1.5rem))] rounded-lg bg-white p-0 shadow-lifted backdrop:bg-zinc-900/40"
>
	<div class="border-b border-zinc-100 p-4">
		<div class="mb-3 flex items-center justify-between">
			<h2 id="branch-picker-title" class="text-base font-semibold text-zinc-900">Pilih Cabang</h2>
			<button
				type="button"
				onclick={() => (branchPicker.open = false)}
				class="rounded-lg px-2 py-1 text-sm text-zinc-500 hover:bg-zinc-100"
			>
				Tutup
			</button>
		</div>
		<input
			type="search"
			aria-label="Cari cabang"
			placeholder="Cari nama cabang atau kota"
			bind:value={search}
			class="field"
		/>
		{#if canLocate}
			<button
				type="button"
				onclick={locate}
				disabled={locating}
				class="mt-2 text-sm font-medium text-accent-700 hover:underline"
			>
				{locating ? 'Mencari lokasi...' : 'Urutkan dari yang terdekat'}
			</button>
		{/if}
		{#if locationError}
			<p class="mt-1 text-xs text-red-600">{locationError}</p>
		{/if}
	</div>
	<ul class="max-h-[50vh] overflow-y-auto p-2">
		{#each visible as { branch, km } (branch.id)}
			<li>
				<button
					type="button"
					onclick={() => chooseBranch(branch.id)}
					aria-current={branch.id === branchId}
					class="flex w-full items-start justify-between gap-3 rounded-lg p-3 text-left hover:bg-zinc-100 {branch.id ===
					branchId
						? 'bg-accent-100'
						: ''}"
				>
					<span class="min-w-0">
						<span class="block text-sm font-medium text-zinc-900">{branch.name}</span>
						<span class="block text-xs text-zinc-500">
							{[branch.address, branch.city].filter(Boolean).join(', ')}
						</span>
					</span>
					{#if km !== null}
						<span class="shrink-0 font-mono text-xs text-zinc-500">{km.toFixed(1)} km</span>
					{/if}
				</button>
			</li>
		{:else}
			<li class="p-3 text-sm text-zinc-500">Tidak ada cabang yang cocok.</li>
		{/each}
	</ul>
</dialog>
