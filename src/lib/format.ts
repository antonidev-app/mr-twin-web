export function formatPrice(value: number): string {
	return new Intl.NumberFormat('id-ID', {
		style: 'currency',
		currency: 'IDR',
		maximumFractionDigits: 0
	}).format(value);
}

const STATUS_STYLES: Record<string, string> = {
	pending: 'bg-warning-100 text-warning-800',
	processing: 'bg-blue-100 text-blue-700',
	shipped: 'bg-purple-100 text-purple-700',
	completed: 'bg-green-100 text-green-700',
	cancelled: 'bg-red-100 text-red-700'
};

export function orderStatusClass(status: string): string {
	return STATUS_STYLES[status] ?? 'bg-zinc-100 text-zinc-600';
}

const PAYMENT_STATUS_STYLES: Record<string, string> = {
	unpaid: 'bg-warning-100 text-warning-800',
	paid: 'bg-green-100 text-green-700',
	failed: 'bg-red-100 text-red-700',
	expired: 'bg-zinc-100 text-zinc-600'
};

export function paymentStatusClass(status: string): string {
	return PAYMENT_STATUS_STYLES[status] ?? 'bg-zinc-100 text-zinc-600';
}

export function formatCountdown(totalSeconds: number): string {
	const s = Math.max(0, totalSeconds);
	const hours = Math.floor(s / 3600);
	const minutes = Math.floor((s % 3600) / 60);
	const seconds = s % 60;
	const pad = (n: number) => String(n).padStart(2, '0');

	return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}

/** A pickup order's `shipped` means it waits at the branch. */
export function orderStatusLabel(order: { status: string; fulfillment_method: string }): string {
	return order.status === 'shipped' && order.fulfillment_method === 'pickup'
		? 'siap diambil'
		: order.status;
}
