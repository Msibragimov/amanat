export type SenderRole = 'BUYER' | 'SELLER' | 'SYSTEM' | 'ARBITER';

export interface ChatAttachment {
  name: string;
  url?: string;
  isImage?: boolean;
}

export interface ChatMessage {
  id: string;
  deal_id: string;
  sender_role: SenderRole;
  sender_name: string;
  text: string;
  created_at: string;
  attachment?: ChatAttachment;
}

export const SENDER_ROLE_LABELS: Record<SenderRole, string> = {
  BUYER: 'Покупатель',
  SELLER: 'Продавец',
  SYSTEM: 'Amanat Escrow',
  ARBITER: 'Арбитр',
};
