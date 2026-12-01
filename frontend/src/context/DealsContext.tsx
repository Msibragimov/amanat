import React, { useEffect, useState } from 'react';
import { INITIAL_DISPUTES_BY_DEAL, INITIAL_MESSAGES_BY_DEAL } from '../mocks/chatAndDisputes';
import { INITIAL_DEALS } from '../mocks/deals';
import {
  type ChatAttachment,
  type ChatMessage,
  SENDER_ROLE_LABELS,
  type SenderRole,
} from '../types/chat';
import {
  calculateDealFees,
  type Deal,
  type DealCreate,
  type DealStatus,
  formatMoney,
} from '../types/deal';
import type { Dispute, DisputeVerdict } from '../types/dispute';
import { DealsContext } from './dealsStore';

const DEALS_STORAGE_KEY = 'amanat_deals_v3';
const MESSAGES_STORAGE_KEY = 'amanat_messages_v2';
const DISPUTES_STORAGE_KEY = 'amanat_disputes_v2';

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (char) => {
    const r = Math.floor(Math.random() * 16);
    const v = char === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      return JSON.parse(saved) as T;
    }
  } catch {
    // ignore corrupted storage
  }
  return fallback;
}

function saveToStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

export function DealsProvider({ children }: { children: React.ReactNode }) {
  const [deals, setDeals] = useState<Deal[]>(() => loadFromStorage(DEALS_STORAGE_KEY, INITIAL_DEALS));
  const [messagesByDealId, setMessagesByDealId] = useState<Record<string, ChatMessage[]>>(() =>
    loadFromStorage(MESSAGES_STORAGE_KEY, INITIAL_MESSAGES_BY_DEAL)
  );
  const [disputesByDealId, setDisputesByDealId] = useState<Record<string, Dispute>>(() =>
    loadFromStorage(DISPUTES_STORAGE_KEY, INITIAL_DISPUTES_BY_DEAL)
  );

  useEffect(() => {
    saveToStorage(DEALS_STORAGE_KEY, deals);
  }, [deals]);

  useEffect(() => {
    saveToStorage(MESSAGES_STORAGE_KEY, messagesByDealId);
  }, [messagesByDealId]);

  useEffect(() => {
    saveToStorage(DISPUTES_STORAGE_KEY, disputesByDealId);
  }, [disputesByDealId]);

  const appendMessage = (
    dealId: string,
    senderRole: SenderRole,
    text: string,
    attachment?: ChatAttachment
  ) => {
    const msg: ChatMessage = {
      id: `msg-${generateId()}`,
      deal_id: dealId,
      sender_role: senderRole,
      sender_name: SENDER_ROLE_LABELS[senderRole],
      text,
      created_at: new Date().toISOString(),
      attachment,
    };
    setMessagesByDealId((prev) => ({
      ...prev,
      [dealId]: [...(prev[dealId] ?? []), msg],
    }));
  };

  const getDealById = (id: string) => deals.find((d) => d.id === id);

  const getMessagesByDealId = (dealId: string) => messagesByDealId[dealId] ?? [];

  const getDisputeByDealId = (dealId: string) => disputesByDealId[dealId];

  const createDeal = (input: DealCreate): Deal => {
    const now = new Date().toISOString();
    const newDeal: Deal = {
      id: generateId(),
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
    appendMessage(
      newDeal.id,
      'SYSTEM',
      'Сделка создана (черновик). Выставьте счёт и отправьте безопасную ссылку второй стороне.'
    );
    return newDeal;
  };

  const transitionStatus = (id: string, nextStatus: DealStatus) => {
    const targetDeal = deals.find((d) => d.id === id);
    if (!targetDeal) return;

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

    const fees = calculateDealFees(targetDeal.amount, targetDeal.commission_payer);
    let systemNote = '';
    if (nextStatus === 'PENDING_PAYMENT') {
      systemNote = `Сделка выставлена на оплату. Сумма к внесению покупателем: ${formatMoney(fees.buyerTotal, targetDeal.currency)}.`;
    } else if (nextStatus === 'IN_ESCROW') {
      systemNote = `Деньги заблокированы в эскроу (${formatMoney(fees.buyerTotal, targetDeal.currency)}). Продавец может передавать данные в этом чате.`;
    } else if (nextStatus === 'DELIVERED') {
      systemNote =
        'Продавец передал данные и отметил выполнение заказа. Покупатель проверяет товар перед подтверждением.';
    } else if (nextStatus === 'COMPLETED') {
      systemNote = `Покупатель подтвердил получение. ${formatMoney(fees.sellerPayout, targetDeal.currency)} направлены продавцу (комиссия сервиса: ${formatMoney(fees.totalFee, targetDeal.currency)}).`;
    } else if (nextStatus === 'DISPUTED') {
      systemNote = 'По сделке открыт спор. Средства заморожены до решения независимого арбитра.';
    }

    if (systemNote) {
      appendMessage(id, 'SYSTEM', systemNote);
    }
  };

  const sendMessage = (
    dealId: string,
    senderRole: SenderRole,
    text: string,
    attachment?: ChatAttachment
  ) => {
    appendMessage(dealId, senderRole, text, attachment);
  };

  const openDispute = (
    dealId: string,
    reason: string,
    openedBy: 'BUYER' | 'SELLER' = 'BUYER'
  ) => {
    const targetDeal = deals.find((d) => d.id === dealId);
    if (!targetDeal) return;

    const now = new Date().toISOString();
    const cleanedReason =
      reason.trim() || 'Товар не соответствует описанию или не передан в полном объёме.';

    setDeals((prev) =>
      prev.map((deal) =>
        deal.id === dealId ? { ...deal, status: 'DISPUTED', updated_at: now } : deal
      )
    );

    const dealMessages = messagesByDealId[dealId] ?? [];
    const attachments = dealMessages
      .filter((m) => Boolean(m.attachment))
      .map((m) => m.attachment!.name);

    const evidenceSummary =
      attachments.length > 0
        ? `Переписка (${dealMessages.length} сообщ.) и вложения: ${attachments.join(', ')}.`
        : `Переписка сделки (${dealMessages.length} сообщ.) передана арбитру на проверку.`;

    const newDispute: Dispute = {
      id: `dsp-${generateId().slice(0, 8)}`,
      deal_id: dealId,
      reason: cleanedReason,
      opened_by: openedBy,
      status: 'OPEN',
      evidence_summary: evidenceSummary,
      created_at: now,
    };

    setDisputesByDealId((prev) => ({
      ...prev,
      [dealId]: newDispute,
    }));

    appendMessage(
      dealId,
      'SYSTEM',
      `Открыт спор (${openedBy === 'BUYER' ? 'инициатор: Покупатель' : 'инициатор: Продавец'}): «${cleanedReason}». Средства заблокированы до решения арбитра.`
    );
  };

  const resolveDispute = (
    dealId: string,
    verdict: DisputeVerdict,
    resolutionComment?: string
  ) => {
    const targetDeal = deals.find((d) => d.id === dealId);
    const existingDispute = disputesByDealId[dealId];
    if (!targetDeal || !existingDispute) return;

    const now = new Date().toISOString();
    const fees = calculateDealFees(targetDeal.amount, targetDeal.commission_payer);
    const isRefund = verdict === 'REFUND_BUYER';
    const comment = resolutionComment?.trim();

    setDisputesByDealId((prev) => ({
      ...prev,
      [dealId]: {
        ...existingDispute,
        status: isRefund ? 'RESOLVED_REFUND' : 'RESOLVED_RELEASE',
        resolution_comment:
          comment ||
          (isRefund
            ? 'Претензия покупателя подтверждена по логам чата. Оформлен полный возврат.'
            : 'Обязательства продавца выполнены согласно описанию. Средства разморожены.'),
        resolved_at: now,
      },
    }));

    if (!isRefund) {
      setDeals((prev) =>
        prev.map((deal) =>
          deal.id === dealId ? { ...deal, status: 'COMPLETED', updated_at: now } : deal
        )
      );
    } else {
      setDeals((prev) =>
        prev.map((deal) => (deal.id === dealId ? { ...deal, updated_at: now } : deal))
      );
    }

    const verdictText = isRefund
      ? `Вердикт арбитра (Refund): покупателю возвращено 100% — ${formatMoney(fees.buyerTotal, targetDeal.currency)}.${comment ? ` Комментарий: ${comment}` : ''}`
      : `Вердикт арбитра (Release): продавцу выплачено ${formatMoney(fees.sellerPayout, targetDeal.currency)} (комиссия сервиса: ${formatMoney(fees.totalFee, targetDeal.currency)}).${comment ? ` Комментарий: ${comment}` : ''}`;

    appendMessage(dealId, 'ARBITER', verdictText);
  };

  const resetDemoData = () => {
    localStorage.removeItem(DEALS_STORAGE_KEY);
    localStorage.removeItem(MESSAGES_STORAGE_KEY);
    localStorage.removeItem(DISPUTES_STORAGE_KEY);
    setDeals(INITIAL_DEALS);
    setMessagesByDealId(INITIAL_MESSAGES_BY_DEAL);
    setDisputesByDealId(INITIAL_DISPUTES_BY_DEAL);
  };

  const disputes = Object.values(disputesByDealId).sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );

  return (
    <DealsContext.Provider
      value={{
        deals,
        disputes,
        getDealById,
        getMessagesByDealId,
        getDisputeByDealId,
        createDeal,
        transitionStatus,
        sendMessage,
        openDispute,
        resolveDispute,
        resetDemoData,
      }}
    >
      {children}
    </DealsContext.Provider>
  );
}
