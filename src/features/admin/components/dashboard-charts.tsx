'use client';

import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatRupiah } from '@/features/catalog/utils/format-currency';
import type { AdminDashboardData, OrderStatus, PaymentStatus, TopUpStatus } from '@/types';

interface DashboardChartsProps {
  charts: AdminDashboardData['charts'] | undefined;
  isLoading: boolean;
}

const PAYMENT_CHART_COLORS: Record<PaymentStatus, string> = {
  paid: '#10b981',
  pending: '#f59e0b',
  challenged: '#eab308',
  failed: '#f43f5e',
  cancelled: '#94a3b8',
  expired: '#64748b',
  refunded: '#06b6d4',
};

const ORDER_CHART_COLORS: Record<OrderStatus, string> = {
  pending: '#f59e0b',
  paid: '#06b6d4',
  processing: '#6366f1',
  success: '#10b981',
  failed: '#f43f5e',
  expired: '#64748b',
  cancelled: '#94a3b8',
};

const TOP_UP_CHART_COLORS: Record<TopUpStatus, string> = {
  success: '#10b981',
  pending: '#06b6d4',
  in_flight: '#6366f1',
  reconciling: '#f59e0b',
  failed: '#f43f5e',
};

function ChartCard({
  title,
  subtitle,
  isLoading,
  isEmpty,
  emptyMessage = 'Belum ada data transaksi pada periode ini.',
  children,
}: {
  title: string;
  subtitle?: string;
  isLoading: boolean;
  isEmpty: boolean;
  emptyMessage?: string;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-col gap-0.5">
        <h2 className="text-sm font-bold text-foreground">{title}</h2>
        {subtitle && (
          <p className="text-xs text-muted-foreground">{subtitle}</p>
        )}
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <Skeleton className="h-64 w-full rounded-xl" />
        ) : isEmpty ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-background/40 px-4 text-center">
            <BarChart3 className="h-6 w-6 text-slate-500" aria-hidden="true" />
            <p className="text-xs font-medium text-muted-foreground">
              {emptyMessage}
            </p>
          </div>
        ) : (
          <div className="h-64 w-full">{children}</div>
        )}
      </CardContent>
    </Card>
  );
}

const TOOLTIP_CONTENT_STYLE = {
  backgroundColor: '#141e33',
  border: '1px solid #334155',
  borderRadius: '12px',
  color: '#f8fafc',
  fontSize: '12px',
};

