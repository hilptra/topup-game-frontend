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
  | 'expired'
  | 'cancelled';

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
  late_settlement_detected?: boolean;
  is_simulated?: boolean;
  environment?: 'demo' | null;
  failure_message: string | null;
  expires_at?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  can_cancel?: boolean;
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

export type AdminDashboardGroupBy = 'day' | 'week' | 'month' | 'year';

export interface AdminDashboardQueryParams {
  from?: string;
  to?: string;
  compare_from?: string;
  compare_to?: string;
  group_by?: AdminDashboardGroupBy;
}

export interface AdminDashboardComparisonMetric<TValue = number> {
  current: TValue;
  previous: TValue;
  change_percent: number | null;
}

export interface AdminDashboardSummary {
  total_orders: number;
  total_revenue: string;
  successful_top_ups: number;
  payments_needing_reconciliation: number;
  top_ups_needing_reconciliation: number;
  comparison: {
    from: string;
    to: string;
    metrics: {
      total_orders: AdminDashboardComparisonMetric<number>;
      successful_top_ups: AdminDashboardComparisonMetric<number>;
      payments_needing_reconciliation: AdminDashboardComparisonMetric<number>;
      top_ups_needing_reconciliation: AdminDashboardComparisonMetric<number>;
      total_revenue: AdminDashboardComparisonMetric<string>;
    };
  } | null;
}

export interface AdminRevenueOverTimePoint {
  bucket: string;
  label: string;
  revenue: string;
  paid_transactions_count: number;
}

export interface AdminTransactionTrendPoint {
  bucket: string;
  label: string;
  orders_count: number;
  payments_by_status: Record<PaymentStatus, number>;
}

export interface AdminBestSellingGame {
  game_id: number;
  game_name: string;
  game_slug: string;
  successful_transactions_count: number;
  total_revenue: string;
}

export interface AdminBestSellingProduct {
  product_id: number;
  product_name: string;
  game_id: number;
  game_name: string;
  successful_transactions_count: number;
  total_revenue: string;
}

export interface AdminRecentOrderItem {
  id: number;
  order_number: string;
  game_name: string | null;
  product_name: string;
  price: string;
  status: OrderStatus;
  payment_status: PaymentStatus | null;
  top_up_status: TopUpStatus | null;
  created_at: string | null;
}

export interface AdminAttentionPaymentItem {
  payment_id: number;
  order_id: number;
  order_number: string | null;
  order_status: OrderStatus | null;
  midtrans_order_id: string;
  payment_status: PaymentStatus;
  provider_status: string | null;
  amount: string;
  created_at: string | null;
}

export interface AdminAttentionTopUpItem {
  top_up_transaction_id: number;
  order_id: number;
  order_number: string | null;
  order_status: OrderStatus | null;
  status: TopUpStatus;
  reconciliation_required: boolean;
  attempt_count: number;
  submitted_at: string | null;
}

export interface AdminRecentActivityItem {
  id: number;
  admin_name: string | null;
  action: string;
  target_type: string | null;
  target_id: number | null;
  description: string | null;
  created_at: string | null;
}

export interface AdminDashboardData {
  filters: {
    from: string;
    to: string;
    compare_from: string | null;
    compare_to: string | null;
    group_by: AdminDashboardGroupBy;
    timezone: string;
  };
  total_orders: number;
  orders_by_status: Record<OrderStatus, number>;
  total_revenue: string;
  payments_needing_reconciliation: number;
  top_ups_needing_reconciliation: number;
  top_ups_by_status: Record<TopUpStatus, number>;
  summary: AdminDashboardSummary;
  charts: {
    revenue_over_time: AdminRevenueOverTimePoint[];
    transaction_trends: AdminTransactionTrendPoint[];
    payment_comparison: Record<PaymentStatus, number>;
    top_up_trends: Record<TopUpStatus, number>;
    best_selling_games: AdminBestSellingGame[];
    best_selling_products: AdminBestSellingProduct[];
    order_status_distribution: Record<OrderStatus, number>;
  };
  widgets: {
    recent_orders: AdminRecentOrderItem[];
    payment_status_summary: Record<PaymentStatus, number>;
    top_up_status_summary: Record<TopUpStatus, number>;
    attention_items: {
      payments: AdminAttentionPaymentItem[];
      top_ups: AdminAttentionTopUpItem[];
    };
    best_selling_games: AdminBestSellingGame[];
    best_selling_products: AdminBestSellingProduct[];
    recent_admin_activities: AdminRecentActivityItem[];
  };
}

export interface AdminGameTaxonomyOption {
  id: number;
  name: string;
  slug: string;
}

export interface AdminGameTaxonomyItem extends AdminGameTaxonomyOption {
  is_active: boolean;
}

