import { Paperclip, Send, ShieldAlert, UserCheck } from 'lucide-react';
import { type FormEvent, useEffect, useRef, useState } from 'react';
import { useDeals } from '../context/DealsContext';
import type { ChatMessage, SenderRole } from '../types/deal';

interface DealChatProps {
  dealId: string;
  messages: ChatMessage[];
}

export function DealChat({ dealId, messages }: DealChatProps) {
  const { sendMessage } = useDeals();
  const [activeRole, setActiveRole] = useState<'BUYER' | 'SELLER'>('BUYER');
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState<{ name: string; url: string } | undefined>();
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() && !attachment) return;
    sendMessage(dealId, activeRole, text.trim() || 'Прикреплённый файл', attachment);
    setText('');
    setAttachment(undefined);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setAttachment({ name: file.name, url });
  };

  const renderMessage = (msg: ChatMessage) => {
    if (msg.senderRole === 'SYSTEM') {
      return (
        <div key={msg.id} className="my-2 flex justify-center">
          <div className="inline-flex max-w-md items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-center text-xs font-medium text-amber-900 shadow-2xs">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
            <span>
              {msg.text} <span className="ml-1 text-amber-700/70">{msg.timestamp}</span>
            </span>
          </div>
        </div>
      );
    }

    const isMine = msg.senderRole === activeRole;

    return (
      <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
        <span className="mb-1 px-1 text-[11px] font-medium text-slate-500">
          {msg.senderName} • {msg.timestamp}
        </span>
        <div
          className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm shadow-2xs ${
            isMine
              ? 'rounded-br-sm bg-blue-600 text-white'
              : 'rounded-bl-sm border border-slate-200 bg-slate-100 text-slate-900'
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
          {msg.attachmentName && (
            <div
              className={`mt-2 flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs ${
                isMine ? 'bg-blue-700/70 text-blue-50' : 'bg-white text-slate-700'
              }`}
            >
              <Paperclip className="h-3.5 w-3.5 shrink-0" />
              {msg.attachmentUrl ? (
                <a
                  href={msg.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline hover:opacity-80"
                >
                  {msg.attachmentName}
                </a>
              ) : (
                <span>{msg.attachmentName}</span>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-[520px] flex-col rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Защищённый чат сделки</h3>
          <p className="text-xs text-slate-500">
            Все сообщения и файлы логируются для арбитража
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs">
          <UserCheck className="ml-1.5 h-3.5 w-3.5 text-slate-500" />
          {(['BUYER', 'SELLER'] as SenderRole[]).map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setActiveRole(role as 'BUYER' | 'SELLER')}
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
        {messages.map(renderMessage)}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSubmit} className="border-t border-slate-200 p-3">
        {attachment && (
          <div className="mb-2 flex items-center justify-between rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700">
            <span className="flex items-center gap-1.5 truncate">
              <Paperclip className="h-3.5 w-3.5" />
              {attachment.name}
            </span>
            <button
              type="button"
              onClick={() => setAttachment(undefined)}
              className="ml-2 font-medium text-rose-600 hover:underline"
            >
              Убрать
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
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            title="Прикрепить файл или скриншот"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <input
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Сообщение от имени: ${activeRole === 'BUYER' ? 'Покупатель' : 'Продавец'}...`}
            className="h-10 flex-1 rounded-xl border border-slate-200 px-3.5 text-sm outline-none transition-colors focus:border-blue-500"
          />

          <button
            type="submit"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-blue-600 px-4 text-sm font-medium text-white transition-colors hover:bg-blue-700"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">Отправить</span>
          </button>
        </div>
      </form>
    </div>
  );
}
