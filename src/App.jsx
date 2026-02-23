import { useContext } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { FinanceContext, FinanceProvider } from './context/FinanceContext';
import BottomNav from './components/layout/BottomNav';

// Páginas
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import Despesas from './pages/Despesas';
import Usuario from './pages/Usuario'; // Agora será a tela de Perfil
import Renda from './pages/Renda'


const Movimentacoes = () => <div className="p-6">Tela de Movimentações</div>;

function AnimatedRoutes() {
  const location = useLocation();
  
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/despesas" element={<Despesas />} />
        <Route path="/renda" element={<Renda />} />
        <Route path="/movimentacoes" element={<Movimentacoes />} />
        <Route path="/usuario" element={<Usuario />} />
      </Routes>
    </AnimatePresence>
  );
}

// Sub-componente para controlar o acesso
function AppContent() {
  const { activeUser, loadingUser } = useContext(FinanceContext);

  if (loadingUser) {
    return <div className="min-h-screen flex items-center justify-center bg-brand-light">Carregando...</div>;
  }

  // Se não estiver logado, exibe apenas a tela de Login/Cadastro
  if (!activeUser) {
    return <Auth />;
  }

  // Se estiver logado, exibe o app normal com a BottomNav
  return (
    <BrowserRouter>
      <AnimatedRoutes />
      <BottomNav />
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
}