export function DashboardCharts({ charts, isLoading }: DashboardChartsProps) {
  const [hiddenPaymentStatuses, setHiddenPaymentStatuses] = useState<
    Record<string, boolean>
  >({});
  const [hiddenOrderStatuses, setHiddenOrderStatuses] = useState<
    Record<string, boolean>
  >({});

  const revenueData = (charts?.revenue_over_time ?? []).map((item) => ({
    label: item.label,
    revenue: Number(item.revenue),
    paid_transactions_count: item.paid_transactions_count,
  }));

  const hasRevenueData = revenueData.some(
    (d) => d.revenue > 0 || d.paid_transactions_count > 0
  );

  const transactionData = (charts?.transaction_trends ?? []).map((item) => ({
    label: item.label,
    orders_count: item.orders_count,
  }));

  const hasTransactionData = transactionData.some((d) => d.orders_count > 0);

  const paymentComparisonData = charts
    ? (Object.entries(charts.payment_comparison) as Array<[PaymentStatus, number]>).map(
        ([status, count]) => ({
          key: status,
          name: status.toUpperCase(),
          count,
          color: PAYMENT_CHART_COLORS[status] ?? '#6366f1',
        })
      )
    : [];

  const visiblePaymentData = paymentComparisonData.filter(
    (entry) => !hiddenPaymentStatuses[entry.key]
  );

  const hasPaymentData = paymentComparisonData.some((d) => d.count > 0);

  const topUpData = charts
    ? (Object.entries(charts.top_up_trends) as Array<[TopUpStatus, number]>).map(
        ([status, count]) => ({
          key: status,
          name: status.toUpperCase(),
          count,
          color: TOP_UP_CHART_COLORS[status] ?? '#06b6d4',
        })
      )
    : [];

  const hasTopUpData = topUpData.some((d) => d.count > 0);

  const orderDistributionData = charts
    ? (Object.entries(charts.order_status_distribution) as Array<[OrderStatus, number]>).map(
        ([status, count]) => ({
          key: status,
          name: status.toUpperCase(),
          value: count,
          color: ORDER_CHART_COLORS[status] ?? '#6366f1',
        })
      )
    : [];

  const visibleOrderDistribution = orderDistributionData.filter(
    (d) => !hiddenOrderStatuses[d.key] && d.value > 0
  );

  const hasOrderDistribution = orderDistributionData.some((d) => d.value > 0);

  const bestGames = charts?.best_selling_games ?? [];
  const bestProducts = charts?.best_selling_products ?? [];

  return (
    <div className="space-y-6">
      {/* Row 1: Revenue Over Time & Transaction Trends */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Revenue Over Time"
          subtitle="Total pembayaran PAID per bucket waktu"
          isLoading={isLoading}
          isEmpty={!hasRevenueData}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenueData} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
                tickFormatter={(val: number) =>
                  val >= 1_000_000
                    ? `${(val / 1_000_000).toFixed(1)}jt`
                    : val >= 1_000
                      ? `${(val / 1_000).toFixed(0)}rb`
                      : String(val)
                }
              />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                formatter={(value, name, item) => {
                  if (name === 'revenue') {
                    const paidCount = (item?.payload as { paid_transactions_count?: number } | undefined)
                      ?.paid_transactions_count ?? 0;
                    return [
                      `${formatRupiah(String(value ?? 0))} (${paidCount} transaksi PAID)`,
                      'Revenue',
                    ];
                  }
                  return [String(value ?? 0), String(name)];
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                name="revenue"
                stroke="#06b6d4"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#06b6d4' }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Transaction Trends"
          subtitle="Jumlah order masuk per bucket waktu"
          isLoading={isLoading}
          isEmpty={!hasTransactionData}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={transactionData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis
                dataKey="label"
                stroke="#94a3b8"
                fontSize={11}
                tickLine={false}
              />
              <YAxis
                stroke="#94a3b8"
                fontSize={11}
                allowDecimals={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                formatter={(value) => [`${Number(value ?? 0)} order`, 'Total Order']}
              />
              <Line
                type="monotone"
                dataKey="orders_count"
                name="Total Order"
                stroke="#6366f1"
                strokeWidth={2.5}
                dot={{ r: 3, fill: '#6366f1' }}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Row 2: Payment Comparison, Top-Up Trends, Order Status Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard
          title="Payment Status Comparison"
          subtitle="Klik badge status untuk toggle tampilan"
          isLoading={isLoading}
          isEmpty={!hasPaymentData}
        >
          <div className="flex h-full flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              {paymentComparisonData.map((entry) => {
                const isHidden = Boolean(hiddenPaymentStatuses[entry.key]);
                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() =>
                      setHiddenPaymentStatuses((prev) => ({
                        ...prev,
                        [entry.key]: !prev[entry.key],
                      }))
                    }
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-opacity ${
                      isHidden
                        ? 'border-border bg-background/40 text-slate-500 opacity-50'
                        : 'border-border-strong bg-surface-elevated text-slate-200'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span>{entry.name}</span>
                  </button>
                );
              })}
            </div>
            <div className="min-h-0 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={visiblePaymentData} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={10} allowDecimals={false} tickLine={false} />
                  <Tooltip
                    contentStyle={TOOLTIP_CONTENT_STYLE}
                    formatter={(value) => [`${Number(value ?? 0)} transaksi`, 'Jumlah']}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                    {visiblePaymentData.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ChartCard>

        <ChartCard
          title="Top-Up Trends"
          subtitle="Distribusi status transaksi top-up"
          isLoading={isLoading}
          isEmpty={!hasTopUpData}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topUpData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94a3b8" fontSize={10} allowDecimals={false} tickLine={false} />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                formatter={(value) => [`${Number(value ?? 0)} top-up`, 'Jumlah']}
              />
              <Bar dataKey="count" radius={[6, 6, 0, 0]} isAnimationActive={false}>
                {topUpData.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Order Status Distribution"
          subtitle="Proporsi status order pada periode aktif"
          isLoading={isLoading}
          isEmpty={!hasOrderDistribution}
        >
          <div className="flex h-full flex-col gap-2">
            <div className="flex flex-wrap gap-1.5">
              {orderDistributionData.map((entry) => {
                const isHidden = Boolean(hiddenOrderStatuses[entry.key]);
                return (
                  <button
                    key={entry.key}
                    type="button"
                    onClick={() =>
                      setHiddenOrderStatuses((prev) => ({
                        ...prev,
                        [entry.key]: !prev[entry.key],
                      }))
                    }
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2 py-0.5 text-[10px] font-semibold transition-opacity ${
                      isHidden
                        ? 'border-border bg-background/40 text-slate-500 opacity-50'
                        : 'border-border-strong bg-surface-elevated text-slate-200'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: entry.color }}
                    />
                    <span>
                      {entry.name} ({entry.value})
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="min-h-0 flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={visibleOrderDistribution}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={2}
                    isAnimationActive={false}
                  >
                    {visibleOrderDistribution.map((entry) => (
                      <Cell key={entry.key} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_CONTENT_STYLE}
                    formatter={(value) => [`${Number(value ?? 0)} order`, 'Jumlah']}
                  />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Row 3: Best-Selling Games & Best-Selling Products */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <ChartCard
          title="Best-Selling Games"
          subtitle="Ranking game berdasarkan transaksi sukses"
          isLoading={isLoading}
          isEmpty={bestGames.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={bestGames}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 16, bottom: 0 }}
            >
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="game_name"
                stroke="#cbd5e1"
                fontSize={11}
                width={110}
              />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                formatter={(value, _name, item) => {
                  const rev = (item?.payload as { total_revenue?: string } | undefined)
                    ?.total_revenue ?? '0';
                  return [
                    `${Number(value ?? 0)} transaksi • ${formatRupiah(rev)}`,
                    'Penjualan',
                  ];
                }}
              />
              <Bar
                dataKey="successful_transactions_count"
                fill="#6366f1"
                radius={[0, 6, 6, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Best-Selling Products"
          subtitle="Ranking produk/denominasi berdasarkan transaksi sukses"
          isLoading={isLoading}
          isEmpty={bestProducts.length === 0}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={bestProducts}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 16, bottom: 0 }}
            >
              <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" />
              <XAxis type="number" stroke="#94a3b8" fontSize={11} allowDecimals={false} />
              <YAxis
                type="category"
                dataKey="product_name"
                stroke="#cbd5e1"
                fontSize={11}
                width={120}
              />
              <Tooltip
                contentStyle={TOOLTIP_CONTENT_STYLE}
                formatter={(value, _name, item) => {
                  const payload = item?.payload as
                    | { game_name?: string; total_revenue?: string }
                    | undefined;
                  return [
                    `${Number(value ?? 0)} transaksi • ${formatRupiah(payload?.total_revenue ?? '0')} (${payload?.game_name ?? ''})`,
                    'Penjualan',
                  ];
                }}
              />
              <Bar
                dataKey="successful_transactions_count"
                fill="#06b6d4"
                radius={[0, 6, 6, 0]}
                isAnimationActive={false}
              />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  );
}
