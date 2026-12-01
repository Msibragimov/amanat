import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDeals } from '../context/useDeals';
import {
  calculateDealFees,
  CATEGORY_LABELS,
  COMMISSION_PAYER_DESCRIPTIONS,
  COMMISSION_PAYER_LABELS,
  type CommissionPayer,
  CURRENCY_LABELS,
  type DealCategory,
  type DealCurrency,
  formatMoney,
} from '../types/deal';

const COMMISSION_PAYERS: CommissionPayer[] = ['BUYER', 'SELLER', 'SPLIT'];
const CURRENCIES: DealCurrency[] = ['KZT', 'UZS', 'USD', 'RUB'];

export function CreateDealPage() {
  const { createDeal } = useDeals();
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DealCategory>('ACCOUNT');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState<DealCurrency>('KZT');
  const [commissionPayer, setCommissionPayer] = useState<CommissionPayer>('BUYER');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const numericAmount = Number(amount);
  const validAmount = Number.isFinite(numericAmount) && numericAmount > 0 ? numericAmount : 0;
  const fees = calculateDealFees(validAmount, commissionPayer);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (trimmedTitle.length < 3 || trimmedTitle.length > 255) {
      setError('Название сделки должно содержать от 3 до 255 символов.');
      return;
    }
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      setError('Укажите корректную сумму сделки больше 0.');
      return;
    }
    if (!/^\d+(\.\d{1,2})?$/.test(amount.trim())) {
      setError('Сумма может содержать не более 2 знаков после запятой.');
      return;
    }
    if (trimmedDescription.length > 5000) {
      setError('Описание не должно превышать 5000 символов.');
      return;
    }

    setError('');
    const deal = createDeal({
      title: trimmedTitle,
      description: trimmedDescription || null,
      amount: Math.round(numericAmount * 100) / 100,
      currency,
      category,
      commission_payer: commissionPayer,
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
            Заполните параметры сделки. После создания вы получите уникальную ссылку для отправки
            второй стороне в Instagram или Telegram.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="deal-title" className="mb-1.5 block text-sm font-medium text-slate-700">
              Наименование товара или услуги
            </label>
            <input
              id="deal-title"
              type="text"
              minLength={3}
              maxLength={255}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Steam аккаунт CS2 Prime с родной почтой"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500"
              required
            />
          </div>

          <div>
            <label
              htmlFor="deal-category"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Категория
            </label>
            <select
              id="deal-category"
              value={category}
              onChange={(e) => setCategory(e.target.value as DealCategory)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500"
            >
              {(Object.entries(CATEGORY_LABELS) as [DealCategory, string][]).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="deal-amount"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Сумма сделки
              </label>
              <input
                id="deal-amount"
                type="number"
                min="0.01"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="25000"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label
                htmlFor="deal-currency"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Валюта
              </label>
              <select
                id="deal-currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value as DealCurrency)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500"
              >
                {CURRENCIES.map((code) => (
                  <option key={code} value={code}>
                    {CURRENCY_LABELS[code]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 block text-sm font-medium text-slate-700">
              Кто платит комиссию сервиса (5%)
            </legend>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {COMMISSION_PAYERS.map((payer) => {
                const isSelected = commissionPayer === payer;
                return (
                  <label
                    key={payer}
                    className={`cursor-pointer rounded-xl border p-3 transition-all ${
                      isSelected
                        ? 'border-emerald-500 bg-emerald-50/70 ring-1 ring-emerald-500'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="commission_payer"
                      value={payer}
                      checked={isSelected}
                      onChange={() => setCommissionPayer(payer)}
                      className="sr-only"
                    />
                    <span className="block text-sm font-semibold text-slate-900">
                      {COMMISSION_PAYER_LABELS[payer]}
                    </span>
                    <span className="mt-1 block text-xs leading-snug text-slate-500">
                      {COMMISSION_PAYER_DESCRIPTIONS[payer]}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label
              htmlFor="deal-description"
              className="mb-1.5 block text-sm font-medium text-slate-700"
            >
              Условия и описание передачи
            </label>
            <textarea
              id="deal-description"
              rows={4}
              maxLength={5000}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Опишите, что именно передаётся, формат файлов/доступов и критерии проверки..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-emerald-500"
            />
          </div>

          <div className="space-y-2 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Сумма сделки</span>
              <span className="font-medium text-slate-900">
                {formatMoney(validAmount, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Комиссия эскроу (5% • {COMMISSION_PAYER_LABELS[commissionPayer]})</span>
              <span className="font-medium text-slate-900">
                {formatMoney(fees.totalFee, currency)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-emerald-200/70 pt-2 font-semibold text-slate-900">
              <span>Итого к оплате покупателем</span>
              <span>{formatMoney(fees.buyerTotal, currency)}</span>
            </div>
            <div className="flex items-center justify-between font-semibold text-emerald-800">
              <span>Выплата продавцу после проверки</span>
              <span>{formatMoney(fees.sellerPayout, currency)}</span>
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
