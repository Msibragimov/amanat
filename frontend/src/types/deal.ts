export type DealStatus =
  | 'DRAFT'
  | 'PENDING_PAYMENT'
  | 'IN_ESCROW'
  | 'DELIVERED'
  | 'COMPLETED'
  | 'DISPUTED'
  | 'REFUNDED'
  | 'SPLIT'
  | 'CANCELLED';

export type DealCategory =
  | 'ACCOUNT'
  | 'KEY'
  | 'FREELANCE'
  | 'SOFTWARE'
  | 'DESIGN'
  | 'OTHER';

export type Currency = 'KZT' | 'UZS' | 'KGS' | 'USD';

export type SenderRole = 'BUYER' | 'SELLER' | 'SYSTEM' | 'ARBITER';

export interface ChatMessage {
  id: string;
  senderRole: SenderRole;
  senderName: string;
  text: string;
  timestamp: string;
  attachmentName?: string;
  attachmentUrl?: string;
}

export interface DisputeInfo {
  reason: string;
  openedBy: 'BUYER' | 'SELLER';
  openedAt: string;
  evidenceSummary: string;
  verdict?: 'REFUND_BUYER' | 'RELEASE_SELLER';
  resolvedAt?: string;
}

export interface Deal {
  id: string;
  title: string;
  category: DealCategory;
  price: number;
  currency: Currency;
  description: string;
  status: DealStatus;
  createdAt: string;
  sellerPhone: string;
  buyerPhone?: string;
  messages: ChatMessage[];
  dispute?: DisputeInfo;
}

export const CATEGORY_LABELS: Record<DealCategory, string> = {
  ACCOUNT: 'Игровой / соц. аккаунт',
  KEY: 'Цифровой ключ / подписка',
  FREELANCE: 'Фриланс-услуга',
  SOFTWARE: 'Софт / скрипты',
  DESIGN: 'Графика / дизайн',
  OTHER: 'Другое',
};

export const STATUS_LABELS: Record<DealStatus, string> = {
  DRAFT: 'Черновик',
  PENDING_PAYMENT: 'Ожидает оплаты',
  IN_ESCROW: 'В эскроу (оплачена)',
  DELIVERED: 'Товар передан',
  COMPLETED: 'Завершена',
  DISPUTED: 'Открыт спор',
  REFUNDED: 'Возврат покупателю',
  SPLIT: 'Частичный возврат',
  CANCELLED: 'Отменена',
};

export const CURRENCY_SYMBOLS: Record<Currency, string> = {
  KZT: '₸',
  UZS: 'сум',
  KGS: 'сом',
  USD: '$',
};
