import React, { useEffect, useState } from 'react';
import { INITIAL_DEALS } from '../mocks/deals';
import type { Deal, DealCreate, DealStatus } from '../types/deal';
import { DealsContext } from './dealsStore';

const STORAGE_KEY = 'amanat_deals_v2';

function generateDealId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const r = Math.floor(Math.random() * 16);
    const v = char === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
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

  const createDeal = (input: DealCreate): Deal => {
    const now = new Date().toISOString();
    const newDeal: Deal = {
      id: generateDealId(),
      title: input.title.trim(),
      description: input.description?.trim() ? input.description.trim() : null,
      amount: input.amount,
      currency: input.currency,
      category: input.category,
      commission_payer: input.commission_payer,
      status: 'DRAFT',
      buyer_id: input.buyer_id ?? null,
      seller_id: input.seller_id ?? null,
      created_at: now,
      updated_at: now,
    };
    setDeals((prev) => [newDeal, ...prev]);
    return newDeal;
  };

  const transitionStatus = (id: string, nextStatus: DealStatus) => {
    const now = new Date().toISOString();
    setDeals((prev) =>
      prev.map((deal) =>
        deal.id === id
          ? {
              ...deal,
              status: nextStatus,
              updated_at: now,
            }
          : deal
      )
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
        resetDemoData,
      }}
    >
      {children}
    </DealsContext.Provider>
  );
}
