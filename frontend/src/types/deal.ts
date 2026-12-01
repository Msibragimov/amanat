export type DealStatus =
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'IN_ESCROW'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'DISPUTED';

export type DealCategory = 'ACCOUNT' | 'KEY' | 'FREELANCE' | 'OTHER';

export type DealCurrency = 'KZT' | 'UZS' | 'USD' | 'RUB';

export type CommissionPayer = 'BUYER' | 'SELLER' | 'SPLIT';

export interface DealCreate {
  title: string;
  description: string | null;
  amount: number;
  currency: DealCurrency;
  category: DealCategory;
  commission_payer: CommissionPayer;
  buyer_id?: string | null;
  seller_id?: string | null;
}

export interface Deal {
  id: string;
  title: string;
  description: string | null;
  amount: number;
  currency: DealCurrency;
  category: DealCategory;
  commission_payer: CommissionPayer;
  status: DealStatus;
  buyer_id: string | null;
  seller_id: string | null;
  created_at: string;
  updated_at: string;
}

export const SERVICE_FEE_RATE = 0.05;

export const CATEGORY_LABELS: Record<DealCategory, string> = {
  ACCOUNT: 'Игровой / соц. аккаунт',
  KEY: 'Цифровой ключ / подписка',
  FREELANCE: 'Фриланс-услуга',
  OTHER: 'Другое',
};

export const STATUS_LABELS: Record<DealStatus, string> = {
  DRAFT: 'Черновик',
  PENDING_PAYMENT: 'Ожидает оплаты',
  IN_ESCROW: 'В эскроу (оплачена)',
  DELIVERED: 'Товар передан',
  COMPLETED: 'Подтверждена',
  DISPUTED: 'Открыт спор',
};

export const CURRENCY_SYMBOLS: Record<DealCurrency, string> = {
  KZT: '₸',
  UZS: 'сум',
  USD: '$',
  RUB: '₽',
};

export const CURRENCY_LABELS: Record<DealCurrency, string> = {
  KZT: 'KZT (₸)',
  UZS: 'UZS (сум)',
  USD: 'USD ($)',
  RUB: 'RUB (₽)',
};

export const COMMISSION_PAYER_LABELS: Record<CommissionPayer, string> = {
  BUYER: 'Покупатель',
  SELLER: 'Продавец',
  SPLIT: '50 / 50',
};

export const COMMISSION_PAYER_DESCRIPTIONS: Record<CommissionPayer, string> = {
  BUYER: 'Покупатель оплачивает +5% сверх суммы',
  SELLER: 'Комиссия 5% удерживается из выплаты продавцу',
  SPLIT: 'По 2.5% с покупателя и продавца',
};

export interface DealFeeBreakdown {
  totalFee: number;
  buyerFee: number;
  sellerFee: number;
  buyerTotal: number;
  sellerPayout: number;
}

function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}

export function calculateDealFees(
  amount: number,
  commissionPayer: CommissionPayer,
  feeRate = SERVICE_FEE_RATE
): DealFeeBreakdown {
  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 0;
  const totalFee = roundMoney(safeAmount * feeRate);

  let buyerFee = 0;
  let sellerFee = 0;

  if (commissionPayer === 'BUYER') {
    buyerFee = totalFee;
  } else if (commissionPayer === 'SELLER') {
    sellerFee = totalFee;
  } else {
    buyerFee = roundMoney(totalFee / 2);
    sellerFee = roundMoney(totalFee - buyerFee);
  }

  return {
    totalFee,
    buyerFee,
    sellerFee,
    buyerTotal: roundMoney(safeAmount + buyerFee),
    sellerPayout: Math.max(0, roundMoney(safeAmount - sellerFee)),
  };
}

export function formatMoney(value: number, currency: DealCurrency): string {
  return `${value.toLocaleString('ru-RU', { maximumFractionDigits: 2 })} ${CURRENCY_SYMBOLS[currency]}`;
}

export function formatShortDealId(id: string): string {
  return id.slice(0, 8).toUpperCase();
}
