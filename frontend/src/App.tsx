import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { DealsProvider } from './context/DealsContext';
import { ArbiterDisputesPage } from './pages/ArbiterDisputesPage';
import { CreateDealPage } from './pages/CreateDealPage';
import { DealPage } from './pages/DealPage';
import { HomePage } from './pages/HomePage';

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
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </DealsProvider>
  );
}

export default App;
