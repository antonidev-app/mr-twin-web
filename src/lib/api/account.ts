import { apiFetch } from './client';
import type { Address, Customer } from './types';

export type ProfileInput = Omit<Customer, 'id' | 'email'>;
export type AddressInput = Omit<Address, 'id'>;

export function getProfile(token: string) {
	return apiFetch<{ data: Customer }>('/api/me', { token });
}

export function updateProfile(body: ProfileInput, token: string) {
	return apiFetch<{ data: Customer }>('/api/me', { method: 'PUT', body, token });
}

export function changePassword(
	body: { current_password: string; password: string; password_confirmation: string },
	token: string
) {
	return apiFetch<{ message: string }>('/api/me/password', { method: 'PUT', body, token });
}

export function listAddresses(token: string) {
	return apiFetch<{ data: Address[] }>('/api/me/addresses', { token });
}

export function createAddress(body: AddressInput, token: string) {
	return apiFetch<{ data: Address }>('/api/me/addresses', { method: 'POST', body, token });
}

export function updateAddress(id: number, body: AddressInput, token: string) {
	return apiFetch<{ data: Address }>(`/api/me/addresses/${id}`, { method: 'PUT', body, token });
}

export function deleteAddress(id: number, token: string) {
	return apiFetch<void>(`/api/me/addresses/${id}`, { method: 'DELETE', token });
}
