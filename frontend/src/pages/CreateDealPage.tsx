import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDeals } from '../context/DealsContext';
import { CATEGORY_LABELS, type Currency, CURRENCY_SYMBOLS, type DealCategory } from '../types/deal';

export function CreateDealPage() {
  const { createDeal } = useDeals();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DealCategory>('ACCOUNT');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState<Currency>('KZT');
  const [sellerPhone, setSellerPhone] = useState('+7 701 ');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const numericPrice = Number(price) || 0;
  const serviceFee = Math.round(numericPrice * 0.05);
  const payoutAmount = Math.max(0, numericPrice - serviceFee);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || numericPrice <= 0 || !description.trim()) {
      setError('Заполните название, корректную цену и условия передачи товара.');
      return;
    }
    const deal = createDeal({
      title: title.trim(),
      category,
      price: numericPrice,
      currency,
      description: description.trim(),
      sellerPhone: sellerPhone.trim(),
    });
    navigate(`/deal/${deal.id}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Назад к сделкам
      </Link>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 space-y-1">
          <h1 className="text-xl font-bold text-slate-900 sm:text-2xl">
            Создание безопасной сделки
          </h1>
          <p className="text-sm text-slate-500">
            После создания вы получите уникальную ссылку для отправки покупателю в Instagram или
            Telegram.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Название товара или услуги
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Аккаунт PlayStation с подпиской PS Plus"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Категория</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as DealCategory)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              >
                {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Телефон продавца
              </label>
              <input
                type="tel"
                value={sellerPhone}
                onChange={(e) => setSellerPhone(e.target.value)}
                placeholder="+7 701 000 00 00"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Сумма сделки</label>
              <input
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="25000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Валюта</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as Currency)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              >
                <option value="KZT">KZT (₸)</option>
                <option value="UZS">UZS (сум)</option>
                <option value="KGS">KGS (сом)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Условия и описание передачи
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Опишите, что именно передаётся, формат файлов/доступов и критерии проверки..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-emerald-500"
              required
            />
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Комиссия эскроу (5%)</span>
              <span className="font-medium">
                {serviceFee.toLocaleString('ru-RU')} {CURRENCY_SYMBOLS[currency]}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between font-semibold text-slate-900">
              <span>Выплата продавцу после проверки</span>
              <span>
                {payoutAmount.toLocaleString('ru-RU')} {CURRENCY_SYMBOLS[currency]}
              </span>
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            <ShieldCheck className="h-4 w-4" />
            Создать эскроу-сделку
          </button>
        </form>
      </div>
    </div>
  );
}
