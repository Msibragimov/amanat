import { createContext } from 'react';
import type { ChatAttachment, ChatMessage, SenderRole } from '../types/chat';
import type { Deal, DealCreate, DealStatus } from '../types/deal';
import type { Dispute, DisputeVerdict } from '../types/dispute';

export interface DealsContextValue {
  deals: Deal[];
  disputes: Dispute[];
  getDealById: (id: string) => Deal | undefined;
  getMessagesByDealId: (dealId: string) => ChatMessage[];
  getDisputeByDealId: (dealId: string) => Dispute | undefined;
  createDeal: (input: DealCreate) => Deal;
  transitionStatus: (id: string, nextStatus: DealStatus) => void;
  sendMessage: (
    dealId: string,
    senderRole: SenderRole,
    text: string,
    attachment?: ChatAttachment
  ) => void;
  openDispute: (dealId: string, reason: string, openedBy?: 'BUYER' | 'SELLER') => void;
  resolveDispute: (dealId: string, verdict: DisputeVerdict, resolutionComment?: string) => void;
  resetDemoData: () => void;
}

export const DealsContext = createContext<DealsContextValue | null>(null);
