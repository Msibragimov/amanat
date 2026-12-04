export type DisputeStatus = 'OPEN' | 'RESOLVED_REFUND' | 'RESOLVED_RELEASE';

export type DisputeVerdict = 'REFUND_BUYER' | 'RELEASE_SELLER';

export interface Dispute {
  id: string;
  deal_id: string;
  reason: string;
  opened_by: 'BUYER' | 'SELLER';
  status: DisputeStatus;
  evidence_summary: string;
  resolution_comment?: string;
  created_at: string;
  resolved_at?: string;
}

export const DISPUTE_STATUS_LABELS: Record<DisputeStatus, string> = {
  OPEN: 'Открыт спор',
  RESOLVED_REFUND: 'Возврат покупателю',
  RESOLVED_RELEASE: 'Выплата продавцу',
};

export const DISPUTE_STATUS_STYLES: Record<DisputeStatus, string> = {
  OPEN: 'bg-rose-50 text-rose-700 border-rose-200',
  RESOLVED_REFUND: 'bg-orange-50 text-orange-800 border-orange-200',
  RESOLVED_RELEASE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};
