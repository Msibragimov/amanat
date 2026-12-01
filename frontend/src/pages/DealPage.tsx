import {
  AlertTriangle,
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Link2,
  PackageCheck,
  Send,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useDeals } from '../context/useDeals';
import {
  calculateDealFees,
  CATEGORY_LABELS,
  COMMISSION_PAYER_LABELS,
  formatMoney,
  formatShortDealId,
} from '../types/deal';

export function DealPage() {
  const { id } = useParams<{ id: string }>();
  const { getDealById, transitionStatus } = useDeals();
  const [copied, setCopied] = useState(false);

  const deal = id ? getDealById(id) : undefined;

  if (!deal) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h1 className="text-lg font-bold text-slate-900">Сделка не найдена</h1>
        <p className="mt-2 text-sm text-slate-500">
          Проверьте идентификатор сделки или вернитесь на главную страницу.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          К списку сделок
        </Link>
      </div>
    );
  }

  const fees = calculateDealFees(deal.amount, deal.commission_payer);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : `/deal/${deal.id}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Все сделки
        </Link>

        <span className="font-mono text-xs text-slate-400">UUID: {deal.id}</span>
      </div>

      <StatusTimeline status={deal.status} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-slate-400">
                #{formatShortDealId(deal.id)}
              </span>
              <StatusBadge status={deal.status} />
            </div>

            <h1 className="mt-2 text-xl font-bold text-slate-900 sm:text-2xl">{deal.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
              <span>{CATEGORY_LABELS[deal.category]}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                Создана: {new Date(deal.created_at).toLocaleString('ru-RU')}
              </span>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Условия и описание передачи
              </h2>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {deal.description || 'Дополнительное описание не указано.'}
              </p>
            </div>

            <div className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Сумма сделки</span>
                <span className="font-bold text-slate-900">
                  {formatMoney(deal.amount, deal.currency)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">
                  Комиссия сервиса (5% • оплачивает:{' '}
                  {COMMISSION_PAYER_LABELS[deal.commission_payer]})
                </span>
                <span className="font-medium text-slate-700">
                  {formatMoney(fees.totalFee, deal.currency)}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-xs">
                <span className="text-slate-500">К оплате покупателем</span>
                <span className="font-semibold text-slate-900">
                  {formatMoney(fees.buyerTotal, deal.currency)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">К выплате продавцу</span>
                <span className="font-semibold text-emerald-700">
                  {formatMoney(fees.sellerPayout, deal.currency)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Link2 className="h-4 w-4 text-emerald-600" />
              Безопасная ссылка на сделку
            </div>
            <p className="mt-1 text-xs text-slate-500">
              Отправьте эту ссылку второй стороне, чтобы перейти к оплате и проверке условий.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                aria-label="Ссылка на сделку"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-600 outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Скопировано
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Копировать
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Симуляция этапов эскроу (Sandbox)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Переключайте статусы сделки для проверки жизненного цикла до подключения платежей.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              {deal.status === 'DRAFT' && (
                <button
                  type="button"
                  onClick={() => transitionStatus(deal.id, 'PENDING_PAYMENT')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-amber-700"
                >
                  <Send className="h-4 w-4" />
                  Выставить на оплату
                </button>
              )}

              {(deal.status === 'DRAFT' || deal.status === 'PENDING_PAYMENT') && (
                <button
                  type="button"
                  onClick={() => transitionStatus(deal.id, 'IN_ESCROW')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  <CreditCard className="h-4 w-4" />
                  Оплатить в эскроу ({formatMoney(fees.buyerTotal, deal.currency)})
                </button>
              )}

              {deal.status === 'IN_ESCROW' && (
                <button
                  type="button"
                  onClick={() => transitionStatus(deal.id, 'DELIVERED')}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
                >
                  <PackageCheck className="h-4 w-4" />
                  Подтвердить передачу товара (продавец)
                </button>
              )}

              {(deal.status === 'IN_ESCROW' || deal.status === 'DELIVERED') && (
                <>
                  <button
                    type="button"
                    onClick={() => transitionStatus(deal.id, 'COMPLETED')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Подтвердить получение и выплатить
                  </button>

                  <button
                    type="button"
                    onClick={() => transitionStatus(deal.id, 'DISPUTED')}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Открыть спор
                  </button>
                </>
              )}

              {deal.status === 'DISPUTED' && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                  По сделке открыт спор. Средства заморожены на эскроу-счёте до рассмотрения
                  независимым арбитром.
                </div>
              )}

              {deal.status === 'COMPLETED' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                  Сделка подтверждена и завершена. Выплата {formatMoney(fees.sellerPayout, deal.currency)}{' '}
                  направлена продавцу.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
