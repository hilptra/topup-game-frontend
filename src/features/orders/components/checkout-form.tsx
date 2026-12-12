'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  FlaskConical,
  Info,
  Loader2,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { formatRupiah, parsePrice } from '@/features/catalog/utils/format-currency';
import {
  useCreateOrderMutation,
  useValidateAccountMutation,
} from '@/features/orders/hooks/use-orders';
import {
  createCheckoutSchema,
  type CheckoutFormInput,
} from '@/features/orders/validations/order.schema';
import { getApiErrorMessage, isApiError } from '@/lib/axios';
import {
  applyApiValidationErrors,
  extractFormError,
  getSafeRedirectPath,
} from '@/lib/form-errors';
import type { AccountValidationResult, GameDetail, Product } from '@/types';

interface CheckoutFormProps {
  game: GameDetail;
  product: Product;
}

interface SubmitFeedback {
  variant: 'error' | 'warning';
  title: string;
  message: string;
  actionHref?: string;
  actionLabel?: string;
}

export function CheckoutForm({ game, product }: CheckoutFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const validateMutation = useValidateAccountMutation(game.id);
  const createOrderMutation = useCreateOrderMutation();
  const isSubmittingRef = useRef(false);

  const [hasSucceeded, setHasSucceeded] = useState(false);
  const [simulationResult, setSimulationResult] =
    useState<AccountValidationResult | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [submitFeedback, setSubmitFeedback] = useState<SubmitFeedback | null>(null);

  const isPriceValid = parsePrice(product.price) !== null;
  const isGameProductConsistent =
    Number.isInteger(game.id) &&
    game.id > 0 &&
    Number.isInteger(product.id) &&
    product.id > 0 &&
    product.game_id === game.id;

  const {
    register,
    control,
    trigger,
    getValues,
    handleSubmit,
    setError,
    formState: { errors, isValid },
  } = useForm<CheckoutFormInput>({
    resolver: zodResolver(createCheckoutSchema(game.requires_server_id)),
    mode: 'onChange',
    defaultValues: {
      game_account_id: '',
      game_server_id: '',
    },
  });

  const watchedAccountId = useWatch({ control, name: 'game_account_id' }) ?? '';
  const watchedServerId = useWatch({ control, name: 'game_server_id' }) ?? '';

  const resetPreviewStates = () => {
    if (simulationResult !== null) {
      setSimulationResult(null);
    }
    if (validationError !== null) {
      setValidationError(null);
    }
    if (submitFeedback?.variant === 'error') {
      setSubmitFeedback(null);
    }
  };

  const handleSimulateValidation = async () => {
    if (validateMutation.isPending || createOrderMutation.isPending || hasSucceeded) {
      return;
    }

    setValidationError(null);
    setSimulationResult(null);

    const fieldsValid = await trigger();
    if (!fieldsValid) {
      return;
    }

    const values = getValues();
    const trimmedAccountId = values.game_account_id.trim();
    const trimmedServerId = values.game_server_id?.trim();

    try {
      const response = await validateMutation.mutateAsync(
        game.requires_server_id && trimmedServerId
          ? {
              game_account_id: trimmedAccountId,
              game_server_id: trimmedServerId,
            }
          : {
              game_account_id: trimmedAccountId,
            }
      );

      setSimulationResult(response.data);
    } catch (err: unknown) {
      setValidationError(
        extractFormError(
          err,
          setError,
          ['game_account_id', 'game_server_id'],
          'Gagal menjalankan pemeriksaan simulasi akun. Silakan coba lagi.'
        )
      );
    }
  };

  const handleOrderError = (err: unknown) => {
    if (!isApiError(err)) {
      setSubmitFeedback({
        variant: 'error',
        title: 'Gagal Membuat Pesanan',
        message: getApiErrorMessage(
          err,
          'Terjadi kesalahan saat membuat pesanan. Silakan periksa kembali data Anda.'
        ),
      });
      return;
    }

    if (err.status === 401 || err.code === 'UNAUTHORIZED') {
      const queryString = searchParams.toString();
      const currentPath = queryString ? `${pathname}?${queryString}` : pathname;
      const safeNext = getSafeRedirectPath(currentPath, '/');
      const loginTarget =
        safeNext !== '/'
          ? `/login?redirect=${encodeURIComponent(safeNext)}`
          : '/login';

      setSubmitFeedback({
        variant: 'warning',
        title: 'Sesi Berakhir',
        message: 'Sesi Anda telah berakhir. Mengarahkan ke halaman masuk...',
      });
      router.replace(loginTarget);
      return;
    }

    if (err.code === 'TIMEOUT' || err.code === 'NETWORK_ERROR') {
      setSubmitFeedback({
        variant: 'warning',
        title: 'Status Pembuatan Pesanan Belum Dapat Dipastikan',
        message:
          'Koneksi terputus atau permintaan melewati batas waktu saat membuat pesanan, sehingga hasilnya belum dapat dikonfirmasi. Pesanan Anda mungkin sudah tercatat di server. Jangan langsung mengirim pesanan baru sebelum memeriksa daftar pesanan Anda terlebih dahulu.',
        actionHref: '/orders',
        actionLabel: 'Periksa Daftar Pesanan',
      });
      return;
    }

    if (err.status === 403 || err.code === 'FORBIDDEN') {
      setSubmitFeedback({
        variant: 'error',
        title: 'Akses Ditolak',
        message:
          err.message || 'Anda tidak memiliki izin untuk membuat pesanan ini.',
      });
      return;
    }

    if (err.status === 404 || err.code === 'NOT_FOUND') {
      setSubmitFeedback({
        variant: 'error',
        title: 'Game atau Produk Tidak Tersedia',
        message:
          'Game atau produk yang dipilih tidak ditemukan atau sudah tidak tersedia. Silakan pilih ulang dari katalog.',
        actionHref: '/',
        actionLabel: 'Kembali ke Katalog Game',
      });
      return;
    }

    if (err.status === 409 || err.code === 'CONFLICT') {
      setSubmitFeedback({
        variant: 'error',
        title: 'Konflik Pesanan',
        message: err.message,
      });
      return;
    }

    if (err.status === 422 || err.code === 'VALIDATION_ERROR') {
      const mapped = applyApiValidationErrors(err, setError, [
        'game_account_id',
        'game_server_id',
      ]);

      const nonFieldError =
        err.errors?.product_id?.[0] ??
        err.errors?.game_id?.[0] ??
        (mapped ? null : err.message);

      if (nonFieldError) {
        setSubmitFeedback({
          variant: 'error',
          title: 'Data Pesanan Tidak Valid',
          message: nonFieldError,
        });
      }
      return;
    }

    if (err.status === 429 || err.code === 'RATE_LIMITED') {
      const waitMessage = err.retryAfterSeconds
        ? ` Silakan tunggu sekitar ${err.retryAfterSeconds} detik sebelum mencoba lagi.`
        : '';
      setSubmitFeedback({
        variant: 'error',
        title: 'Terlalu Banyak Permintaan',
        message: `${err.message}${waitMessage}`,
      });
      return;
    }

    if (
      err.code === 'SERVER_ERROR' ||
      (err.status !== undefined && err.status >= 500)
    ) {
      setSubmitFeedback({
        variant: 'error',
        title: 'Gangguan Server',
        message:
          'Terjadi gangguan pada server saat memproses pesanan. Silakan coba beberapa saat lagi.',
      });
      return;
    }

    setSubmitFeedback({
      variant: 'error',
      title: 'Gagal Membuat Pesanan',
      message: err.message,
    });
  };

  const handleFormSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      isSubmittingRef.current ||
      createOrderMutation.isPending ||
      hasSucceeded
    ) {
      return;
    }

    if (!isGameProductConsistent || !isPriceValid) {
      setSubmitFeedback({
        variant: 'error',
        title: 'Produk Tidak Valid',
        message:
          'Data game atau harga produk tidak valid. Silakan pilih kembali produk dari katalog.',
        actionHref: `/games/${encodeURIComponent(game.slug)}`,
        actionLabel: `Kembali ke ${game.name}`,
      });
      return;
    }

    isSubmittingRef.current = true;
    let didSucceed = false;

    try {
      await handleSubmit(async (values) => {
        setSubmitFeedback(null);

        const trimmedAccountId = values.game_account_id.trim();
        const trimmedServerId = values.game_server_id?.trim();

        const response = await createOrderMutation.mutateAsync({
          game_id: game.id,
          product_id: product.id,
          game_account_id: trimmedAccountId,
          ...(game.requires_server_id && trimmedServerId
            ? { game_server_id: trimmedServerId }
            : {}),
        });

        didSucceed = true;
        setHasSucceeded(true);
        const confirmationUrl = `/orders/${encodeURIComponent(String(response.data.id))}?game=${encodeURIComponent(game.slug)}`;
        router.push(confirmationUrl);
      })(event);
    } catch (err: unknown) {
      handleOrderError(err);
    } finally {
      if (!didSucceed) {
        isSubmittingRef.current = false;
      }
    }
  };

  const isBusy = createOrderMutation.isPending || hasSucceeded;
  const trimmedAccountDisplay = watchedAccountId.trim();
  const trimmedServerDisplay = watchedServerId.trim();

  return (
    <form onSubmit={handleFormSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
      {/* Left Column: Account Details & Simulation Validation */}
      <div className="space-y-6 lg:col-span-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-[#0B1736]">
              1. Masukkan Detail Akun Game
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {game.requires_server_id
                ? 'Masukkan User ID dan Server ID akun game tujuan Anda.'
                : 'Masukkan User ID akun game tujuan Anda.'}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className={game.requires_server_id ? '' : 'sm:col-span-2'}>
              <label
                htmlFor="game_account_id"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
              >
                User ID Game
              </label>
              <input
                id="game_account_id"
                type="text"
                maxLength={100}
                disabled={isBusy}
                placeholder="Contoh: 123456789"
                aria-invalid={Boolean(errors.game_account_id)}
                {...register('game_account_id', {
                  onChange: resetPreviewStates,
                })}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-slate-50 disabled:text-slate-500"
              />
              {errors.game_account_id && (
                <p role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.game_account_id.message}
                </p>
              )}
            </div>

            {game.requires_server_id && (
              <div>
                <label
                  htmlFor="game_server_id"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-700"
                >
                  Server ID
                </label>
                <input
                  id="game_server_id"
                  type="text"
                  maxLength={100}
                  disabled={isBusy}
                  placeholder="Contoh: 2001"
                  aria-invalid={Boolean(errors.game_server_id)}
                  {...register('game_server_id', {
                    onChange: resetPreviewStates,
                  })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-500/20 disabled:bg-slate-50 disabled:text-slate-500"
                />
                {errors.game_server_id && (
                  <p role="alert" className="mt-1.5 text-xs text-rose-600">
                    {errors.game_server_id.message}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Explicit Simulation Validation Control */}
          <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B1736]">
                  <FlaskConical className="h-3.5 w-3.5 text-orange-600" aria-hidden="true" />
                  <span>Preview Akun (Pemeriksaan Simulasi)</span>
                </div>
                <p className="text-xs text-slate-600">
                  Pemeriksaan simulasi MVP belum terhubung ke server game asli. Pastikan ID akun Anda benar sebelum memesan.
                </p>
              </div>

              <button
                type="button"
                onClick={handleSimulateValidation}
                disabled={validateMutation.isPending || isBusy}
                aria-busy={validateMutation.isPending}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#0B1736] bg-white px-4 py-2 text-xs font-semibold text-[#0B1736] transition-colors hover:bg-[#0B1736] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
              >
                {validateMutation.isPending ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                    <span>Memeriksa...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Cek Akun (Simulasi)</span>
                  </>
                )}
              </button>
            </div>

            {validationError && (
              <div
                role="alert"
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
                <span>{validationError}</span>
              </div>
            )}

            {simulationResult && (
              <div
                role="status"
                className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                    <Info className="h-3 w-3" aria-hidden="true" />
                    <span>Pemeriksaan simulasi</span>
                  </span>
                  <span className="text-xs font-bold text-[#0B1736]">
                    Preview Username: {simulationResult.username}
                  </span>
                </div>
                <p className="text-xs text-amber-900/90">
                  Hasil ini dihasilkan secara simulasi dan belum terhubung ke server game resmi. Harap periksa kembali ketepatan ID akun Anda.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Right Column: Checkout Summary */}
      <aside aria-label="Ringkasan checkout" className="lg:col-span-1">
        <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
          <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-50 text-orange-600">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1736]">
                Ringkasan Checkout
              </h2>
              <p className="text-xs text-slate-500">Periksa sebelum memesan</p>
            </div>
          </div>

          {/* Game Thumbnail & Name */}
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3">
            <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#0B1736]">
              <GameThumbnail
                name={game.name}
                thumbnail={game.thumbnail}
                sizes="80px"
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-500">Game</p>
              <p className="truncate text-sm font-bold text-[#0B1736]">
                {game.name}
              </p>
            </div>
          </div>

          {/* Order Details */}
          <dl className="mt-4 space-y-2.5 border-b border-slate-100 pb-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500">Produk</dt>
              <dd className="text-right font-semibold text-[#0B1736]">
                {product.name}
              </dd>
            </div>

            <div className="flex items-start justify-between gap-3">
              <dt className="text-slate-500">User ID Game</dt>
              <dd className="text-right font-medium text-slate-800 break-all">
                {trimmedAccountDisplay || '-'}
              </dd>
            </div>

            {game.requires_server_id && (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Server ID</dt>
                <dd className="text-right font-medium text-slate-800 break-all">
                  {trimmedServerDisplay || '-'}
                </dd>
              </div>
            )}

            {simulationResult && (
              <div className="flex items-start justify-between gap-3">
                <dt className="text-slate-500">Preview Simulasi</dt>
                <dd className="text-right font-medium text-amber-800">
                  {simulationResult.username}
                </dd>
              </div>
            )}
          </dl>

          <div className="mt-4 flex items-baseline justify-between">
            <span className="text-sm font-medium text-slate-600">Total Harga</span>
            <span className="text-lg font-extrabold text-orange-600">
              {formatRupiah(product.price)}
            </span>
          </div>

          <button
            type="submit"
            disabled={!isValid || !isPriceValid || !isGameProductConsistent || isBusy}
            aria-busy={isBusy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-orange-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 cursor-pointer"
          >
            {isBusy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>
                  {hasSucceeded ? 'Mengalihkan ke Pesanan...' : 'Membuat Pesanan...'}
                </span>
              </>
            ) : (
              <>
                <span>Lanjutkan ke Pesanan</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>

          {submitFeedback && (
            <div
              role="alert"
              className={`mt-4 rounded-xl border p-3.5 text-xs leading-relaxed ${
                submitFeedback.variant === 'warning'
                  ? 'border-amber-200 bg-amber-50 text-amber-900'
                  : 'border-rose-200 bg-rose-50 text-rose-800'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {submitFeedback.variant === 'warning' ? (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0 text-amber-600"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertCircle
                    className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
                    aria-hidden="true"
                  />
                )}
                <div className="space-y-1.5">
                  <p className="font-bold">{submitFeedback.title}</p>
                  <p>{submitFeedback.message}</p>
                  {submitFeedback.actionHref && submitFeedback.actionLabel && (
                    <Link
                      href={submitFeedback.actionHref}
                      className="inline-flex items-center gap-1 font-semibold underline underline-offset-2 hover:opacity-80"
                    >
                      <span>{submitFeedback.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </aside>
    </form>
  );
}
