import { useContext } from 'react';
import { motion } from 'framer-motion';
import { LogOut, User as UserIcon, ShieldCheck } from 'lucide-react';
import { FinanceContext } from '../context/FinanceContext';

export default function Usuario() {
  const { activeUser, logout } = useContext(FinanceContext);

  const handleLogout = () => {
    // Confirmação opcional
    if (window.confirm("Deseja realmente sair?")) {
      logout();
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="p-6 pb-24 min-h-screen bg-brand-light"
    >
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-brand-dark">Meu Perfil</h1>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-lg mb-6 flex flex-col items-center text-center">
        <div className="w-24 h-24 bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue border-4 border-white shadow-xl mb-4 relative">
          <span className="text-4xl font-bold">{activeUser?.nome?.charAt(0)}</span>
          <div className="absolute bottom-0 right-0 bg-brand-green text-white p-1 rounded-full border-2 border-white">
            <ShieldCheck size={16} />
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-brand-dark">{activeUser?.nome}</h2>
        <p className="text-slate-400 text-sm mt-1">Conta Ativa</p>
      </div>

      <div className="bg-white rounded-3xl p-2 shadow-sm mb-6">
        <div className="p-4 flex items-center gap-4 border-b border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl text-slate-500">
            <UserIcon size={20} />
          </div>
          <div>
            <p className="text-sm text-slate-400 font-medium">Nome de Usuário</p>
            <p className="font-bold text-brand-dark">{activeUser?.nome}</p>
          </div>
        </div>
      </div>

      <button 
        onClick={handleLogout}
        className="w-full bg-white text-brand-red font-bold py-4 rounded-2xl shadow-sm border border-red-50 flex justify-center items-center gap-2 hover:bg-red-50 transition-colors"
      >
        <LogOut size={20} />
        Sair da Conta
      </button>
    </motion.div>
  );
}