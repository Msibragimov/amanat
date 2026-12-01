import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Filter,
  MessageSquare,
  Paperclip,
  Scale,
  Undo2,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDeals } from '../context/useDeals';
import {
  calculateDealFees,
  CATEGORY_LABELS,
  COMMISSION_PAYER_LABELS,
  formatMoney,
  formatShortDealId,
} from '../types/deal';
import {
  DISPUTE_STATUS_LABELS,
  DISPUTE_STATUS_STYLES,
  type DisputeStatus,
} from '../types/dispute';

type StatusFilter = 'ALL' | DisputeStatus;

const FILTER_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Все споры' },
  { value: 'OPEN', label: 'Открытые' },
  { value: 'RESOLVED_REFUND', label: 'Возврат покупателю' },
  { value: 'RESOLVED_RELEASE', label: 'Выплата продавцу' },
];

export function ArbiterDisputesPage() {
  const { disputes, getDealById, getMessagesByDealId, resolveDispute } = useDeals();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [expandedChatIds, setExpandedChatIds] = useState<Record<string, boolean>>({});
  const [commentsByDealId, setCommentsByDealId] = useState<Record<string, string>>({});

  const openCount = disputes.filter((d) => d.status === 'OPEN').length;
  const refundCount = disputes.filter((d) => d.status === 'RESOLVED_REFUND').length;
  const releaseCount = disputes.filter((d) => d.status === 'RESOLVED_RELEASE').length;

  const filteredDisputes =
    statusFilter === 'ALL' ? disputes : disputes.filter((d) => d.status === statusFilter);

  const countByFilter: Record<StatusFilter, number> = {
    ALL: disputes.length,
    OPEN: openCount,
    RESOLVED_REFUND: refundCount,
    RESOLVED_RELEASE: releaseCount,
  };

  const toggleChatPreview = (dealId: string) => {
    setExpandedChatIds((prev) => ({ ...prev, [dealId]: !prev[dealId] }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            <Scale className="h-3.5 w-3.5 text-emerald-400" />
            RBAC: Панель независимого арбитра (Arbiter)
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Разбор споров и арбитраж</h1>
          <p className="mt-1 text-sm text-slate-500">
            Арбитр изучает условия сделки, переписку, вложения и финансовый расчёт комиссии, после
            чего выносит вердикт по замороженным средствам.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center shadow-2xs">
            <p className="text-[11px] font-medium text-slate-500">Открытых</p>
            <p className="text-xl font-bold text-rose-600">{openCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center shadow-2xs">
            <p className="text-[11px] font-medium text-slate-500">Возврат</p>
            <p className="text-xl font-bold text-orange-600">{refundCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center shadow-2xs">
            <p className="text-[11px] font-medium text-slate-500">Выплата</p>
            <p className="text-xl font-bold text-emerald-600">{releaseCount}</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
        <span className="inline-flex items-center gap-1.5 px-2 text-xs font-semibold text-slate-500">
          <Filter className="h-3.5 w-3.5" />
          Фильтр:
        </span>
        {FILTER_OPTIONS.map((opt) => {
          const isActive = statusFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setStatusFilter(opt.value)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
                isActive
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900'
              }`}
            >
              {opt.label}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                  isActive ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                }`}
              >
                {countByFilter[opt.value]}
              </span>
            </button>
          );
        })}
      </div>

      {filteredDisputes.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-xs">
          <p className="text-sm font-semibold text-slate-800">Споров по выбранному фильтру нет</p>
          <p className="mt-1 text-xs text-slate-500">
            Выберите другой статус или откройте спор на странице любой оплаченной сделки для
            демонстрации работы арбитража.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredDisputes.map((dispute) => {
            const deal = getDealById(dispute.deal_id);
            if (!deal) return null;

            const messages = getMessagesByDealId(deal.id);
            const fees = calculateDealFees(deal.amount, deal.commission_payer);
            const isExpanded = Boolean(expandedChatIds[deal.id]);
            const commentValue = commentsByDealId[deal.id] ?? '';

            return (
              <article
                key={dispute.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        #{formatShortDealId(deal.id)}
                      </span>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${DISPUTE_STATUS_STYLES[dispute.status]}`}
                      >
                        {DISPUTE_STATUS_LABELS[dispute.status]}
                      </span>
                      <span className="text-xs text-slate-400">
                        {CATEGORY_LABELS[deal.category]}
                      </span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900">{deal.title}</h2>
                  </div>

                  <Link
                    to={`/deal/${deal.id}`}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-blue-600 transition-colors hover:bg-blue-50"
                  >
                    Открыть сделку
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 gap-5 p-5 lg:grid-cols-12">
                  <div className="space-y-4 lg:col-span-7">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                        Причина спора (инициатор:{' '}
                        {dispute.opened_by === 'BUYER' ? 'Покупатель' : 'Продавец'})
                      </p>
                      <p className="mt-1 text-sm font-medium text-slate-900">{dispute.reason}</p>
                      <p className="mt-1.5 text-xs text-slate-500">{dispute.evidence_summary}</p>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50/60">
                      <button
                        type="button"
                        onClick={() => toggleChatPreview(deal.id)}
                        className="flex w-full items-center justify-between px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100/70"
                      >
                        <span className="inline-flex items-center gap-1.5">
                          <MessageSquare className="h-3.5 w-3.5 text-blue-600" />
                          Лог переписки и вложения ({messages.length})
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-slate-400" />
                        )}
                      </button>

                      {isExpanded && (
                        <div className="max-h-56 space-y-2 overflow-y-auto border-t border-slate-200 bg-white p-3.5 text-xs">
                          {messages.map((msg) => (
                            <div
                              key={msg.id}
                              className={`rounded-lg px-3 py-2 ${
                                msg.sender_role === 'SYSTEM'
                                  ? 'bg-amber-50 text-amber-900'
                                  : msg.sender_role === 'ARBITER'
                                    ? 'bg-slate-900 text-white'
                                    : 'bg-slate-50 text-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 text-[11px] opacity-75">
                                <span className="font-semibold">{msg.sender_name}</span>
                                <span>
                                  {new Date(msg.created_at).toLocaleString('ru-RU', {
                                    day: '2-digit',
                                    month: '2-digit',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                              <p className="mt-1 whitespace-pre-wrap">{msg.text}</p>
                              {msg.attachment && (
                                <div className="mt-1.5 inline-flex items-center gap-1 rounded bg-black/5 px-2 py-0.5 text-[11px] font-medium">
                                  <Paperclip className="h-3 w-3" />
                                  {msg.attachment.url ? (
                                    <a
                                      href={msg.attachment.url}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="underline"
                                    >
                                      {msg.attachment.name}
                                    </a>
                                  ) : (
                                    <span>{msg.attachment.name}</span>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4 lg:col-span-5">
                    <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                      <p className="font-semibold uppercase tracking-wider text-slate-500">
                        Финансовый расчёт эскроу
                      </p>
                      <div className="flex justify-between text-sm">
                        <span className="text-slate-600">Сумма сделки</span>
                        <span className="font-bold text-slate-900">
                          {formatMoney(deal.amount, deal.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">
                          Комиссия 5% ({COMMISSION_PAYER_LABELS[deal.commission_payer]})
                        </span>
                        <span className="font-medium text-slate-700">
                          {formatMoney(fees.totalFee, deal.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between border-t border-slate-200 pt-2">
                        <span className="text-slate-600">При Refund (возврат покупателю)</span>
                        <span className="font-semibold text-orange-700">
                          {formatMoney(fees.buyerTotal, deal.currency)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-600">При Release (выплата продавцу)</span>
                        <span className="font-semibold text-emerald-700">
                          {formatMoney(fees.sellerPayout, deal.currency)}
                        </span>
                      </div>
                    </div>

                    {dispute.status === 'OPEN' ? (
                      <div className="space-y-3">
                        <div>
                          <label
                            htmlFor={`comment-${dispute.id}`}
                            className="mb-1 block text-xs font-medium text-slate-600"
                          >
                            Комментарий арбитра (необязательно)
                          </label>
                          <input
                            id={`comment-${dispute.id}`}
                            type="text"
                            value={commentValue}
                            onChange={(e) =>
                              setCommentsByDealId((prev) => ({
                                ...prev,
                                [deal.id]: e.target.value,
                              }))
                            }
                            placeholder="Обоснование решения для сторон сделки..."
                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs outline-none focus:border-slate-400"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <button
                            type="button"
                            onClick={() => resolveDispute(deal.id, 'REFUND_BUYER', commentValue)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3.5 py-2.5 text-xs font-semibold text-orange-800 transition-colors hover:bg-orange-100"
                          >
                            <Undo2 className="h-4 w-4" />
                            Вернуть покупателю
                          </button>
                          <button
                            type="button"
                            onClick={() => resolveDispute(deal.id, 'RELEASE_SELLER', commentValue)}
                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            Выплатить продавцу
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`rounded-xl border p-3.5 text-xs ${
                          dispute.status === 'RESOLVED_REFUND'
                            ? 'border-orange-200 bg-orange-50 text-orange-900'
                            : 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        <p className="font-semibold">
                          Вердикт вынесен:{' '}
                          {dispute.status === 'RESOLVED_REFUND'
                            ? `возврат ${formatMoney(fees.buyerTotal, deal.currency)} покупателю`
                            : `выплата ${formatMoney(fees.sellerPayout, deal.currency)} продавцу`}
                        </p>
                        {dispute.resolution_comment && (
                          <p className="mt-1 opacity-90">{dispute.resolution_comment}</p>
                        )}
                        {dispute.resolved_at && (
                          <p className="mt-1.5 text-[11px] opacity-70">
                            Закрыто: {new Date(dispute.resolved_at).toLocaleString('ru-RU')}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
