import type { ChatMessage } from '../types/chat';
import type { Dispute } from '../types/dispute';

const DEAL_STEAM = 'a4c1d9e0-3f12-4b88-9c01-104200000001';
const DEAL_BRANDBOOK = 'b7e2f4a1-6d34-4a91-8b02-104300000002';
const DEAL_JETBRAINS = 'c9a3b5d2-8e56-4c12-9d03-104400000003';
const DEAL_SCRAPY = 'd1f4c6e3-2a78-4d23-8e04-104500000004';

export const INITIAL_MESSAGES_BY_DEAL: Record<string, ChatMessage[]> = {
  [DEAL_STEAM]: [
    {
      id: 'msg-101',
      deal_id: DEAL_STEAM,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Сделка создана. Ожидание оплаты от покупателя.',
      created_at: '2026-11-29T10:15:00Z',
    },
    {
      id: 'msg-102',
      deal_id: DEAL_STEAM,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Деньги заблокированы в эскроу (26 250 ₸ с учётом комиссии 5%). Продавец может передавать данные.',
      created_at: '2026-11-29T10:22:00Z',
    },
    {
      id: 'msg-103',
      deal_id: DEAL_STEAM,
      sender_role: 'SELLER',
      sender_name: 'Продавец',
      text: 'Привет! Оплату в эскроу вижу, сейчас подготовлю логин и пароль от родной почты Firstmail.',
      created_at: '2026-11-29T10:24:00Z',
    },
    {
      id: 'msg-104',
      deal_id: DEAL_STEAM,
      sender_role: 'BUYER',
      sender_name: 'Покупатель',
      text: 'Отлично, жду данные. Сразу проверю отсутствие VAC-бана и сменю привязку.',
      created_at: '2026-11-29T10:26:00Z',
    },
  ],
  [DEAL_BRANDBOOK]: [
    {
      id: 'msg-201',
      deal_id: DEAL_BRANDBOOK,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Деньги заблокированы в эскроу: 615 000 сум (комиссия 5% разделена 50/50).',
      created_at: '2026-11-28T16:45:00Z',
    },
    {
      id: 'msg-202',
      deal_id: DEAL_BRANDBOOK,
      sender_role: 'SELLER',
      sender_name: 'Продавец',
      text: 'Отправил архив с материалами и ссылку на макеты.',
      created_at: '2026-11-28T19:10:00Z',
      attachment: {
        name: 'brandbook_v1.zip',
        isImage: false,
      },
    },
    {
      id: 'msg-203',
      deal_id: DEAL_BRANDBOOK,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Продавец передал данные и отметил выполнение заказа. Покупатель проверяет файлы.',
      created_at: '2026-11-28T19:11:00Z',
    },
    {
      id: 'msg-204',
      deal_id: DEAL_BRANDBOOK,
      sender_role: 'BUYER',
      sender_name: 'Покупатель',
      text: 'В архиве только растровые PNG, нет векторных исходников SVG/AI, как указано в условиях сделки.',
      created_at: '2026-11-28T19:35:00Z',
      attachment: {
        name: 'folder_contents_screenshot.png',
        isImage: false,
      },
    },
    {
      id: 'msg-205',
      deal_id: DEAL_BRANDBOOK,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Покупатель открыл спор. Выплата заморожена до решения независимого арбитра.',
      created_at: '2026-11-28T19:40:00Z',
    },
  ],
  [DEAL_JETBRAINS]: [
    {
      id: 'msg-301',
      deal_id: DEAL_JETBRAINS,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Сделка создана и выставлена на оплату. Отправьте ссылку покупателю для внесения средств в эскроу.',
      created_at: '2026-11-29T12:00:00Z',
    },
  ],
  [DEAL_SCRAPY]: [
    {
      id: 'msg-401',
      deal_id: DEAL_SCRAPY,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Деньги заблокированы в эскроу (9 500 ₽). Продавец может передавать файлы.',
      created_at: '2026-11-27T09:15:00Z',
    },
    {
      id: 'msg-402',
      deal_id: DEAL_SCRAPY,
      sender_role: 'SELLER',
      sender_name: 'Продавец',
      text: 'Скинул архив со Scrapy-пауком, Dockerfile и README.',
      created_at: '2026-11-27T13:40:00Z',
      attachment: {
        name: 'catalog_scrapy_docker.zip',
        isImage: false,
      },
    },
    {
      id: 'msg-403',
      deal_id: DEAL_SCRAPY,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Продавец передал данные. Покупатель проверяет работу скрипта.',
      created_at: '2026-11-27T13:41:00Z',
    },
    {
      id: 'msg-404',
      deal_id: DEAL_SCRAPY,
      sender_role: 'BUYER',
      sender_name: 'Покупатель',
      text: 'Всё запустилось в Docker, CSV собирается корректно. Подтверждаю получение!',
      created_at: '2026-11-27T15:10:00Z',
    },
    {
      id: 'msg-405',
      deal_id: DEAL_SCRAPY,
      sender_role: 'SYSTEM',
      sender_name: 'Amanat Escrow',
      text: 'Сделка подтверждена. 9 025 ₽ выплачены продавцу (комиссия сервиса 5%: 475 ₽).',
      created_at: '2026-11-27T15:12:00Z',
    },
  ],
};

export const INITIAL_DISPUTES_BY_DEAL: Record<string, Dispute> = {
  [DEAL_BRANDBOOK]: {
    id: 'dsp-1043-0001',
    deal_id: DEAL_BRANDBOOK,
    reason: 'Неполная комплектация: отсутствуют векторные исходники SVG/AI, указанные в условиях сделки.',
    opened_by: 'BUYER',
    status: 'OPEN',
    evidence_summary:
      'В чате приложен архив brandbook_v1.zip и скриншот содержимого папки без векторных файлов.',
    created_at: '2026-11-28T19:40:00Z',
  },
};
