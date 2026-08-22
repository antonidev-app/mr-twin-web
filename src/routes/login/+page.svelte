<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import type { PathnameWithSearchOrHash } from '$app/types';
	import { login } from '$lib/api/auth';
	import { ApiError } from '$lib/api/client';
	import { safeRedirectTarget } from '$lib/safe-redirect';
	import { auth } from '$lib/stores/auth.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Button from '$lib/components/Button.svelte';

	let email = $state('');
	let password = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');

	let redirectParam = $derived(page.url.searchParams.get('redirect'));
	let registerHref = $derived(
		(redirectParam
			? `/register?redirect=${encodeURIComponent(redirectParam)}`
			: '/register') as PathnameWithSearchOrHash
	);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			const { customer, token } = await login({ email, password });
			auth.setSession(token, customer);
			goto(resolve(safeRedirectTarget(redirectParam)));
		} catch (err) {
			errorMessage = err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Login — Mr. Twin</title>
</svelte:head>

<div class="mx-auto flex min-h-[calc(100vh-8rem)] max-w-sm flex-col justify-center px-4 py-12">
	<Logo class="mb-6 h-10 w-10" />
	<h1 class="mb-1.5 text-2xl font-medium tracking-tight text-zinc-900">
		Selamat datang kembali
	</h1>
	<p class="mb-7 text-sm text-zinc-500">Masuk untuk lanjut belanja & cek pesanan kamu.</p>

	{#if errorMessage}
		<div class="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
			{errorMessage}
		</div>
	{/if}

	<form onsubmit={submit} class="space-y-4">
		<div>
			<label for="email" class="mb-1.5 block text-sm font-medium text-zinc-700">Email</label>
			<input
				id="email"
				type="email"
				required
				bind:value={email}
				class="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 focus:outline-none"
			/>
		</div>
		<div>
			<label for="password" class="mb-1.5 block text-sm font-medium text-zinc-700">Password</label>
			<input
				id="password"
				type="password"
				required
				bind:value={password}
				class="w-full rounded-xl border border-zinc-200 px-3 py-2.5 text-sm focus:border-accent-500 focus:ring-4 focus:ring-accent-500/10 focus:outline-none"
			/>
		</div>
		<Button type="submit" disabled={submitting} class="w-full">
			{submitting ? 'Memproses...' : 'Login'}
		</Button>
	</form>

	<p class="mt-6 text-center text-sm text-zinc-500">
		Belum punya akun?
		<a href={resolve(registerHref)} class="font-medium text-accent-700 hover:underline">Daftar</a>
	</p>
</div>
