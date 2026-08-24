import { error } from '@sveltejs/kit';
import { listBanners, listCategories, listProducts } from '$lib/api/catalog';
import { auth } from '$lib/stores/auth.svelte';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ url, fetch }) => {
	const filters = {
		display_category: url.searchParams.get('display_category') ?? undefined,
		brand: url.searchParams.get('brand') ?? undefined,
		min_price: url.searchParams.get('min_price') ?? undefined,
		max_price: url.searchParams.get('max_price') ?? undefined,
		q: url.searchParams.get('q') ?? undefined,
		page: url.searchParams.get('page') ?? undefined
	};

	try {
		const [products, categories, banners] = await Promise.all([
			listProducts(filters, fetch, auth.token),
			listCategories(fetch),
			listBanners(fetch)
		]);

		return { products, categories: categories.data, banners: banners.data, filters };
	} catch {
		error(503, 'Tidak bisa memuat katalog saat ini. Coba lagi sebentar.');
	}
};
