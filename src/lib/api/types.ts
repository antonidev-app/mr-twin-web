export type Product = {
	id: number;
	name: string;
	sku: string;
	price: number;
	stock: number;
	description: string | null;
	images: string[];
	display_category: string | null;
	brand: string | null;
};

export type Banner = {
	id: number;
	title: string;
	image: string | null;
	link_url: string | null;
};

export type PaginationLinks = {
	first: string | null;
	last: string | null;
	prev: string | null;
	next: string | null;
};

export type PaginationMeta = {
	current_page: number;
	last_page: number;
	per_page: number;
	total: number;
	from: number | null;
	to: number | null;
};

export type Paginated<T> = {
	data: T[];
	links: PaginationLinks;
	meta: PaginationMeta;
};

export type Customer = {
	id: number;
	name: string;
	/** null for accounts activated by WhatsApp. */
	email: string | null;
	verified_phone?: string | null;
	phone: string | null;
	company_name: string | null;
	tax_id: string | null;
	company_address: string | null;
};

export type OrderReturn = {
	id: number;
	return_number: string;
	status: string;
	reason: string;
	admin_note: string | null;
	refund_amount: number;
	refunded_at: string | null;
	items: { id: number; item_name: string; quantity: number }[];
};

export type OrderItem = {
	id: number;
	/** Only on the order detail. */
	returnable_quantity?: number;
	item_name: string;
	sku: string | null;
	unit_price: number;
	quantity: number;
	subtotal: number;
};

export type Order = {
	id: number;
	order_number: string;
	status: string;
	payment_status: string;
	payment_method: string | null;
	paid_at: string | null;
	expires_at: string | null;
	snap_token: string | null;
	total_amount: number;
	shipping_name: string;
	shipping_phone: string;
	/** Null for pickup orders. */
	shipping_address: string | null;
	fulfillment_method: 'delivery' | 'pickup';
	/** Set once paid and until the order is handed over. */
	pickup_code: string | null;
	/** Null for orders placed before branches existed. */
	branch_name: string | null;
	branch?: Pick<Branch, 'name' | 'address' | 'city' | 'phone'> | null;
	seller: { name: string; address: string | null };
	company_name: string | null;
	tax_id: string | null;
	shipping_zone_name: string | null;
	shipping_cost: number;
	courier: string | null;
	tracking_number: string | null;
	shipped_at: string | null;
	created_at: string;
	items: OrderItem[];
	can_return: boolean;
	return_deadline: string | null;
	/** Only on the order detail. */
	returns?: OrderReturn[];
};

export type Branch = {
	id: number;
	name: string;
	address: string | null;
	city: string | null;
	phone: string | null;
	latitude: number | null;
	longitude: number | null;
};

export type ShippingZone = {
	id: number;
	name: string;
	rate: number;
};

export type Address = {
	id: number;
	label: string;
	recipient_name: string;
	phone: string;
	address: string;
	shipping_zone_id: number | null;
	is_default: boolean;
};

export type Brand = {
	id: number;
	name: string;
	logo: string | null;
	products_count: number;
};
