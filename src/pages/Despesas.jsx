import { useState, useContext, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, ShoppingCart, Home, Car } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { api } from '../services/api';
import { FinanceContext } from '../context/FinanceContext';

export default function Despesas() {
  const { activeUser, fetchSaldo } = useContext(FinanceContext);
  
  const [despesas, setDespesas] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingDados, setLoadingDados] = useState(true);

  const [formData, setFormData] = useState({
    nome: '', valor: '', descricao: '', tipoDespesa: 'ALIMENTACAO', 
    dataInicio: '', dataFinal: ''
  });

  // Mapeamento visual por tipo de despesa (Enum do Spring)
  const iconesDespesa = {
    ALIMENTACAO: <ShoppingCart size={20} />,
    MORADIA: <Home size={20} />,
    TRANSPORTE: <Car size={20} />
  };

  useEffect(() => {
    fetchDespesas();
  }, []);

  const fetchDespesas = async () => {
    try {
      setLoadingDados(true);
      const { data } = await api.get('/despesas');
      // Filtra as despesas do usuário ativo (caso a rota retorne todas e não possua filtro de usuário na URL)
      const despesasUsuario = data.filter(d => d.usuario?.id === activeUser.id || d.usuario_id === activeUser.id);
      setDespesas(despesasUsuario);
    } catch (error) {
      console.error("Erro ao buscar despesas:", error);
    } finally {
      setLoadingDados(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...formData,
        valorTotalDespesa: parseFloat(formData.valor),
        // Dependendo de como seu Spring Mapeia o Objeto Usuário:
        usuario: { id: activeUser.id } 
      };
      
      await api.post('/despesas', payload);
      
      setIsModalOpen(false);
      setFormData({ nome: '', valor: '', descricao: '', tipoDespesa: 'ALIMENTACAO', dataInicio: '', dataFinal: '' });
      
      // Recarrega a lista de despesas e atualiza o saldo global
      fetchDespesas();
      fetchSaldo();
    } catch (error) {
      console.error("Erro ao salvar despesa", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="p-6 pb-24 min-h-screen bg-brand-light"
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-brand-dark">Despesas</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-red text-white p-3 rounded-full shadow-lg shadow-brand-red/30"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Lista Real de Despesas */}
      <div className="space-y-4">
        {loadingDados ? (
          <p className="text-slate-500 text-center">Carregando despesas...</p>
        ) : despesas.length === 0 ? (
          <p className="text-slate-500 text-center mt-10">Nenhuma despesa registrada.</p>
        ) : (
          despesas.map((despesa) => (
            <motion.div key={despesa.id} whileTap={{ scale: 0.98 }} className="bg-white p-4 rounded-2xl shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center text-brand-red">
                  {iconesDespesa[despesa.tipoDespesa] || <ShoppingCart size={20} />}
                </div>
                <div>
                  <h4 className="font-bold text-brand-dark">{despesa.nome}</h4>
                  <p className="text-xs text-slate-400">
                    {despesa.tipoDespesa} • {despesa.dataInicio ? new Date(despesa.dataInicio).toLocaleDateString('pt-BR') : 'Hoje'}
                  </p>
                </div>
              </div>
              <span className="font-bold text-brand-red">
                - R$ {Number(despesa.valorTotalDespesa || despesa.valor).toFixed(2).replace('.', ',')}
              </span>
            </motion.div>
          ))
        )}
      </div>

      {/* Modal de Nova Despesa */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nova Despesa">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Nome</label>
            <input 
              required value={formData.nome}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-brand-blue"
              placeholder="Ex: Conta de Luz"
              onChange={(e) => setFormData({...formData, nome: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Valor (R$)</label>
            <input 
              type="number" step="0.01" required value={formData.valor}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-brand-blue"
              placeholder="0.00"
              onChange={(e) => setFormData({...formData, valor: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Tipo</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none"
              value={formData.tipoDespesa}
              onChange={(e) => setFormData({...formData, tipoDespesa: e.target.value})}
            >
              <option value="ALIMENTACAO">Alimentação</option>
              <option value="TRANSPORTE">Transporte</option>
              <option value="MORADIA">Moradia</option>
            </select>
          </div>
          <button 
            type="submit" disabled={loading}
            className="w-full bg-brand-dark text-white font-bold py-4 rounded-xl mt-4 hover:bg-slate-800 transition-colors"
          >
            {loading ? 'Salvando...' : 'Salvar Despesa'}
          </button>
        </form>
      </Modal>
    </motion.div>
  );
}