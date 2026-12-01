import { createContext } from 'react';
import type { Deal, DealCreate, DealStatus } from '../types/deal';

export interface DealsContextValue {
  deals: Deal[];
  getDealById: (id: string) => Deal | undefined;
  createDeal: (input: DealCreate) => Deal;
  transitionStatus: (id: string, nextStatus: DealStatus) => void;
  resetDemoData: () => void;
}

export const DealsContext = createContext<DealsContextValue | null>(null);
