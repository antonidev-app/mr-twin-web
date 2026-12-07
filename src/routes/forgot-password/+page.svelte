<script lang="ts">
	import { resolve } from '$app/paths';
	import { forgotPassword } from '$lib/api/auth';
	import { ApiError } from '$lib/api/client';
	import Button from '$lib/components/Button.svelte';

	let email = $state('');
	let submitting = $state(false);
	let message = $state('');
	let errorMessage = $state('');

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';
		submitting = true;
		try {
			message = (await forgotPassword(email)).message;
		} catch (err) {
			errorMessage = err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Lupa Password — Mr. Twin</title>
</svelte:head>

<div class="flex min-h-[calc(100vh-12rem)] items-center justify-center px-3 py-8 sm:px-5">
	<div class="surface w-full max-w-md p-7 sm:p-9">
		<h1 class="mb-5 text-2xl font-medium tracking-tight text-zinc-900">Lupa Password</h1>

		{#if message}
			<p class="rounded-lg bg-zinc-50 p-4 text-sm text-zinc-600">{message}</p>
		{:else}
			{#if errorMessage}
				<div class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
					{errorMessage}
				</div>
			{/if}
			<form onsubmit={submit} class="space-y-4">
				<label class="block text-sm font-medium text-zinc-700">
					Email akun kamu
					<input type="email" required bind:value={email} class="field mt-1.5" />
				</label>
				<Button type="submit" disabled={submitting} class="w-full">
					{submitting ? 'Mengirim...' : 'Kirim Tautan'}
				</Button>
			</form>
		{/if}

		<p class="mt-6 text-center text-sm">
			<a href={resolve('/login')} class="font-medium text-accent-700 hover:underline">
				Kembali ke Login
			</a>
		</p>
	</div>
</div>
