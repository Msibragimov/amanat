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
  Scale,
  Send,
  Undo2,
} from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DealChat } from '../components/DealChat';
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
  const {
    getDealById,
    getMessagesByDealId,
    getDisputeByDealId,
    transitionStatus,
    openDispute,
  } = useDeals();

  const [copied, setCopied] = useState(false);
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [disputeReason, setDisputeReason] = useState('');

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

  const messages = getMessagesByDealId(deal.id);
  const dispute = getDisputeByDealId(deal.id);
  const isRefunded = dispute?.status === 'RESOLVED_REFUND';
  const isClosed = deal.status === 'COMPLETED' || isRefunded;

  const fees = calculateDealFees(deal.amount, deal.commission_payer);
  const shareUrl = typeof window !== 'undefined' ? window.location.href : `/deal/${deal.id}`;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenDispute = (e: FormEvent) => {
    e.preventDefault();
    openDispute(deal.id, disputeReason, 'BUYER');
    setDisputeReason('');
    setShowDisputeForm(false);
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

      <StatusTimeline status={deal.status} disputeStatus={dispute?.status} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-slate-400">
                #{formatShortDealId(deal.id)}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {isRefunded ? (
                  <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
                    <Undo2 className="h-3 w-3" />
                    Возврат покупателю
                  </span>
                ) : (
                  <StatusBadge status={deal.status} />
                )}
              </div>
            </div>

            <h1 className="mt-2 text-xl font-bold text-slate-900">{deal.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500">
              <span>{CATEGORY_LABELS[deal.category]}</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {new Date(deal.created_at).toLocaleString('ru-RU')}
              </span>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-600">
                {deal.description || 'Дополнительное описание не указано.'}
              </p>
            </div>

            <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Сумма сделки</span>
                <span className="font-bold text-slate-900">
                  {formatMoney(deal.amount, deal.currency)}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">
                  Комиссия 5% ({COMMISSION_PAYER_LABELS[deal.commission_payer]})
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

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Link2 className="h-4 w-4 text-emerald-600" />
              Безопасная ссылка на сделку
            </div>
            <div className="mt-2.5 flex items-center gap-2">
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
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Ок
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Копия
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
              Смена статуса автоматически добавляет системное уведомление в чат сделки.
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

                  {!showDisputeForm ? (
                    <button
                      type="button"
                      onClick={() => setShowDisputeForm(true)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 transition-colors hover:bg-rose-100"
                    >
                      <AlertTriangle className="h-4 w-4" />
                      Открыть спор (арбитраж)
                    </button>
                  ) : (
                    <form
                      onSubmit={handleOpenDispute}
                      className="space-y-2.5 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5"
                    >
                      <label
                        htmlFor="dispute-reason"
                        className="block text-xs font-semibold text-rose-900"
                      >
                        Причина обращения к арбитру
                      </label>
                      <textarea
                        id="dispute-reason"
                        rows={2}
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                        placeholder="Например: логин не подходит или отсутствуют исходники..."
                        className="w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs outline-none focus:border-rose-400"
                        required
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="flex-1 rounded-lg bg-rose-600 px-3 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                        >
                          Заморозить и открыть спор
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setShowDisputeForm(false);
                            setDisputeReason('');
                          }}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        >
                          Отмена
                        </button>
                      </div>
                    </form>
                  )}
                </>
              )}

              {deal.status === 'DISPUTED' && !isRefunded && (
                <div className="space-y-2.5">
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                    Открыт спор: «{dispute?.reason || 'Ожидает рассмотрения арбитром'}». Средства
                    заморожены.
                  </div>
                  <Link
                    to="/admin/disputes"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <Scale className="h-4 w-4" />
                    Перейти в панель арбитра
                  </Link>
                </div>
              )}

              {isRefunded && (
                <div className="rounded-xl border border-orange-200 bg-orange-50 px-4 py-3 text-xs text-orange-900">
                  <p className="font-semibold">
                    Вердикт арбитра: возврат 100% покупателю (
                    {formatMoney(fees.buyerTotal, deal.currency)})
                  </p>
                  {dispute?.resolution_comment && (
                    <p className="mt-1 text-orange-800">{dispute.resolution_comment}</p>
                  )}
                </div>
              )}

              {deal.status === 'COMPLETED' && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                  Сделка подтверждена и завершена. Выплата{' '}
                  {formatMoney(fees.sellerPayout, deal.currency)} направлена продавцу.
                  {dispute?.resolution_comment && (
                    <span className="mt-1 block font-normal text-emerald-700">
                      Арбитр: {dispute.resolution_comment}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <DealChat dealId={deal.id} messages={messages} disabled={isClosed} />
        </div>
      </div>
    </div>
  );
}
