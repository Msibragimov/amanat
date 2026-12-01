import { ArrowLeft } from 'lucide-react';
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DealsProvider } from './context/DealsContext';
import { ArbiterDisputesPage } from './pages/ArbiterDisputesPage';
import { CreateDealPage } from './pages/CreateDealPage';
import { DealPage } from './pages/DealPage';
import { HomePage } from './pages/HomePage';

function NotFoundPage() {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs">
      <p className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-400">404</p>
      <h1 className="mt-2 text-lg font-bold text-slate-900">Страница не найдена</h1>
      <p className="mt-2 text-sm text-slate-500">
        Проверьте адрес ссылки или вернитесь на главную страницу сервиса.
      </p>
      <Link
        to="/"
        className="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
      >
        <ArrowLeft className="h-4 w-4" />
        На главную
      </Link>
    </div>
  );
}

export function App() {
  return (
    <DealsProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-50 text-slate-900">
          <Navbar />
          <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/create" element={<CreateDealPage />} />
              <Route path="/deal/:id" element={<DealPage />} />
              <Route path="/admin/disputes" element={<ArbiterDisputesPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </DealsProvider>
  );
}

export default App;
