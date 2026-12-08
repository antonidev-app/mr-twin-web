import { apiFetch } from './client';
import type { Order, Paginated, ShippingZone } from './types';

export function listOrders(token: string, fetchFn?: typeof fetch) {
	return apiFetch<Paginated<Order>>('/api/orders', { token, fetch: fetchFn });
}

export function getOrder(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: Order }>(`/api/orders/${id}`, { token, fetch: fetchFn });
}

export function checkout(
	payload: {
		items: { product_id: number; quantity: number }[];
		shipping_name: string;
		shipping_phone: string;
		shipping_address: string | null;
		fulfillment_method: 'delivery' | 'pickup';
		shipping_zone_id: number | null;
		branch_id: number | null;
	},
	token: string,
	fetchFn?: typeof fetch
) {
	return apiFetch<{ data: Order }>('/api/orders', {
		method: 'POST',
		body: payload,
		token,
		fetch: fetchFn
	});
}

export function payOrder(id: number | string, token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ data: Order }>(`/api/orders/${id}/pay`, {
		method: 'POST',
		token,
		fetch: fetchFn
	});
}

export function cancelOrder(id: number | string, token: string) {
	return apiFetch<{ data: Order }>(`/api/orders/${id}/cancel`, { method: 'POST', token });
}

export function completeOrder(id: number | string, token: string) {
	return apiFetch<{ data: Order }>(`/api/orders/${id}/complete`, { method: 'POST', token });
}

export function listShippingZones() {
	return apiFetch<{ data: ShippingZone[] }>('/api/catalog/shipping-zones');
}

export function fileReturn(id: number | string, form: FormData, token: string) {
	return apiFetch(`/api/orders/${id}/returns`, { method: 'POST', body: form, token });
}