export interface AdminGame {
  id: number;
  name: string;
  slug: string;
  thumbnail: string | null;
  requires_server_id: boolean;
  is_active: boolean;
  products_count: number;
  platform_ids?: number[];
  genre_ids?: number[];
  tag_ids?: number[];
  platforms?: AdminGameTaxonomyItem[];
  genres?: AdminGameTaxonomyItem[];
  tags?: AdminGameTaxonomyItem[];
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminGamesFiltersMeta {
  platforms: AdminGameTaxonomyOption[];
  genres: AdminGameTaxonomyOption[];
  tags: AdminGameTaxonomyOption[];
}

export interface AdminGamesQueryParams {
  q?: string;
  is_active?: boolean;
  platform?: string;
  genre?: string;
  tag?: string;
  page?: number;
  per_page?: number;
}

export interface AdminGamesListMeta extends PaginationMeta {
  filters: AdminGamesFiltersMeta;
}

export interface AdminGamesApiResponse {
  data: AdminGame[];
  links: PaginationLinks;
  meta: AdminGamesListMeta;
}

export interface CreateAdminGamePayload {
  name: string;
  slug?: string | null;
  thumbnail?: string | null;
  requires_server_id?: boolean;
  is_active?: boolean;
  platform_ids?: number[];
  genre_ids?: number[];
  tag_ids?: number[];
}

export interface UpdateAdminGamePayload {
  name?: string;
  slug?: string;
  thumbnail?: string | null;
  requires_server_id?: boolean;
  is_active?: boolean;
  platform_ids?: number[];
  genre_ids?: number[];
  tag_ids?: number[];
}

export type AdminProductType = ProductType;

export interface AdminProductGame {
  id: number;
  name: string;
  slug: string;
  is_active: boolean;
}

export interface AdminProduct {
  id: number;
  game_id: number;
  game?: AdminProductGame;
  name: string;
  price: string;
  base_price: string | null;
  product_type: AdminProductType;
  product_type_label: string | null;
  sort_order: number;
  is_active: boolean;
  orders_count: number;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminProductFilters {
  games: AdminProductGame[];
  product_types: ProductTypeOption[];
}

export interface AdminProductsQueryParams {
  q?: string;
  game_id?: number;
  product_type?: AdminProductType;
  is_active?: boolean;
  sort?: ProductSortOption;
  page?: number;
  per_page?: number;
}

export interface AdminProductsListMeta extends PaginationMeta {
  filters: AdminProductFilters;
}

export interface AdminProductsApiResponse {
  data: AdminProduct[];
  links: PaginationLinks;
  meta: AdminProductsListMeta;
}

export interface CreateAdminProductPayload {
  game_id: number;
  name: string;
  price: string;
  base_price?: string | null;
  product_type?: AdminProductType;
  sort_order?: number;
  is_active?: boolean;
}

export interface UpdateAdminProductPayload {
  game_id?: number;
  name?: string;
  price?: string;
  base_price?: string | null;
  product_type?: AdminProductType;
  sort_order?: number;
  is_active?: boolean;
}

export interface AdminOrderCustomer {
  id: number;
  name: string;
  email: string;
}

export interface AdminOrderProductGame {
  id: number;
  name: string;
  slug: string;
}

export interface AdminOrderProduct {
  id: number;
  name: string;
  game: AdminOrderProductGame | null;
}

export interface AdminOrderPaymentAttempt {
  attempt_number: number;
  payment_method: string | null;
  midtrans_order_id: string;
  midtrans_transaction_id: string | null;
  amount: string;
  status: PaymentStatus;
  provider_status: string | null;
  fraud_status: string | null;
  paid_at: string | null;
  snap_expires_at: string | null;
  created_at: string | null;
}

export interface AdminOrderTopUpTransaction {
  provider: string;
  provider_reference_id: string | null;
  status: TopUpStatus;
  is_simulated?: boolean;
  environment?: 'demo' | null;
  attempt_count: number;
  submitted_at: string | null;
  reconciliation_required: boolean;
}

export interface AdminOrder {
  id: number;
  order_number: string;
  status: OrderStatus;
  game_account_id: string;
  game_server_id: string | null;
  product_name_snapshot: string;
  price_snapshot: string;
  customer?: AdminOrderCustomer | null;
  product?: AdminOrderProduct | null;
  latest_payment?: AdminOrderPaymentAttempt | null;
  payments?: AdminOrderPaymentAttempt[];
  top_up_transaction?: AdminOrderTopUpTransaction | null;
  needs_reconciliation: boolean;
  expires_at?: string | null;
  cancelled_at?: string | null;
  cancellation_reason?: string | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminOrderFiltersMeta {
  order_statuses: OrderStatus[];
  payment_statuses: PaymentStatus[];
  top_up_statuses: TopUpStatus[];
}

export interface AdminOrdersQueryParams {
  q?: string;
  status?: OrderStatus;
  payment_status?: PaymentStatus;
  top_up_status?: TopUpStatus;
  needs_reconciliation?: boolean;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
}

export interface AdminOrdersListMeta extends PaginationMeta {
  filters: AdminOrderFiltersMeta;
}

export interface AdminOrdersApiResponse {
  data: AdminOrder[];
  links: PaginationLinks;
  meta: AdminOrdersListMeta;
}

export type AdminPaymentReconciliationReason =
  | 'challenged'
  | 'snap_uncertain'
  | 'stale_snap_request'
  | 'late_settlement';

export interface AdminPaymentOrderSummary {
  id: number;
  order_number: string;
  status: OrderStatus;
  product_name_snapshot: string;
  price_snapshot: string;
  game_account_id: string;
  game_server_id: string | null;
  customer: AdminOrderCustomer | null;
  product: AdminOrderProduct | null;
}

export interface AdminPaymentAttemptItem extends AdminOrderPaymentAttempt {
  id: number;
}

export interface AdminPayment {
  id: number;
  order_id: number;
  attempt_number: number;
  payment_method: string | null;
  midtrans_order_id: string;
  midtrans_transaction_id: string | null;
  amount: string;
  status: PaymentStatus;
  provider_status: string | null;
  fraud_status: string | null;
  has_snap_token: boolean;
  paid_at: string | null;
  snap_requested_at: string | null;
  snap_expires_at: string | null;
  needs_reconciliation: boolean;
  reconciliation_reason: AdminPaymentReconciliationReason | string | null;
  order?: AdminPaymentOrderSummary | null;
  order_attempts?: AdminPaymentAttemptItem[];
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminPaymentFiltersMeta {
  statuses: PaymentStatus[];
  payment_methods: string[];
}

export interface AdminPaymentsQueryParams {
  q?: string;
  status?: PaymentStatus;
  payment_method?: string;
  needs_reconciliation?: boolean;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
}

export interface AdminPaymentsListMeta extends PaginationMeta {
  filters: AdminPaymentFiltersMeta;
}

export interface AdminPaymentsApiResponse {
  data: AdminPayment[];
  links: PaginationLinks;
  meta: AdminPaymentsListMeta;
}

export type AdminTopUpReconciliationReason =
  | 'reconciliation_required'
  | 'reconciling';

export interface AdminTopUpLatestPayment {
  id: number;
  status: PaymentStatus | null;
  payment_method: string | null;
  midtrans_order_id: string;
  paid_at: string | null;
}

export interface AdminTopUpOrderSummary extends AdminPaymentOrderSummary {
  latest_payment: AdminTopUpLatestPayment | null;
}

export interface AdminTopUp {
  id: number;
  order_id: number;
  provider: string;
  provider_reference_id: string | null;
  status: TopUpStatus;
  is_simulated?: boolean;
  environment?: 'demo' | null;
  attempt_count: number;
  submitted_at: string | null;
  reconciliation_required: boolean;
  needs_reconciliation: boolean;
  reconciliation_reason: AdminTopUpReconciliationReason | string | null;
  order?: AdminTopUpOrderSummary | null;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminTopUpFiltersMeta {
  statuses: TopUpStatus[];
  providers: string[];
}

export interface AdminTopUpsQueryParams {
  q?: string;
  status?: TopUpStatus;
  provider?: string;
  reconciliation_required?: boolean;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
}

export interface AdminTopUpsListMeta extends PaginationMeta {
  filters: AdminTopUpFiltersMeta;
}

export interface AdminTopUpsApiResponse {
  data: AdminTopUp[];
  links: PaginationLinks;
  meta: AdminTopUpsListMeta;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  is_verified: boolean;
  email_verified_at: string | null;
  orders_count: number;
  paid_orders_count: number;
  completed_orders_count: number;
  total_spending: string;
  created_at: string | null;
  updated_at: string | null;
}

export interface AdminUserFiltersMeta {
  roles: UserRole[];
}

export interface AdminUsersQueryParams {
  q?: string;
  role?: UserRole;
  verified?: boolean;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
}

export interface AdminUsersListMeta extends PaginationMeta {
  filters: AdminUserFiltersMeta;
}

export interface AdminUsersApiResponse {
  data: AdminUser[];
  links: PaginationLinks;
  meta: AdminUsersListMeta;
}

export interface AdminAuditLogActor {
  id: number;
  name: string;
  email: string;
}

export interface AdminAuditLogMetadata {
  changed_fields?: string[];
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  taxonomy?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface AdminAuditLog {
  id: number;
  action: string;
  description: string | null;
  target_type: string | null;
  target_id: number | null;
  admin_user?: AdminAuditLogActor | null;
  ip_address: string | null;
  metadata: AdminAuditLogMetadata | null;
  created_at: string | null;
}

export interface AdminAuditLogFilterAdmin {
  id: number;
  name: string;
  email: string;
}

export interface AdminAuditLogFiltersMeta {
  actions: string[];
  target_types: string[];
  admins: AdminAuditLogFilterAdmin[];
}

export interface AdminAuditLogsQueryParams {
  q?: string;
  action?: string;
  admin_user_id?: number;
  target_type?: string;
  from?: string;
  to?: string;
  page?: number;
  per_page?: number;
}

export interface AdminAuditLogsListMeta extends PaginationMeta {
  filters: AdminAuditLogFiltersMeta;
}

export interface AdminAuditLogsApiResponse {
  data: AdminAuditLog[];
  links: PaginationLinks;
  meta: AdminAuditLogsListMeta;
}
