import { invalidateAll } from '$app/navigation';
import { getProduct } from '$lib/api/catalog';
import type { Branch } from '$lib/api/types';
import { cart } from '$lib/stores/cart.svelte';

/** A cookie rather than localStorage, so server-rendered pages know the branch too. */
export const BRANCH_COOKIE = 'mr_twin_branch';

export const branchPicker = $state({ open: false });

export function chooseBranch(id: number) {
	document.cookie = `${BRANCH_COOKIE}=${id}; path=/; max-age=31536000; samesite=lax`;
	branchPicker.open = false;
	return invalidateAll();
}

export function distanceKm(from: { latitude: number; longitude: number }, branch: Branch) {
	if (branch.latitude === null || branch.longitude === null) return null;

	const rad = (deg: number) => (deg * Math.PI) / 180;
	const a =
		Math.sin(rad(branch.latitude - from.latitude) / 2) ** 2 +
		Math.cos(rad(from.latitude)) *
			Math.cos(rad(branch.latitude)) *
			Math.sin(rad(branch.longitude - from.longitude) / 2) ** 2;

	return 12742 * Math.asin(Math.sqrt(a));
}

/**
 * Sellable stock per product at a branch, also updating the cart to that
 * branch's prices. Products that fail to load are left out.
 */
export async function stockAtBranch(
	productIds: number[],
	branchId: number,
	token?: string | null
): Promise<Record<number, number>> {
	const results = await Promise.allSettled(
		productIds.map((id) => getProduct(id, undefined, token, branchId))
	);

	for (const result of results) {
		if (result.status === 'fulfilled') cart.setPrice(result.value.data.id, result.value.data.price);
	}

	return Object.fromEntries(
		results.flatMap((result) =>
			result.status === 'fulfilled' ? [[result.value.data.id, result.value.data.stock]] : []
		)
	);
}
