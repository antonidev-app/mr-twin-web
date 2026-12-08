import { apiFetch } from './client';
import type { Banner, Branch, Brand, Paginated, Product } from './types';

export type ProductFilters = {
	display_category?: string;
	brand?: string;
	min_price?: string | number;
	max_price?: string | number;
	q?: string;
	page?: string | number;
	branch_id?: number;
};

export function listProducts(
	filters: ProductFilters = {},
	fetchFn?: typeof fetch,
	token?: string | null
) {
	return apiFetch<Paginated<Product>>('/api/catalog/products', {
		params: filters,
		token,
		fetch: fetchFn
	});
}

export function getProduct(
	id: number | string,
	fetchFn?: typeof fetch,
	token?: string | null,
	branchId?: number | null
) {
	return apiFetch<{ data: Product }>(`/api/catalog/products/${id}`, {
		params: { branch_id: branchId ?? undefined },
		token,
		fetch: fetchFn
	});
}

export function getRelatedProducts(
	id: number | string,
	fetchFn?: typeof fetch,
	token?: string | null,
	branchId?: number | null
) {
	return apiFetch<{ data: Product[] }>(`/api/catalog/products/${id}/related`, {
		params: { branch_id: branchId ?? undefined },
		token,
		fetch: fetchFn
	});
}

export function listBranches(fetchFn?: typeof fetch) {
	return apiFetch<{ data: Branch[] }>('/api/catalog/branches', { fetch: fetchFn });
}

export function listCategories(fetchFn?: typeof fetch) {
	return apiFetch<{ data: string[] }>('/api/catalog/categories', { fetch: fetchFn });
}

export function listBanners(fetchFn?: typeof fetch) {
	return apiFetch<{ data: Banner[] }>('/api/catalog/banners', { fetch: fetchFn });
}

export function listBrands(fetchFn?: typeof fetch) {
	return apiFetch<{ data: Brand[] }>('/api/catalog/brands', { fetch: fetchFn });
}
