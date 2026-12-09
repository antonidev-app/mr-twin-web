<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { changePassword, getProfile, updateProfile } from '$lib/api/account';
	import { ApiError } from '$lib/api/client';
	import AddressBook from '$lib/components/AddressBook.svelte';
	import Button from '$lib/components/Button.svelte';
	import { auth } from '$lib/stores/auth.svelte';
	import { toast } from '$lib/stores/toast.svelte';

	let loaded = $state(false);
	let saving = $state(false);
	let email = $state('');
	let profile = $state({
		name: '',
		phone: '',
		company_name: '',
		tax_id: '',
		company_address: ''
	});
	let passwords = $state({ current_password: '', password: '', password_confirmation: '' });

	onMount(async () => {
		if (!auth.isLoggedIn) {
			goto(resolve('/login?redirect=/account'));
			return;
		}
		try {
			const { data } = await getProfile(auth.token!);
			email = data.email ?? data.verified_phone ?? '';
			profile = {
				name: data.name,
				phone: data.phone ?? '',
				company_name: data.company_name ?? '',
				tax_id: data.tax_id ?? '',
				company_address: data.company_address ?? ''
			};
			loaded = true;
		} catch {
			toast.show('Gagal memuat akun.', 'error');
		}
	});

	async function run(action: () => Promise<void>) {
		saving = true;
		try {
			await action();
		} catch (err) {
			toast.show(err instanceof ApiError ? err.message : 'Gagal menyimpan.', 'error');
		} finally {
			saving = false;
		}
	}

	function saveProfile(e: SubmitEvent) {
		e.preventDefault();
		run(async () => {
			const { data } = await updateProfile(profile, auth.token!);
			auth.setSession(auth.token!, data);
			toast.show('Profil disimpan.');
		});
	}

	function savePassword(e: SubmitEvent) {
		e.preventDefault();
		run(async () => {
			await changePassword(passwords, auth.token!);
			passwords = { current_password: '', password: '', password_confirmation: '' };
			toast.show('Password diperbarui.');
		});
	}
</script>

<svelte:head>
	<title>Akun Saya — Mr. Twin</title>
</svelte:head>

<div class="px-3 pt-2 pb-4 sm:px-5">
	<h1 class="mb-5 text-3xl font-medium tracking-tight text-zinc-900">Akun Saya</h1>

	{#if !loaded}
		<div class="h-56 animate-pulse rounded-lg bg-white"></div>
	{:else}
		<div class="grid gap-4 md:grid-cols-2 md:items-start">
			<div class="space-y-4">
				<form onsubmit={saveProfile} class="surface space-y-3 p-6">
					<h2 class="text-sm font-semibold text-zinc-900">Profil</h2>
					<p class="text-sm text-zinc-500">{email}</p>
					<label class="block text-sm text-zinc-700">
						Nama
						<input required bind:value={profile.name} class="field mt-1" />
					</label>
					<label class="block text-sm text-zinc-700">
						No. Telepon
						<input bind:value={profile.phone} class="field mt-1" />
					</label>

					<h2 class="pt-3 text-sm font-semibold text-zinc-900">Data Perusahaan (opsional)</h2>
					<label class="block text-sm text-zinc-700">
						Nama Perusahaan
						<input bind:value={profile.company_name} class="field mt-1" />
					</label>
					<label class="block text-sm text-zinc-700">
						NPWP
						<input bind:value={profile.tax_id} maxlength="30" class="field mt-1" />
					</label>
					<label class="block text-sm text-zinc-700">
						Alamat Perusahaan
						<textarea bind:value={profile.company_address} rows="3" class="field mt-1"></textarea>
					</label>
					<Button type="submit" disabled={saving}>Simpan Profil</Button>
				</form>

				<form onsubmit={savePassword} class="surface space-y-3 p-6">
					<h2 class="text-sm font-semibold text-zinc-900">Ganti Password</h2>
					<label class="block text-sm text-zinc-700">
						Password saat ini
						<input
							type="password"
							required
							bind:value={passwords.current_password}
							class="field mt-1"
						/>
					</label>
					<label class="block text-sm text-zinc-700">
						Password baru (min. 8 karakter)
						<input
							type="password"
							required
							minlength="8"
							bind:value={passwords.password}
							class="field mt-1"
						/>
					</label>
					<label class="block text-sm text-zinc-700">
						Ulangi password baru
						<input
							type="password"
							required
							bind:value={passwords.password_confirmation}
							class="field mt-1"
						/>
					</label>
					<Button type="submit" disabled={saving}>Ganti Password</Button>
				</form>
			</div>

			<AddressBook />
		</div>
	{/if}
</div>
