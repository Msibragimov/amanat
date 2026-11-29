import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Copy,
  CreditCard,
  PackageCheck,
  Scale,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DealChat } from '../components/DealChat';
import { StatusBadge } from '../components/StatusBadge';
import { StatusTimeline } from '../components/StatusTimeline';
import { useDeals } from '../context/DealsContext';
import { CATEGORY_LABELS, CURRENCY_SYMBOLS } from '../types/deal';

export function DealPage() {
  const { id } = useParams<{ id: string }>();
  const { getDealById, transitionStatus } = useDeals();
  const [copied, setCopied] = useState(false);

  const deal = id ? getDealById(id) : undefined;

  if (!deal) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-lg font-bold text-slate-900">Сделка не найдена</h1>
        <p className="mt-2 text-sm text-slate-500">
          Проверьте идентификатор сделки или вернитесь на главную страницу.
        </p>
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          К списку сделок
        </Link>
      </div>
    );
  }

  const symbol = CURRENCY_SYMBOLS[deal.currency];
  const fee = Math.round(deal.price * 0.05);
  const sellerPayout = deal.price - fee;

  const handleCopyLink = () => {
    navigator.clipboard?.writeText(window.location.href);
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

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Copy className="h-3.5 w-3.5" />
          {copied ? 'Ссылка скопирована!' : 'Скопировать ссылку на сделку'}
        </button>
      </div>

      <StatusTimeline status={deal.status} />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-xs font-semibold text-slate-400">#{deal.id}</span>
              <StatusBadge status={deal.status} />
            </div>

            <h1 className="mt-2 text-xl font-bold text-slate-900">{deal.title}</h1>
            <p className="mt-1 text-xs font-medium text-slate-500">
              {CATEGORY_LABELS[deal.category]}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">{deal.description}</p>

            <div className="mt-5 space-y-2 rounded-xl bg-slate-50 p-4 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Сумма в эскроу</span>
                <span className="font-bold text-slate-900">
                  {deal.price.toLocaleString('ru-RU')} {symbol}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-500">Комиссия сервиса (5%)</span>
                <span className="text-slate-700">
                  {fee.toLocaleString('ru-RU')} {symbol}
                </span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-xs">
                <span className="text-slate-500">К выплате продавцу</span>
                <span className="font-semibold text-emerald-700">
                  {sellerPayout.toLocaleString('ru-RU')} {symbol}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <h2 className="text-sm font-semibold text-slate-900">
              Симуляция действий (Sandbox)
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Переключайте этапы сделки, чтобы протестировать эскроу-флоу до подключения API.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              {(deal.status === 'DRAFT' || deal.status === 'PENDING_PAYMENT') && (
                <button
                  type="button"
                  onClick={() =>
                    transitionStatus(
                      deal.id,
                      'IN_ESCROW',
                      `Покупатель оплатил ${deal.price.toLocaleString('ru-RU')} ${symbol}. Средства заморожены на эскроу-счёте.`
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
                >
                  <CreditCard className="h-4 w-4" />
                  Оплатить в эскроу (покупатель)
                </button>
              )}

              {deal.status === 'IN_ESCROW' && (
                <button
                  type="button"
                  onClick={() =>
                    transitionStatus(
                      deal.id,
                      'DELIVERED',
                      'Продавец отметил передачу цифрового товара. Покупатель проверяет доступ/файлы.'
                    )
                  }
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <PackageCheck className="h-4 w-4" />
                  Подтвердить передачу товара (продавец)
                </button>
              )}

              {(deal.status === 'IN_ESCROW' || deal.status === 'DELIVERED') && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      transitionStatus(
                        deal.id,
                        'COMPLETED',
                        `Покупатель подтвердил получение. ${sellerPayout.toLocaleString('ru-RU')} ${symbol} переведены продавцу.`
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Подтвердить получение и выплатить
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      transitionStatus(
                        deal.id,
                        'DISPUTED',
                        'Открыт спор! Средства заблокированы до решения независимого арбитра.',
                        'Товар не соответствует описанию или не передан в полном объёме'
                      )
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Открыть спор (арбитраж)
                  </button>
                </>
              )}

              {deal.status === 'DISPUTED' && (
                <Link
                  to="/admin/disputes"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
                >
                  <Scale className="h-4 w-4" />
                  Перейти в панель арбитра
                </Link>
              )}

              {(deal.status === 'COMPLETED' || deal.status === 'REFUNDED') && (
                <div className="rounded-xl bg-slate-50 px-4 py-3 text-center text-xs font-medium text-slate-600">
                  Сделка завершена. Финансовые операции по эскроу закрыты.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <DealChat dealId={deal.id} messages={deal.messages} />
        </div>
      </div>
    </div>
  );
}
