import { PUBLIC_MIDTRANS_CLIENT_KEY, PUBLIC_MIDTRANS_IS_PRODUCTION } from '$env/static/public';

declare global {
	interface Window {
		snap: {
			pay: (
				token: string,
				options?: {
					onSuccess?: (result: unknown) => void;
					onPending?: (result: unknown) => void;
					onError?: (result: unknown) => void;
					onClose?: () => void;
				}
			) => void;
		};
	}
}

let scriptPromise: Promise<void> | null = null;

// Popup callbacks below are UX-only — actual payment/order state is only
// ever trusted from the server (webhook-driven), never from what Snap's
// callback claims happened client-side.
export function loadMidtransSnap(): Promise<void> {
	if (scriptPromise) return scriptPromise;

	scriptPromise = new Promise((resolve, reject) => {
		const script = document.createElement('script');
		script.src =
			PUBLIC_MIDTRANS_IS_PRODUCTION === 'true'
				? 'https://app.midtrans.com/snap/snap.js'
				: 'https://app.sandbox.midtrans.com/snap/snap.js';
		script.setAttribute('data-client-key', PUBLIC_MIDTRANS_CLIENT_KEY);
		script.onload = () => resolve();
		script.onerror = () => reject(new Error('Gagal memuat Midtrans Snap.'));
		document.head.appendChild(script);
	});

	return scriptPromise;
}
