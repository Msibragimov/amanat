import { type DealStatus, STATUS_LABELS } from '../types/deal';

const STATUS_STYLES: Record<DealStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-700 border-slate-200',
  PENDING_PAYMENT: 'bg-amber-50 text-amber-800 border-amber-200',
  IN_ESCROW: 'bg-blue-50 text-blue-700 border-blue-200',
  DELIVERED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  DISPUTED: 'bg-rose-50 text-rose-700 border-rose-200',
  REFUNDED: 'bg-orange-50 text-orange-700 border-orange-200',
  SPLIT: 'bg-purple-50 text-purple-700 border-purple-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
};

export function StatusBadge({ status }: { status: DealStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
