import { useContext } from 'react';
import { DealsContext, type DealsContextValue } from './dealsStore';

export function useDeals(): DealsContextValue {
  const ctx = useContext(DealsContext);
  if (!ctx) {
    throw new Error('useDeals must be used inside DealsProvider');
  }
  return ctx;
}
