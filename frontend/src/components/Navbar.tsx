import { Scale, ShieldCheck, PlusCircle, RotateCcw, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useDeals } from '../context/DealsContext';

export function Navbar() {
  const { deals, resetDemoData } = useDeals();
  const [mobileOpen, setMobileOpen] = useState(false);

  const openDisputesCount = deals.filter((d) => d.status === 'DISPUTED').length;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-emerald-50 text-emerald-700'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-slate-900">
              Amanat
            </span>
            <span className="ml-1.5 hidden rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline">
              SafeTrade P2P
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/" end className={navLinkClass}>
            Сделки
          </NavLink>
          <NavLink to="/create" className={navLinkClass}>
            <PlusCircle className="h-4 w-4" />
            Создать сделку
          </NavLink>
          <NavLink to="/admin/disputes" className={navLinkClass}>
            <Scale className="h-4 w-4" />
            Панель арбитра
            {openDisputesCount > 0 && (
              <span className="ml-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                {openDisputesCount}
              </span>
            )}
          </NavLink>
          <button
            type="button"
            onClick={resetDemoData}
            title="Сбросить демо-данные"
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Сброс демо
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
          aria-label="Открыть меню"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1.5">
            <NavLink to="/" end className={navLinkClass} onClick={() => setMobileOpen(false)}>
              Сделки
            </NavLink>
            <NavLink to="/create" className={navLinkClass} onClick={() => setMobileOpen(false)}>
              <PlusCircle className="h-4 w-4" />
              Создать сделку
            </NavLink>
            <NavLink
              to="/admin/disputes"
              className={navLinkClass}
              onClick={() => setMobileOpen(false)}
            >
              <Scale className="h-4 w-4" />
              Панель арбитра
              {openDisputesCount > 0 && (
                <span className="ml-1 rounded-full bg-rose-100 px-2 py-0.5 text-xs font-semibold text-rose-700">
                  {openDisputesCount}
                </span>
              )}
            </NavLink>
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                setMobileOpen(false);
              }}
              className="mt-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Сбросить демо-данные
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
