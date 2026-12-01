import { ArrowRight, Lock, PlusCircle, Scale, ShieldCheck, Undo2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from '../components/StatusBadge';
import { useDeals } from '../context/useDeals';
import {
  CATEGORY_LABELS,
  COMMISSION_PAYER_LABELS,
  formatMoney,
  formatShortDealId,
} from '../types/deal';

export function HomePage() {
  const { deals, getDisputeByDealId } = useDeals();

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 p-6 text-white shadow-sm sm:p-10">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            P2P Escrow для Центральной Азии
          </div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Безопасные сделки с цифровыми товарами через независимый эскроу
          </h1>
          <p className="text-sm text-slate-300 sm:text-base">
            Покупатель переводит средства на защищённый счёт, продавец передаёт цифровой товар в
            чате сделки, а деньги размораживаются только после проверки. В спорных случаях решает
            арбитр.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/create"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-emerald-400"
            >
              <PlusCircle className="h-4 w-4" />
              Создать безопасную сделку
            </Link>
            <Link
              to="/admin/disputes"
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Scale className="h-4 w-4" />
              Панель арбитра
            </Link>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Lock className="mb-2 h-5 w-5 text-emerald-600" />
          <h3 className="text-sm font-semibold text-slate-900">Холдирование средств</h3>
          <p className="mt-1 text-xs text-slate-500">
            Деньги замораживаются в эскроу и не уходят продавцу до подтверждения получения.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <ShieldCheck className="mb-2 h-5 w-5 text-blue-600" />
          <h3 className="text-sm font-semibold text-slate-900">Логируемый чат</h3>
          <p className="mt-1 text-xs text-slate-500">
            Передача логинов, ключей и скриншотов фиксируется внутри защищённого чата сделки.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <Scale className="mb-2 h-5 w-5 text-amber-600" />
          <h3 className="text-sm font-semibold text-slate-900">Независимый арбитраж</h3>
          <p className="mt-1 text-xs text-slate-500">
            При спорных ситуациях выплата блокируется, а арбитр проверяет логи и выносит вердикт.
          </p>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Активные и демо-сделки</h2>
          <span className="text-xs font-medium text-slate-500">Всего: {deals.length}</span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {deals.map((deal) => {
            const dispute = getDisputeByDealId(deal.id);
            const isRefunded = dispute?.status === 'RESOLVED_REFUND';

            return (
              <Link
                key={deal.id}
                to={`/deal/${deal.id}`}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 transition-all hover:border-emerald-300 hover:shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-500">
                      #{formatShortDealId(deal.id)}
                    </span>
                    {isRefunded ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-orange-200 bg-orange-50 px-2.5 py-0.5 text-xs font-semibold text-orange-800">
                        <Undo2 className="h-3 w-3" />
                        Возврат покупателю
                      </span>
                    ) : (
                      <StatusBadge status={deal.status} />
                    )}
                  </div>
                  <h3 className="text-base font-semibold text-slate-900 group-hover:text-emerald-700">
                    {deal.title}
                  </h3>
                  {deal.description && (
                    <p className="line-clamp-2 text-xs text-slate-500">{deal.description}</p>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                  <div>
                    <span className="text-xs text-slate-400">
                      {CATEGORY_LABELS[deal.category]} • Комиссия:{' '}
                      {COMMISSION_PAYER_LABELS[deal.commission_payer]}
                    </span>
                    <p className="text-base font-bold text-slate-900">
                      {formatMoney(deal.amount, deal.currency)}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                    Открыть
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
