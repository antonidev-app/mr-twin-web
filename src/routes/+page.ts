import { error } from '@sveltejs/kit';
import { listBanners, listBrands, listCategories, listProducts } from '$lib/api/catalog';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch, parent }) => {
	const { branchId } = await parent();
	const filters = {
		display_category: url.searchParams.get('display_category') ?? undefined,
		brand: url.searchParams.get('brand') ?? undefined,
		min_price: url.searchParams.get('min_price') ?? undefined,
		max_price: url.searchParams.get('max_price') ?? undefined,
		q: url.searchParams.get('q') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	try {
		const [products, categories, banners, brands] = await Promise.all([
			listProducts({ ...filters, branch_id: branchId ?? undefined }, fetch, auth.token),
			listCategories(fetch),
			listBanners(fetch),
			listBrands(fetch)
		]);

		return {
			products,
			categories: categories.data,
			banners: banners.data,
			brands: brands.data,
			filters
		};
	} catch {
		error(503, 'Tidak bisa memuat katalog saat ini. Coba lagi sebentar.');
	}
};
