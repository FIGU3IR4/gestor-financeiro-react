import { useContext, useEffect, useState } from 'react';
import { FinanceContext } from '../context/FinanceContext';
import { motion } from 'framer-motion';
import { Eye, EyeOff, TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import { api } from '../services/api';

export default function Dashboard() {
  const { activeUser, saldo, loading } = useContext(FinanceContext);
  const [showSaldo, setShowSaldo] = useState(true);
  
  // Estados para dados da API
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [loadingMovimentacoes, setLoadingMovimentacoes] = useState(true);

  const formatCurrency = (value) => 
    new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

  useEffect(() => {
    if (activeUser?.id) {
      fetchMovimentacoes();
    }
  }, [activeUser]);

  const fetchMovimentacoes = async () => {
    try {
      setLoadingMovimentacoes(true);
      const response = await api.get(`/movimentacao/usuario/${activeUser.id}`);
      const data = response.data || [];
      
      // Pega apenas as 5 últimas movimentações (supondo que a API retorna ordenado, senão adicione um .sort())
      setMovimentacoes(data.slice(0, 5));

      // Transforma os dados reais para o gráfico do Recharts (Agrupando por data ou usando as últimas transações)
      const formattedChartData = data.slice(0, 7).reverse().map(mov => ({
        name: new Date(mov.dataMovimentacao || mov.data).toLocaleDateString('pt-BR', { weekday: 'short' }),
        valor: mov.valor
      }));
      setChartData(formattedChartData.length > 0 ? formattedChartData : [{name: '', valor: 0}]);

    } catch (error) {
      console.error("Erro ao buscar movimentações:", error);
    } finally {
      setLoadingMovimentacoes(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
      className="p-6 pb-24 min-h-screen bg-brand-light"
    >
      <header className="flex justify-between items-center mb-8">
        <div>
          <p className="text-sm text-slate-500 font-medium">Olá,</p>
          <h1 className="text-2xl font-bold text-brand-dark">{activeUser?.nome}</h1>
        </div>
        <div className="w-12 h-12 bg-brand-blue/10 rounded-full flex items-center justify-center text-brand-blue font-bold text-lg">
          {activeUser?.nome?.charAt(0)}
        </div>
      </header>

      {/* Saldo Card */}
      <motion.div whileHover={{ scale: 1.02 }} className="bg-brand-dark text-white rounded-3xl p-6 shadow-xl mb-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
        <div className="flex justify-between items-center mb-2 relative z-10">
          <p className="text-slate-300 font-medium text-sm">Saldo disponível</p>
          <button onClick={() => setShowSaldo(!showSaldo)} className="text-slate-300">
            {showSaldo ? <Eye size={20} /> : <EyeOff size={20} />}
          </button>
        </div>
        <h2 className="text-4xl font-bold mb-6 relative z-10">
          {loading ? '...' : (showSaldo ? formatCurrency(saldo) : 'R$ •••••')}
        </h2>
      </motion.div>

      {/* Gráfico Dinâmico */}
      <div className="bg-white rounded-3xl p-6 shadow-lg mb-6">
        <h3 className="font-bold text-brand-dark mb-4">Evolução Recente</h3>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorValor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Tooltip cursor={{ stroke: 'transparent' }} formatter={(value) => formatCurrency(value)} />
              <Area type="monotone" dataKey="valor" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorValor)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Últimas Movimentações */}
      <div>
        <h3 className="font-bold text-brand-dark mb-4">Últimas Movimentações</h3>
        <div className="space-y-3">
          {loadingMovimentacoes ? (
            <p className="text-slate-500 text-sm">Carregando...</p>
          ) : movimentacoes.length === 0 ? (
            <p className="text-slate-500 text-sm">Nenhuma movimentação recente.</p>
          ) : (
            movimentacoes.map((mov, index) => (
              <motion.div key={mov.id || index} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.1 }} className="bg-white p-4 rounded-2xl flex justify-between items-center shadow-sm">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${mov.tipoMovimentacao === 'ENTRADA' ? 'bg-brand-green/10 text-brand-green' : 'bg-brand-red/10 text-brand-red'}`}>
                    {mov.tipoMovimentacao === 'ENTRADA' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                  </div>
                  <div>
                    <p className="font-bold text-brand-dark text-sm">{mov.descricao || 'Movimentação'}</p>
                    <p className="text-xs text-slate-400">{new Date(mov.dataMovimentacao || mov.data).toLocaleDateString('pt-BR')}</p>
                  </div>
                </div>
                <span className={`font-bold text-sm ${mov.tipoMovimentacao === 'ENTRADA' ? 'text-brand-green' : 'text-brand-red'}`}>
                  {mov.tipoMovimentacao === 'ENTRADA' ? '+ ' : '- '}
                  {formatCurrency(mov.valor)}
                </span>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </motion.div>
  );
}