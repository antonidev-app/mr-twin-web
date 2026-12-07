<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { resetPassword } from '$lib/api/auth';
	import { ApiError } from '$lib/api/client';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let password = $state('');
	let confirmation = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		errorMessage = '';
		submitting = true;
		try {
			const { message } = await resetPassword({
				token: page.url.searchParams.get('token') ?? '',
				email: page.url.searchParams.get('email') ?? '',
				password,
				password_confirmation: confirmation
			});
			// The server just revoked every session, this one included.
			auth.clear();
			toast.show(message);
			goto(resolve('/login'));
		} catch (err) {
			errorMessage = err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.';
		} finally {
			submitting = false;
		}
	}
</script>

<svelte:head>
	<title>Atur Ulang Password — Mr. Twin</title>
</svelte:head>

<div class="flex min-h-[calc(100vh-12rem)] items-center justify-center px-3 py-8 sm:px-5">
	<div class="surface w-full max-w-md p-7 sm:p-9">
		<h1 class="mb-5 text-2xl font-medium tracking-tight text-zinc-900">Password Baru</h1>

		{#if errorMessage}
			<div class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
				{errorMessage}
			</div>
		{/if}

		<form onsubmit={submit} class="space-y-4">
			<label class="block text-sm font-medium text-zinc-700">
				Password baru (min. 8 karakter)
				<input type="password" required minlength="8" bind:value={password} class="field mt-1.5" />
			</label>
			<label class="block text-sm font-medium text-zinc-700">
				Ulangi password baru
				<input type="password" required bind:value={confirmation} class="field mt-1.5" />
			</label>
			<Button type="submit" disabled={submitting} class="w-full">
				{submitting ? 'Menyimpan...' : 'Simpan Password'}
			</Button>
		</form>

		<p class="mt-6 text-center text-sm">
			<a href={resolve('/forgot-password')} class="font-medium text-accent-700 hover:underline">
				Minta tautan baru
			</a>
		</p>
	</div>
</div>
