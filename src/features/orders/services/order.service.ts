import type { AxiosRequestConfig } from 'axios';
import api, { ApiError } from '@/lib/axios';
import type {
  AccountValidationResult,
  ApiResponse,
  Order,
  OrdersQueryParams,
  PaginatedResponse,
} from '@/types';

export interface ValidateGameAccountPayload {
  game_account_id: string;
  game_server_id?: string | null;
}

export interface CreateOrderPayload {
  game_id?: number;
  product_id: number;
  game_account_id: string;
  game_server_id?: string | null;
}

function buildOrdersQueryParams(params?: OrdersQueryParams): Record<string, number> {
  if (!params) {
    return {};
  }

  const queryParams: Record<string, number> = {};

  if (typeof params.page === 'number' && Number.isInteger(params.page) && params.page > 0) {
    queryParams.page = params.page;
  }

  if (
    typeof params.per_page === 'number' &&
    Number.isInteger(params.per_page) &&
    params.per_page > 0
  ) {
    queryParams.per_page = params.per_page;
  }

  return queryParams;
}

export const orderService = {
  async validateAccount(
    gameId: number,
    payload: ValidateGameAccountPayload
  ): Promise<ApiResponse<AccountValidationResult>> {
    if (!Number.isInteger(gameId) || gameId <= 0) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'ID game tidak valid.',
      });
    }

    const trimmedAccountId = payload.game_account_id.trim();
    const trimmedServerId = payload.game_server_id?.trim();

    const body: ValidateGameAccountPayload = trimmedServerId
      ? {
          game_account_id: trimmedAccountId,
          game_server_id: trimmedServerId,
        }
      : {
          game_account_id: trimmedAccountId,
        };

    const response = await api.post<ApiResponse<AccountValidationResult>>(
      `/games/${encodeURIComponent(String(gameId))}/validate-account`,
      body
    );

    return response.data;
  },

  async createOrder(payload: CreateOrderPayload): Promise<ApiResponse<Order>> {
    if (!Number.isInteger(payload.product_id) || payload.product_id <= 0) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'ID produk tidak valid.',
      });
    }

    if (
      payload.game_id !== undefined &&
      (!Number.isInteger(payload.game_id) || payload.game_id <= 0)
    ) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'ID game tidak valid.',
      });
    }

    const trimmedAccountId = payload.game_account_id.trim();
    const trimmedServerId = payload.game_server_id?.trim();

    const body: CreateOrderPayload = {
      product_id: payload.product_id,
      game_account_id: trimmedAccountId,
      ...(payload.game_id !== undefined ? { game_id: payload.game_id } : {}),
      ...(trimmedServerId ? { game_server_id: trimmedServerId } : {}),
    };

    const response = await api.post<ApiResponse<Order>>('/orders', body);

    return response.data;
  },

  async getOrderById(
    orderId: number,
    config?: AxiosRequestConfig
  ): Promise<Order> {
    if (!Number.isInteger(orderId) || orderId <= 0) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'ID pesanan tidak valid.',
      });
    }

    const response = await api.get<ApiResponse<Order>>(
      `/orders/${encodeURIComponent(String(orderId))}`,
      config
    );

    return response.data.data;
  },

  async getOrders(
    params?: OrdersQueryParams,
    config?: AxiosRequestConfig
  ): Promise<PaginatedResponse<Order>> {
    const queryParams = buildOrdersQueryParams(params);
    const response = await api.get<PaginatedResponse<Order>>('/orders', {
      ...config,
      params: Object.keys(queryParams).length > 0 ? queryParams : undefined,
    });

    return response.data;
  },

  async cancelOrder(orderId: number): Promise<ApiResponse<Order>> {
    if (!Number.isInteger(orderId) || orderId <= 0) {
      throw new ApiError({
        code: 'VALIDATION_ERROR',
        message: 'ID pesanan tidak valid.',
      });
    }

    const response = await api.post<ApiResponse<Order>>(
      `/orders/${encodeURIComponent(String(orderId))}/cancel`
    );

    return response.data;
  },
};
