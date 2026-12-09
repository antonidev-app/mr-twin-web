import { apiFetch } from './client';
import type { Customer } from './types';

type AuthResponse = { customer: Customer; token: string };

export function register(
	payload: {
		name: string;
		email: string;
		phone?: string;
		password: string;
		password_confirmation: string;
	},
	fetchFn?: typeof fetch
) {
	return apiFetch<AuthResponse>('/api/auth/register', {
		method: 'POST',
		body: payload,
		fetch: fetchFn
	});
}

export function login(payload: { identifier: string; password: string }, fetchFn?: typeof fetch) {
	return apiFetch<AuthResponse>('/api/auth/login', {
		method: 'POST',
		body: payload,
		fetch: fetchFn
	});
}

export function requestActivationCode(identifier: string) {
	return apiFetch<{ message: string }>('/api/auth/activation/code', {
		method: 'POST',
		body: { identifier }
	});
}

export function activate(body: {
	identifier: string;
	code: string;
	password: string;
	password_confirmation: string;
}) {
	return apiFetch<AuthResponse>('/api/auth/activation', { method: 'POST', body });
}

export function logout(token: string, fetchFn?: typeof fetch) {
	return apiFetch<{ message: string }>('/api/auth/logout', {
		method: 'POST',
		token,
		fetch: fetchFn
	});
}

export function forgotPassword(email: string) {
	return apiFetch<{ message: string }>('/api/auth/forgot-password', {
		method: 'POST',
		body: { email }
	});
}

export function resetPassword(body: {
	token: string;
	email: string;
	password: string;
	password_confirmation: string;
}) {
	return apiFetch<{ message: string }>('/api/auth/reset-password', { method: 'POST', body });
}
