import {
  AlertTriangle,
  Check,
  CheckCircle2,
  FileText,
  Lock,
  PackageCheck,
  Undo2,
} from 'lucide-react';
import type { DealStatus } from '../types/deal';
import type { DisputeStatus } from '../types/dispute';

const STEPS: { key: DealStatus; label: string; desc: string; icon: typeof FileText }[] = [
  { key: 'DRAFT', label: '1. Создана', desc: 'Черновик / ожидание оплаты', icon: FileText },
  { key: 'IN_ESCROW', label: '2. Оплачена в эскроу', desc: 'Средства в холде', icon: Lock },
  { key: 'DELIVERED', label: '3. Товар передан', desc: 'Проверка покупателем', icon: PackageCheck },
  { key: 'COMPLETED', label: '4. Подтверждена', desc: 'Выплата продавцу', icon: CheckCircle2 },
];

const ORDER: Record<DealStatus, number> = {
  DRAFT: 0,
  PENDING_PAYMENT: 0,
  IN_ESCROW: 1,
  DELIVERED: 2,
  COMPLETED: 3,
  DISPUTED: 2,
};

interface StatusTimelineProps {
  status: DealStatus;
  disputeStatus?: DisputeStatus;
}

export function StatusTimeline({ status, disputeStatus }: StatusTimelineProps) {
  const currentIdx = ORDER[status];
  const isRefunded = disputeStatus === 'RESOLVED_REFUND';
  const isDisputed = status === 'DISPUTED' && !isRefunded;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Таймлайн статусов сделки
        </h2>
        {isDisputed && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
            <AlertTriangle className="h-3.5 w-3.5" />
            Открыт спор — средства заморожены
          </span>
        )}
        {isRefunded && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-800">
            <Undo2 className="h-3.5 w-3.5" />
            Закрыта арбитром — возврат покупателю (100%)
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {STEPS.map((step, idx) => {
          const Icon = step.icon;
          const isCompleted = status === 'COMPLETED' ? true : idx < currentIdx;
          const isCurrent = status !== 'COMPLETED' && idx === currentIdx;

          const stepDesc =
            idx === 0 && status === 'DRAFT'
              ? 'Черновик сделки'
              : idx === 0 && status === 'PENDING_PAYMENT'
                ? 'Ожидает оплаты'
                : step.desc;

          return (
            <div
              key={step.key}
              className={`relative flex items-center gap-3 rounded-xl border p-3 transition-colors lg:flex-col lg:items-start lg:gap-2 ${
                isCompleted
                  ? 'border-emerald-200 bg-emerald-50/60'
                  : isCurrent
                    ? isRefunded
                      ? 'border-orange-300 bg-orange-50/70'
                      : isDisputed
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
                      ? isRefunded
                        ? 'bg-orange-600 text-white'
                        : isDisputed
                          ? 'bg-rose-600 text-white'
                          : 'bg-blue-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isCompleted ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{step.label}</p>
                <p className="text-xs text-slate-500">{stepDesc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
