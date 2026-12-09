<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { login } from '$lib/api/auth';
	import { ApiError } from '$lib/api/client';
	import { safeRedirectTarget } from '$lib/safe-redirect';
	import { auth } from '$lib/stores/auth.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import Button from '$lib/components/Button.svelte';

	let identifier = $state('');
	let password = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');

	let redirectParam = $derived(page.url.searchParams.get('redirect'));
	let registerHref = $derived(
		(redirectParam ? `/register?redirect=${encodeURIComponent(redirectParam)}` : '/register') as '/'
	);

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';
		submitting = true;

		try {
			const { customer, token } = await login({ identifier, password });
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

<div class="flex min-h-[calc(100vh-12rem)] items-center justify-center px-3 py-8 sm:px-5">
	<div class="surface w-full max-w-md p-7 sm:p-9">
		<Logo class="mb-6 h-10 w-10" />
		<h1 class="mb-1.5 text-2xl font-medium tracking-tight text-zinc-900">Selamat datang kembali</h1>
		<p class="mb-7 text-sm text-zinc-500">Masuk untuk lanjut belanja & cek pesanan kamu.</p>

		{#if errorMessage}
			<div class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
				{errorMessage}
			</div>
		{/if}

		<form onsubmit={submit} class="space-y-4">
			<div>
				<label for="identifier" class="mb-1.5 block text-sm font-medium text-zinc-700">
					Nomor HP atau email
				</label>
				<input
					id="identifier"
					required
					autocomplete="username"
					bind:value={identifier}
					class="field"
				/>
			</div>
			<div>
				<label for="password" class="mb-1.5 block text-sm font-medium text-zinc-700">Password</label
				>
				<input id="password" type="password" required bind:value={password} class="field" />
			</div>
			<Button type="submit" disabled={submitting} class="w-full">
				{submitting ? 'Memproses...' : 'Login'}
			</Button>
		</form>

		<p class="mt-4 text-center text-sm">
			<a href={resolve('/forgot-password')} class="font-medium text-accent-700 hover:underline">
				Lupa password?
			</a>
		</p>

		<p class="mt-6 rounded-lg bg-zinc-100 p-3 text-center text-sm text-zinc-600">
			Sudah pernah belanja di toko, atau lupa password akun nomor HP?
			<a href={resolve('/activate')} class="font-medium text-accent-700 hover:underline">
				Aktivasi dengan kode
			</a>
		</p>

		<p class="mt-4 text-center text-sm text-zinc-500">
			Belum punya akun?
			<a href={resolve(registerHref)} class="font-medium text-accent-700 hover:underline">Daftar</a>
		</p>
	</div>
</div>
