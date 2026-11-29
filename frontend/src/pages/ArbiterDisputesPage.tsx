import { CheckCircle2, ExternalLink, Scale, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { useDeals } from '../context/DealsContext';
import { CURRENCY_SYMBOLS } from '../types/deal';

export function ArbiterDisputesPage() {
  const { deals, resolveDispute } = useDeals();

  const disputedDeals = deals.filter((d) => d.status === 'DISPUTED');
  const resolvedDisputes = deals.filter((d) => d.dispute?.verdict);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-3 py-1 text-xs font-semibold text-white">
            <Scale className="h-3.5 w-3.5" />
            RBAC: Роль Арбитра (Arbiter)
          </div>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">Панель разбора споров</h1>
          <p className="text-sm text-slate-500">
            Арбитр изучает переписку и вложения, после чего выносит решение по замороженным
            средствам.
          </p>
        </div>

        <div className="flex gap-3">
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center">
            <p className="text-xs text-slate-500">Открытых споров</p>
            <p className="text-xl font-bold text-rose-600">{disputedDeals.length}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-center">
            <p className="text-xs text-slate-500">Решено</p>
            <p className="text-xl font-bold text-emerald-600">{resolvedDisputes.length}</p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">Активные споры в эскроу</h2>
        </div>

        {disputedDeals.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Открытых споров сейчас нет. Вы можете открыть спор на странице любой оплаченной сделки
            для демонстрации.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-semibold">Сделка</th>
                  <th className="px-5 py-3 font-semibold">Сумма</th>
                  <th className="px-5 py-3 font-semibold">Причина и доказательства</th>
                  <th className="px-5 py-3 text-right font-semibold">Вердикт арбитра</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {disputedDeals.map((deal) => (
                  <tr key={deal.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-4 align-top">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-500">
                          #{deal.id}
                        </span>
                        <StatusBadge status={deal.status} />
                      </div>
                      <p className="mt-1 font-semibold text-slate-900">{deal.title}</p>
                      <Link
                        to={`/deal/${deal.id}`}
                        className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
                      >
                        Открыть чат сделки
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </td>

                    <td className="px-5 py-4 align-top font-bold text-slate-900">
                      {deal.price.toLocaleString('ru-RU')} {CURRENCY_SYMBOLS[deal.currency]}
                    </td>

                    <td className="max-w-sm px-5 py-4 align-top">
                      <p className="font-medium text-slate-800">
                        {deal.dispute?.reason || 'Спор по качеству передачи'}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        {deal.dispute?.evidenceSummary || 'Проверьте логи чата сделки.'}
                      </p>
                    </td>

                    <td className="px-5 py-4 align-top">
                      <div className="flex flex-col items-end gap-2 sm:flex-row sm:justify-end">
                        <button
                          type="button"
                          onClick={() => resolveDispute(deal.id, 'REFUND_BUYER')}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800 hover:bg-orange-100"
                        >
                          <Undo2 className="h-3.5 w-3.5" />
                          Вернуть покупателю
                        </button>
                        <button
                          type="button"
                          onClick={() => resolveDispute(deal.id, 'RELEASE_SELLER')}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Выплатить продавцу
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {resolvedDisputes.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <h2 className="mb-3 text-sm font-semibold text-slate-900">История решений арбитра</h2>
          <div className="space-y-2.5">
            {resolvedDisputes.map((deal) => (
              <div
                key={deal.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm"
              >
                <div>
                  <span className="font-mono text-xs text-slate-500">#{deal.id}</span>{' '}
                  <span className="font-semibold text-slate-900">{deal.title}</span>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={deal.status} />
                  <Link
                    to={`/deal/${deal.id}`}
                    className="text-xs font-medium text-blue-600 hover:underline"
                  >
                    Лог сделки
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
