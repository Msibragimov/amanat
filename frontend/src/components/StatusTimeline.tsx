import { AlertTriangle, Check, Lock, PackageCheck, CreditCard, FileText } from 'lucide-react';
import type { DealStatus } from '../types/deal';

const STEPS: { key: DealStatus; label: string; desc: string; icon: typeof FileText }[] = [
  { key: 'PENDING_PAYMENT', label: 'Создана', desc: 'Ожидает оплаты', icon: FileText },
  { key: 'IN_ESCROW', label: 'Оплачена', desc: 'Холд в эскроу', icon: Lock },
  { key: 'DELIVERED', label: 'Передана', desc: 'Проверка товара', icon: PackageCheck },
  { key: 'COMPLETED', label: 'Завершена', desc: 'Выплата продавцу', icon: CreditCard },
];

const ORDER: Record<DealStatus, number> = {
  DRAFT: 0,
  PENDING_PAYMENT: 0,
  IN_ESCROW: 1,
  DELIVERED: 2,
  COMPLETED: 3,
  DISPUTED: 2,
  REFUNDED: 2,
  SPLIT: 2,
  CANCELLED: 0,
};

export function StatusTimeline({ status }: { status: DealStatus }) {
  const currentIdx = ORDER[status];
  const isDisputeOrRefund = status === 'DISPUTED' || status === 'REFUNDED' || status === 'SPLIT';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Жизненный цикл сделки
        </h2>
        {isDisputeOrRefund && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            {status === 'DISPUTED' ? 'Арбитраж активен' : 'Сделка закрыта арбитром'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-4 sm:gap-4">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = status === 'COMPLETED' ? true : idx < currentIdx;
          const isCurrent = status !== 'COMPLETED' && idx === currentIdx;

          return (
            <div
              key={step.key}
              className={`relative flex items-center gap-3 rounded-xl border p-3 transition-colors sm:flex-col sm:items-start sm:gap-2 ${
                isCompleted
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : isCurrent
                    ? isDisputeOrRefund
                      ? 'border-rose-300 bg-rose-50/70'
                      : 'border-blue-300 bg-blue-50/70'
                    : 'border-slate-200 bg-slate-50/50 opacity-65'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  isCompleted
                    ? 'bg-emerald-600 text-white'
                    : isCurrent
                      ? isDisputeOrRefund
                        ? 'bg-rose-600 text-white'
                        : 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{step.label}</p>
                <p className="text-xs text-slate-500">{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
