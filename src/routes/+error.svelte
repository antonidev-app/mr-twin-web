<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '$lib/components/Logo.svelte';
	import Button from '$lib/components/Button.svelte';
</script>

<svelte:head>
	<title>Error {page.status} — Mr. Twin</title>
</svelte:head>

<div
	class="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center px-4 text-center"
>
	<Logo class="mb-6 h-11 w-11" />
	<p class="mb-3 font-mono text-7xl font-semibold tracking-tight text-zinc-200">{page.status}</p>
	<h1 class="mb-2 text-lg font-semibold text-zinc-900">
		{page.error?.message || 'Terjadi kesalahan yang tidak terduga.'}
	</h1>
	<p class="mb-8 text-sm text-zinc-500">
		{#if page.status === 404}
			Halaman atau produk yang kamu cari tidak ditemukan.
		{:else}
			Coba muat ulang halaman, atau kembali beberapa saat lagi.
		{/if}
	</p>
	<Button href={resolve('/')} variant="dark">Kembali ke Katalog</Button>
</div>
