export type UserRole = 'customer' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string | null;
  email_verified_at: string | null;
}

export type ProductType = 'currency' | 'membership' | 'wallet_balance';

export type ProductSortOption = 'default' | 'price_asc' | 'price_desc';

export interface CatalogTaxonomyItem {
  name: string;
  slug: string;
}

export interface ProductTypeOption {
  value: ProductType;
  label: string;
}

export interface CatalogFiltersMeta {
  platforms: CatalogTaxonomyItem[];
  genres: CatalogTaxonomyItem[];
  tags: CatalogTaxonomyItem[];
  product_types: ProductTypeOption[];
}

export interface Product {
  id: number;
  game_id: number;
  name: string;
  price: string;
  product_type?: ProductType;
}

export interface ProductsQueryParams {
  game_id?: number;
  q?: string;
  product_type?: ProductType;
  sort?: ProductSortOption;
  page?: number;
  per_page?: number;
}

export interface GamesQueryParams {
  q?: string;
  platform?: string;
  genre?: string;
  tag?: string;
  page?: number;
  per_page?: number;
}

export interface GameDetailQueryParams {
  q?: string;
  product_type?: ProductType;
  sort?: ProductSortOption;
}

export interface Game {
  id: number;
  name: string;
  slug: string;
  thumbnail: string | null;
  requires_server_id: boolean;
  platforms?: CatalogTaxonomyItem[];
  genres?: CatalogTaxonomyItem[];
  tags?: CatalogTaxonomyItem[];
  products?: Product[];
}

export interface GameDetail extends Omit<Game, 'products'> {
  products: Product[];
}

export interface GamesListMeta {
  filters?: CatalogFiltersMeta;
  current_page?: number;
  from?: number | null;
  last_page?: number;
  links?: PaginationLinkItem[];
  path?: string;
  per_page?: number;
  to?: number | null;
  total?: number;
}

export interface GamesApiResponse {
  data: Game[];
  links?: PaginationLinks;
  meta?: GamesListMeta;
}

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'success'
  | 'failed'
  | 'expired';

export type TopUpStatus =
  | 'pending'
  | 'in_flight'
  | 'reconciling'
  | 'success'
  | 'failed';

export interface Order {
  id: number;
  order_number: string;
  game_name?: string | null;
  game_slug?: string | null;
  product_name: string;
  price: string;
  game_account_id: string;
  game_server_id: string | null;
  status: OrderStatus;
  payment_status: PaymentStatus | null;
  top_up_status: TopUpStatus | null;
  failure_message: string | null;
  created_at: string | null;
}

export interface OrdersQueryParams {
  page?: number;
  per_page?: number;
}

export type PaymentStatus =
  | 'pending'
  | 'paid'
  | 'challenged'
  | 'failed'
  | 'cancelled'
  | 'expired'
  | 'refunded';

export interface Payment {
  id: number;
  order_id: number;
  attempt_number: number;
  midtrans_order_id: string;
  amount: string;
  status: PaymentStatus;
  snap_expires_at: string | null;
}

export interface CreatePaymentData {
  payment: Payment;
  snap_token: string;
}

export interface AuthData {
  user: User;
  token: string;
}

export interface AccountValidationResult {
  valid: boolean;
  username: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginationLinkItem {
  url: string | null;
  label: string;
  active: boolean;
}

export interface PaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface PaginationMeta {
  current_page: number;
  from: number | null;
  last_page: number;
  links: PaginationLinkItem[];
  path: string;
  per_page: number;
  to: number | null;
  total: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  links: PaginationLinks;
  meta: PaginationMeta;
}

export interface ApiErrorResponse {
  message: string;
  errors?: Record<string, string[]>;
}

export type ApiErrorCode =
  | 'CONFIGURATION_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VALIDATION_ERROR'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'UNKNOWN_ERROR';
