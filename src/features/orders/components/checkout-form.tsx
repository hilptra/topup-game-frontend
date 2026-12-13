'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ArrowRight,
  FlaskConical,
  Info,
  Loader2,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';
import { Alert } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { GameThumbnail } from '@/features/catalog/components/game-thumbnail';
import { formatRupiah, parsePrice } from '@/features/catalog/utils/format-currency';
import {
  useCreateOrderMutation,
  useValidateAccountMutation,
} from '@/features/orders/hooks/use-orders';
import { buildPostOrderPaymentUrl } from '@/features/orders/utils/checkout-navigation';
import { getGameAccountFieldGuidance } from '@/features/orders/utils/game-account-guidance';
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

  const accountGuidance = getGameAccountFieldGuidance(
    game.slug,
    game.requires_server_id
  );

  const {
    register,
    control,
    trigger,
    getValues,
    handleSubmit,
    setError,
    setFocus,
    formState: { errors, isValid },
  } = useForm<CheckoutFormInput>({
    resolver: zodResolver(
      createCheckoutSchema(game.requires_server_id, {
        accountLabel: accountGuidance.accountLabel,
        serverLabel: accountGuidance.serverLabel,
      })
    ),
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
      const fieldOrder: Array<'game_account_id' | 'game_server_id'> = [
        'game_account_id',
        'game_server_id',
      ];
      const mapped = applyApiValidationErrors(err, setError, fieldOrder);
      const firstInvalidField = fieldOrder.find(
        (field) =>
          Array.isArray(err.errors?.[field]) && err.errors[field].length > 0
      );

      if (firstInvalidField) {
        setFocus(firstInvalidField);
      }

      const catalogError =
        err.errors?.product_id?.[0] ?? err.errors?.game_id?.[0];

      if (catalogError) {
        setSubmitFeedback({
          variant: 'error',
          title: 'Produk atau Game Tidak Tersedia',
          message: `${catalogError} Silakan pilih kembali produk yang masih tersedia di katalog.`,
          actionHref: game.slug
            ? `/games/${encodeURIComponent(game.slug)}`
            : '/',
          actionLabel: game.slug
            ? `Kembali ke ${game.name}`
            : 'Kembali ke Katalog Game',
        });
        return;
      }

      if (!mapped) {
        setSubmitFeedback({
          variant: 'error',
          title: 'Data Pesanan Tidak Valid',
          message: err.message,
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
        const paymentUrl = buildPostOrderPaymentUrl(response.data.id, game.slug);
        router.push(paymentUrl);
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
    <form onSubmit={handleFormSubmit} className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-8">
      {/* Left Column: Account Details & Simulation Validation */}
      <div className="min-w-0 space-y-5 lg:col-span-2 lg:space-y-6">
        <Card>
          <CardContent className="space-y-6">
            <div className="border-b border-border pb-4">
              <h2 className="text-lg font-bold text-foreground">
                1. Masukkan Detail Akun Game
              </h2>
              <p id="game_account_id-hint" className="mt-1 text-sm text-muted-foreground">
                {accountGuidance.helperText}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className={game.requires_server_id ? '' : 'sm:col-span-2'}>
                <label
                  htmlFor="game_account_id"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                >
                  {accountGuidance.accountLabel}
                </label>
                <Input
                  id="game_account_id"
                  type="text"
                  maxLength={100}
                  disabled={isBusy}
                  placeholder={accountGuidance.accountPlaceholder}
                  aria-invalid={Boolean(errors.game_account_id)}
                  aria-describedby={
                    errors.game_account_id
                      ? 'game_account_id-error game_account_id-hint'
                      : 'game_account_id-hint'
                  }
                  {...register('game_account_id', {
                    onChange: resetPreviewStates,
                  })}
                />
                {errors.game_account_id && (
                  <p id="game_account_id-error" role="alert" className="mt-1.5 text-xs text-rose-400">
                    {errors.game_account_id.message}
                  </p>
                )}
              </div>

              {game.requires_server_id && (
                <div>
                  <label
                    htmlFor="game_server_id"
                    className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-300"
                  >
                    {accountGuidance.serverLabel}
                  </label>
                  <Input
                    id="game_server_id"
                    type="text"
                    maxLength={100}
                    disabled={isBusy}
                    placeholder={accountGuidance.serverPlaceholder}
                    aria-invalid={Boolean(errors.game_server_id)}
                    aria-describedby={
                      errors.game_server_id
                        ? 'game_server_id-error game_account_id-hint'
                        : 'game_account_id-hint'
                    }
                    {...register('game_server_id', {
                      onChange: resetPreviewStates,
                    })}
                  />
                  {errors.game_server_id && (
                    <p id="game_server_id-error" role="alert" className="mt-1.5 text-xs text-rose-400">
                      {errors.game_server_id.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Explicit Simulation Validation Control */}
            <div className="space-y-3 rounded-xl border border-border-strong/70 bg-background/60 p-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-foreground">
                    <FlaskConical className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                    <span>Preview Akun (Pemeriksaan Simulasi)</span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Pemeriksaan simulasi MVP belum terhubung ke server game asli. Pastikan ID akun Anda benar sebelum memesan.
                  </p>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleSimulateValidation}
                  disabled={validateMutation.isPending || isBusy}
                  aria-busy={validateMutation.isPending}
                  className="w-full sm:w-auto"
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
                </Button>
              </div>

              {validationError && (
                <Alert variant="error">{validationError}</Alert>
              )}

              {simulationResult && (
                <Alert
                  variant="warning"
                  role="status"
                  icon={<Info className="h-4 w-4" />}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant="warning">Pemeriksaan simulasi</Badge>
                      <span className="text-xs font-bold text-foreground">
                        Preview Username: {simulationResult.username}
                      </span>
                    </div>
                    <p className="text-xs">
                      Hasil ini dihasilkan secara simulasi dan belum terhubung ke server game resmi. Harap periksa kembali ketepatan ID akun Anda.
                    </p>
                  </div>
                </Alert>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column: Checkout Summary */}
      <aside aria-label="Ringkasan checkout" className="min-w-0 lg:col-span-1">
        <Card className="lg:sticky lg:top-24">
          <CardContent className="space-y-5">
            <div className="flex items-center gap-3 border-b border-border pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400">
                <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-foreground">
                  Ringkasan Checkout
                </h2>
                <p className="text-xs text-muted-foreground">Periksa sebelum memesan</p>
              </div>
            </div>

            {/* Game Thumbnail & Name */}
            <div className="flex items-center gap-3 rounded-xl border border-border bg-background/60 p-3">
              <div className="relative aspect-square h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
                <GameThumbnail
                  name={game.name}
                  thumbnail={game.thumbnail}
                  sizes="56px"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">Game</p>
                <p className="truncate text-sm font-bold text-foreground">
                  {game.name}
                </p>
              </div>
            </div>

            {/* Order Details */}
            <dl className="space-y-2.5 border-b border-border pb-4 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">Produk</dt>
                <dd className="text-right font-semibold text-foreground">
                  {product.name}
                </dd>
              </div>

              <div className="flex items-start justify-between gap-3">
                <dt className="text-muted-foreground">{accountGuidance.accountLabel}</dt>
                <dd className="break-all text-right font-medium text-slate-200">
                  {trimmedAccountDisplay || '-'}
                </dd>
              </div>

              {game.requires_server_id && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted-foreground">{accountGuidance.serverLabel}</dt>
                  <dd className="break-all text-right font-medium text-slate-200">
                    {trimmedServerDisplay || '-'}
                  </dd>
                </div>
              )}

              {simulationResult && (
                <div className="flex items-start justify-between gap-3">
                  <dt className="text-muted-foreground">Preview Simulasi</dt>
                  <dd className="text-right font-medium text-amber-300">
                    {simulationResult.username}
                  </dd>
                </div>
              )}
            </dl>

            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-muted-foreground">
                Total Harga
              </span>
              <span className="text-xl font-extrabold text-cyan-400">
                {formatRupiah(product.price)}
              </span>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={!isValid || !isPriceValid || !isGameProductConsistent || isBusy}
              aria-busy={isBusy}
              className="w-full"
            >
              {isBusy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>
                    {hasSucceeded ? 'Mengalihkan ke Pembayaran...' : 'Membuat Pesanan...'}
                  </span>
                </>
              ) : (
                <>
                  <span>Buat Pesanan &amp; Lanjutkan Bayar</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </>
              )}
            </Button>

            {submitFeedback && (
              <Alert variant={submitFeedback.variant} title={submitFeedback.title}>
                <div className="space-y-2">
                  <p>{submitFeedback.message}</p>
                  {submitFeedback.actionHref && submitFeedback.actionLabel && (
                    <Link
                      href={submitFeedback.actionHref}
                      className="inline-flex items-center gap-1 font-semibold text-white underline underline-offset-4 hover:opacity-85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 rounded"
                    >
                      <span>{submitFeedback.actionLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </Alert>
            )}
          </CardContent>
        </Card>
      </aside>
    </form>
  );
}
