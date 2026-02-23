import { Home, ArrowDownCircle, ArrowUpCircle, List, User } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export default function BottomNav() {
  const location = useLocation();
  const isActive = (path) => location.pathname === path;

  const navItems = [
    { path: '/', icon: Home, label: 'Início' },
    { path: '/renda', icon: ArrowUpCircle, label: 'Renda' },
    { path: '/despesas', icon: ArrowDownCircle, label: 'Despesas' },
    { path: '/movimentacoes', icon: List, label: 'Extrato' },
    { path: '/usuario', icon: User, label: 'Perfil' },
  ];

  return (
    <div className="fixed bottom-0 w-full max-w-[430px] bg-white border-t border-slate-200 pb-safe pt-2 px-6 pb-4 flex justify-between items-center z-50 rounded-t-2xl shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      {navItems.map((item) => {
        const Icon = item.icon;
        const active = isActive(item.path);
        return (
          <Link key={item.path} to={item.path} className="flex flex-col items-center gap-1">
            <Icon 
              size={24} 
              className={`transition-colors duration-300 ${active ? 'text-brand-blue' : 'text-slate-400'}`} 
            />
            <span className={`text-[10px] font-medium ${active ? 'text-brand-blue' : 'text-slate-400'}`}>
              {item.label}
            </span>
          </Link>
        );
      })}
    </div>
  );
}