import React, { createContext, useContext, useEffect, useState } from 'react';
import { INITIAL_DEALS } from '../mocks/deals';
import type {
  ChatMessage,
  Currency,
  Deal,
  DealCategory,
  DealStatus,
  SenderRole,
} from '../types/deal';

const STORAGE_KEY = 'amanat_deals_v1';

interface CreateDealInput {
  title: string;
  category: DealCategory;
  price: number;
  currency: Currency;
  description: string;
  sellerPhone: string;
}

interface DealsContextValue {
  deals: Deal[];
  getDealById: (id: string) => Deal | undefined;
  createDeal: (input: CreateDealInput) => Deal;
  transitionStatus: (id: string, nextStatus: DealStatus, systemNote: string, disputeReason?: string) => void;
  sendMessage: (
    dealId: string,
    senderRole: SenderRole,
    text: string,
    attachment?: { name: string; url: string }
  ) => void;
  resolveDispute: (dealId: string, verdict: 'REFUND_BUYER' | 'RELEASE_SELLER') => void;
  resetDemoData: () => void;
}

const DealsContext = createContext<DealsContextValue | null>(null);

function formatTimeNow(): string {
  const now = new Date();
  return now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export function DealsProvider({ children }: { children: React.ReactNode }) {
  const [deals, setDeals] = useState<Deal[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return JSON.parse(saved) as Deal[];
      }
    } catch {
      // ignore corrupted localStorage
    }
    return INITIAL_DEALS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
    } catch {
      // ignore storage quota errors
    }
  }, [deals]);

  const getDealById = (id: string) => deals.find((d) => d.id === id);

  const createDeal = (input: CreateDealInput): Deal => {
    const id = `AMN-${Math.floor(1050 + Math.random() * 8900)}`;
    const newDeal: Deal = {
      id,
      title: input.title,
      category: input.category,
      price: input.price,
      currency: input.currency,
      description: input.description,
      status: 'PENDING_PAYMENT',
      createdAt: new Date().toISOString(),
      sellerPhone: input.sellerPhone || '+7 700 000 00 00',
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderRole: 'SYSTEM',
          senderName: 'Amanat Escrow',
          text: `Сделка #${id} создана. Отправьте безопасную ссылку покупателю для оплаты в эскроу.`,
          timestamp: formatTimeNow(),
        },
      ],
    };
    setDeals((prev) => [newDeal, ...prev]);
    return newDeal;
  };

  const transitionStatus = (
    id: string,
    nextStatus: DealStatus,
    systemNote: string,
    disputeReason?: string
  ) => {
    setDeals((prev) =>
      prev.map((deal) => {
        if (deal.id !== id) return deal;
        const sysMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          senderRole: 'SYSTEM',
          senderName: 'Amanat Escrow',
          text: systemNote,
          timestamp: formatTimeNow(),
        };
        return {
          ...deal,
          status: nextStatus,
          messages: [...deal.messages, sysMsg],
          dispute:
            nextStatus === 'DISPUTED'
              ? {
                  reason: disputeReason || 'Покупатель оспаривает качество/комплектность товара',
                  openedBy: 'BUYER',
                  openedAt: new Date().toLocaleString('ru-RU'),
                  evidenceSummary: 'Материалы и переписка сделки переданы на рассмотрение арбитру.',
                }
              : deal.dispute,
        };
      })
    );
  };

  const sendMessage = (
    dealId: string,
    senderRole: SenderRole,
    text: string,
    attachment?: { name: string; url: string }
  ) => {
    const senderNames: Record<SenderRole, string> = {
      BUYER: 'Покупатель',
      SELLER: 'Продавец',
      SYSTEM: 'Amanat Escrow',
      ARBITER: 'Арбитр',
    };
    const msg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      senderRole,
      senderName: senderNames[senderRole],
      text,
      timestamp: formatTimeNow(),
      attachmentName: attachment?.name,
      attachmentUrl: attachment?.url,
    };
    setDeals((prev) =>
      prev.map((deal) =>
        deal.id === dealId ? { ...deal, messages: [...deal.messages, msg] } : deal
      )
    );
  };

  const resolveDispute = (dealId: string, verdict: 'REFUND_BUYER' | 'RELEASE_SELLER') => {
    setDeals((prev) =>
      prev.map((deal) => {
        if (deal.id !== dealId) return deal;
        const isRefund = verdict === 'REFUND_BUYER';
        const nextStatus: DealStatus = isRefund ? 'REFUNDED' : 'COMPLETED';
        const sysMsg: ChatMessage = {
          id: `msg-${Date.now()}`,
          senderRole: 'SYSTEM',
          senderName: 'Amanat Arbiter',
          text: isRefund
            ? 'Вердикт арбитра: средства возвращены покупателю в полном объёме (100%).'
            : 'Вердикт арбитра: товар передан корректно. Средства выплачены продавцу (за вычетом комиссии 5%).',
          timestamp: formatTimeNow(),
        };
        return {
          ...deal,
          status: nextStatus,
          messages: [...deal.messages, sysMsg],
          dispute: deal.dispute
            ? {
                ...deal.dispute,
                verdict,
                resolvedAt: new Date().toLocaleString('ru-RU'),
              }
            : undefined,
        };
      })
    );
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setDeals(INITIAL_DEALS);
  };

  return (
    <DealsContext.Provider
      value={{
        deals,
        getDealById,
        createDeal,
        transitionStatus,
        sendMessage,
        resolveDispute,
        resetDemoData,
      }}
    >
      {children}
    </DealsContext.Provider>
  );
}

export function useDeals() {
  const ctx = useContext(DealsContext);
  if (!ctx) {
    throw new Error('useDeals must be used inside DealsProvider');
  }
  return ctx;
}
