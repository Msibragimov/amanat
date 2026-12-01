import {
  Image as ImageIcon,
  Paperclip,
  Scale,
  Send,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from 'react';
import { useDeals } from '../context/useDeals';
import type { ChatAttachment, ChatMessage } from '../types/chat';

interface DealChatProps {
  dealId: string;
  messages: ChatMessage[];
  disabled?: boolean;
}

const MAX_DATA_URL_BYTES = 500 * 1024;

function formatMessageTime(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
}

export function DealChat({ dealId, messages, disabled = false }: DealChatProps) {
  const { sendMessage } = useDeals();
  const [activeRole, setActiveRole] = useState<'BUYER' | 'SELLER'>('BUYER');
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachment | undefined>();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (disabled) return;
    if (!text.trim() && !attachment) return;
    sendMessage(dealId, activeRole, text.trim() || 'Прикреплён файл', attachment);
    setText('');
    setAttachment(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith('image/');

    if (isImage && file.size <= MAX_DATA_URL_BYTES) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setAttachment({ name: file.name, url: reader.result, isImage: true });
        }
      };
      reader.readAsDataURL(file);
      return;
    }

    const url = URL.createObjectURL(file);
    setAttachment({ name: file.name, url, isImage });
  };

  const clearAttachment = () => {
    setAttachment(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const renderMessage = (msg: ChatMessage) => {
    const time = formatMessageTime(msg.created_at);

    if (msg.sender_role === 'SYSTEM') {
      return (
        <div key={msg.id} className="my-2 flex justify-center">
          <div className="inline-flex max-w-lg items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 shadow-2xs">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              {msg.text}
              {time && <span className="ml-1.5 text-amber-700/70">{time}</span>}
            </span>
          </div>
        </div>
      );
    }

    if (msg.sender_role === 'ARBITER') {
      return (
        <div key={msg.id} className="my-2 flex justify-center">
          <div className="inline-flex max-w-lg items-start gap-2 rounded-xl border border-slate-300 bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xs">
            <Scale className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Решение арбитра • {time}
              </p>
              <p className="mt-0.5 leading-relaxed text-slate-100">{msg.text}</p>
            </div>
          </div>
        </div>
      );
    }

    const isMine = msg.sender_role === activeRole;

    return (
      <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
        <span className="mb-1 px-1 text-[11px] font-medium text-slate-500">
          {msg.sender_name}
          {time ? ` • ${time}` : ''}
        </span>
        <div
          className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs sm:max-w-[78%] ${
            isMine
              ? 'rounded-br-sm bg-blue-600 text-white'
              : 'rounded-bl-sm border border-slate-200 bg-slate-100 text-slate-900'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{msg.text}</p>

          {msg.attachment && (
            <div className="mt-2 space-y-1.5">
              {msg.attachment.isImage && msg.attachment.url && (
                <a href={msg.attachment.url} target="_blank" rel="noreferrer" className="block">
                  <img
                    src={msg.attachment.url}
                    alt={msg.attachment.name}
                    className="max-h-48 rounded-lg border border-black/10 object-cover"
                  />
                </a>
              )}
              <div
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${
                  isMine ? 'bg-blue-700/70 text-blue-50' : 'bg-white text-slate-700'
                }`}
              >
                {msg.attachment.isImage ? (
                  <ImageIcon className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <Paperclip className="h-3.5 w-3.5 shrink-0" />
                )}
                {msg.attachment.url ? (
                  <a
                    href={msg.attachment.url}
                    target="_blank"
                    rel="noreferrer"
                    className="truncate underline hover:opacity-80"
                  >
                    {msg.attachment.name}
                  </a>
                ) : (
                  <span className="truncate">{msg.attachment.name}</span>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-[480px] flex-col rounded-2xl border border-slate-200 bg-white shadow-xs sm:h-[580px]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Защищённый чат сделки</h2>
          <p className="text-xs text-slate-500">
            Переписка и скриншоты логируются для разбора споров арбитром
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
          <UserCheck className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
          {(['BUYER', 'SELLER'] as const).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setActiveRole(role)}
              className={`rounded-md px-2.5 py-1 font-medium transition-colors ${
                activeRole === role
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {role === 'BUYER' ? 'Покупатель' : 'Продавец'}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-xs text-slate-400">
            Сообщений пока нет. Напишите участнику сделки, чтобы начать общение.
          </div>
        ) : (
          messages.map(renderMessage)
        )}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 p-3">
        {attachment && (
          <div className="mb-2 flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-700">
            <div className="flex min-w-0 items-center gap-2">
              {attachment.isImage && attachment.url ? (
                <img
                  src={attachment.url}
                  alt={attachment.name}
                  className="h-9 w-9 shrink-0 rounded-md object-cover"
                />
              ) : (
                <Paperclip className="h-4 w-4 shrink-0 text-slate-500" />
              )}
              <span className="truncate font-medium">{attachment.name}</span>
            </div>
            <button
              type="button"
              onClick={clearAttachment}
              aria-label="Убрать вложение"
              className="rounded-md p-1 text-slate-400 hover:bg-slate-200 hover:text-rose-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept="image/*,.pdf,.zip,.txt"
            disabled={disabled}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            title="Прикрепить файл или скриншот"
            aria-label="Прикрепить файл или скриншот"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={disabled}
            placeholder={
              disabled
                ? 'Чат закрыт после завершения сделки'
                : `Сообщение от имени: ${activeRole === 'BUYER' ? 'Покупатель' : 'Продавец'} (Enter — отправить)...`
            }
            className="h-10 flex-1 rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition-colors focus:border-blue-500 disabled:bg-slate-50 disabled:text-slate-400"
          />

          <button
            type="submit"
            disabled={disabled || (!text.trim() && !attachment)}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Отправить</span>
          </button>
        </div>
      </form>
    </div>
  );
}
