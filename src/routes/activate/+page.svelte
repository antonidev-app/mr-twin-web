<script lang="ts">
	import { onDestroy } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { activate, requestActivationCode } from '$lib/api/auth';
	import { ApiError } from '$lib/api/client';
	import Button from '$lib/components/Button.svelte';
	import Logo from '$lib/components/Logo.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let identifier = $state('');
	let code = $state('');
	let password = $state('');
	let confirmation = $state('');
	// Set once a code has been asked for: the answer to show above the second step.
	let sent = $state('');
	let submitting = $state(false);
	let errorMessage = $state('');
	// Seconds before the code may be asked for again (the server allows one per minute).
	let cooldown = $state(0);
	let timer: ReturnType<typeof setInterval> | undefined;

	function startCooldown() {
		cooldown = 60;
		clearInterval(timer);
		timer = setInterval(() => {
			cooldown -= 1;
			if (cooldown <= 0) clearInterval(timer);
		}, 1000);
	}

	onDestroy(() => clearInterval(timer));

	async function run(action: () => Promise<void>) {
		errorMessage = '';
		submitting = true;
		try {
			await action();
		} catch (err) {
			errorMessage = err instanceof ApiError ? err.message : 'Terjadi kesalahan. Coba lagi.';
		} finally {
			submitting = false;
		}
	}

	function askCode(e?: Event) {
		e?.preventDefault();
		run(async () => {
			sent = (await requestActivationCode(identifier)).message;
			startCooldown();
		});
	}

	function finish(e: SubmitEvent) {
		e.preventDefault();
		run(async () => {
			const { customer, token } = await activate({
				identifier,
				code,
				password,
				password_confirmation: confirmation
			});
			auth.setSession(token, customer);
			toast.show('Akun aktif.');
			await goto(resolve('/'), { invalidateAll: true });
		});
	}
</script>

<svelte:head>
	<title>Aktivasi Akun — Mr. Twin</title>
</svelte:head>

<div class="flex min-h-[calc(100vh-12rem)] items-center justify-center px-3 py-8 sm:px-5">
	<div class="surface w-full max-w-md p-7 sm:p-9">
		<Logo class="mb-6 h-10 w-10" />
		<h1 class="mb-1.5 text-2xl font-medium tracking-tight text-zinc-900">Aktivasi akun</h1>
		<p class="mb-7 text-sm text-zinc-500">
			Pakai nomor HP yang terdaftar di toko. Kalau tidak punya nomor terdaftar, pakai email.
		</p>

		{#if errorMessage}
			<div class="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
				{errorMessage}
			</div>
		{/if}

		{#if !sent}
			<form onsubmit={askCode} class="space-y-4">
				<label class="block text-sm font-medium text-zinc-700">
					Nomor HP atau email
					<input required autocomplete="username" bind:value={identifier} class="field mt-1.5" />
				</label>
				<Button type="submit" disabled={submitting} class="w-full">
					{submitting ? 'Mengirim...' : 'Kirim Kode'}
				</Button>
			</form>
		{:else}
			<p class="mb-4 rounded-lg bg-zinc-100 p-3 text-sm text-zinc-700" role="status">{sent}</p>
			<form onsubmit={finish} class="space-y-4">
				<label class="block text-sm font-medium text-zinc-700">
					Kode 6 digit
					<input
						required
						inputmode="numeric"
						autocomplete="one-time-code"
						pattern="[0-9]{'{'}6{'}'}"
						maxlength="6"
						bind:value={code}
						class="field mt-1.5 font-mono tracking-widest"
					/>
				</label>
				<label class="block text-sm font-medium text-zinc-700">
					Password baru (min. 8 karakter)
					<input
						type="password"
						required
						minlength="8"
						autocomplete="new-password"
						bind:value={password}
						class="field mt-1.5"
					/>
				</label>
				<label class="block text-sm font-medium text-zinc-700">
					Ulangi password
					<input
						type="password"
						required
						autocomplete="new-password"
						bind:value={confirmation}
						class="field mt-1.5"
					/>
				</label>
				<Button type="submit" disabled={submitting} class="w-full">
					{submitting ? 'Memproses...' : 'Aktifkan Akun'}
				</Button>
			</form>
			<div class="mt-4 flex justify-between text-sm font-medium text-accent-700">
				<button type="button" onclick={() => (sent = '')} class="hover:underline">
					Ganti nomor
				</button>
				<button
					type="button"
					onclick={askCode}
					disabled={submitting || cooldown > 0}
					class="hover:underline disabled:cursor-not-allowed disabled:text-zinc-400 disabled:no-underline"
				>
					{cooldown > 0 ? `Kirim ulang kode (${cooldown} dtk)` : 'Kirim ulang kode'}
				</button>
			</div>
			<p class="mt-4 rounded-lg bg-zinc-50 p-3 text-xs leading-relaxed text-zinc-500">
				Tidak menerima kode? Pastikan nomor HP atau email persis sama dengan yang terdaftar di toko
				(nomor diawali 08). Kode hanya dikirim kalau datanya cocok, jadi salah ketik tidak akan
				menampilkan pesan error. Kalau sudah benar tetapi kode tak kunjung datang, hubungi admin
				toko.
			</p>
		{/if}

		<p class="mt-6 text-center text-sm text-zinc-500">
			<a href={resolve('/login')} class="font-medium text-accent-700 hover:underline">
				Kembali ke login
			</a>
		</p>
	</div>
</div>
