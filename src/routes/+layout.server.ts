import { listBranches } from '$lib/api/catalog';
import { BRANCH_COOKIE } from '$lib/branch.svelte';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = async ({ cookies, fetch }) => {
	// Without the list the shop still works, showing stock across all branches.
	const branches = await listBranches(fetch)
		.then((result) => result.data)
		.catch(() => []);
	const saved = Number(cookies.get(BRANCH_COOKIE));

	return { branches, branchId: branches.find((b) => b.id === saved)?.id ?? null };
};
