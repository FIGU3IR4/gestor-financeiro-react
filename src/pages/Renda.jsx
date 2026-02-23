import { useState, useContext, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, TrendingUp, Trash2, Wallet } from 'lucide-react';
import Modal from '../components/ui/Modal';
import { api } from '../services/api';
import { FinanceContext } from '../context/FinanceContext';

export default function Renda() {
  const { activeUser, fetchSaldo } = useContext(FinanceContext);
  
  const [rendas, setRendas] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingDados, setLoadingDados] = useState(true);

  const [formData, setFormData] = useState({
    nome: '', 
    valor: '', 
    descricao: '', 
    tipoRenda: 'FIXO' // FIXO ou VARIAVEL
  });

  useEffect(() => {
    fetchRendas();
  }, [activeUser]);

  const fetchRendas = async () => {
    if (!activeUser?.id) return;
    try {
      setLoadingDados(true);
      const { data } = await api.get('/renda');
      // Filtra as rendas do usuário ativo
      const rendasUsuario = data.filter(r => r.usuario?.id === activeUser.id || r.usuario_id === activeUser.id);
      setRendas(rendasUsuario);
    } catch (error) {
      console.error("Erro ao buscar rendas:", error);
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
        valor: parseFloat(formData.valor),
        // Passando o usuário conforme o padrão esperado pelo Spring Boot
        usuario: { id: activeUser.id } 
      };
      
      await api.post('/renda', payload);
      
      setIsModalOpen(false);
      setFormData({ nome: '', valor: '', descricao: '', tipoRenda: 'FIXO' });
      
      // Recarrega a lista e atualiza o saldo global do Dashboard
      fetchRendas();
      fetchSaldo();
    } catch (error) {
      console.error("Erro ao salvar renda:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Deseja realmente excluir esta entrada?")) return;
    
    try {
      await api.delete(`/renda/${id}`);
      // Atualiza a lista localmente para acionar a animação de saída suave
      setRendas(rendas.filter(renda => renda.id !== id));
      fetchSaldo(); // Atualiza o saldo global
    } catch (error) {
      console.error("Erro ao deletar renda:", error);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="p-6 pb-24 min-h-screen bg-brand-light"
    >
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-brand-dark">Rendas</h1>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-brand-green text-white p-3 rounded-full shadow-lg shadow-brand-green/30 hover:scale-105 transition-transform"
        >
          <Plus size={24} />
        </button>
      </div>

      {/* Lista de Rendas */}
      <div className="space-y-4">
        {loadingDados ? (
          <p className="text-slate-500 text-center">Carregando entradas...</p>
        ) : rendas.length === 0 ? (
          <div className="flex flex-col items-center justify-center mt-10 text-slate-400">
            <Wallet size={48} className="mb-4 opacity-50" />
            <p>Nenhuma renda registrada ainda.</p>
          </div>
        ) : (
          <AnimatePresence>
            {rendas.map((renda) => (
              <motion.div 
                key={renda.id} 
                initial={{ opacity: 0, y: 20 }} 
                animate={{ opacity: 1, y: 0 }} 
                exit={{ opacity: 0, x: -50 }} // Animação de exclusão (desliza para a esquerda)
                whileTap={{ scale: 0.98 }} 
                className="bg-white p-4 rounded-2xl shadow-sm border-l-4 border-brand-green flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center text-brand-green">
                    <TrendingUp size={20} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-brand-dark">{renda.nome}</h4>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${renda.tipoRenda === 'FIXO' ? 'bg-blue-50 text-blue-600' : 'bg-orange-50 text-orange-600'}`}>
                        {renda.tipoRenda}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1">
                      {renda.descricao || 'Entrada registrada'}
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  <span className="font-bold text-brand-green">
                    + R$ {Number(renda.valor).toFixed(2).replace('.', ',')}
                  </span>
                  <button 
                    onClick={() => handleDelete(renda.id)}
                    className="text-slate-300 hover:text-brand-red transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Modal de Nova Renda */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Nova Renda">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Título da Renda</label>
            <input 
              required value={formData.nome}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-brand-green"
              placeholder="Ex: Salário, Freelance, Pix"
              onChange={(e) => setFormData({...formData, nome: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Valor (R$)</label>
            <input 
              type="number" step="0.01" required value={formData.valor}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-brand-green"
              placeholder="0.00"
              onChange={(e) => setFormData({...formData, valor: e.target.value})}
            />
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Tipo de Renda</label>
            <select 
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-brand-green"
              value={formData.tipoRenda}
              onChange={(e) => setFormData({...formData, tipoRenda: e.target.value})}
            >
              <option value="FIXO">Fixo (ex: Salário mensal)</option>
              <option value="VARIAVEL">Variável (ex: Freelance, Vendas)</option>
            </select>
          </div>
          <div>
            <label className="text-sm font-medium text-slate-600 block mb-1">Descrição (Opcional)</label>
            <input 
              value={formData.descricao}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-brand-green"
              placeholder="Ex: Pagamento do cliente X"
              onChange={(e) => setFormData({...formData, descricao: e.target.value})}
            />
          </div>
          <button 
            type="submit" disabled={loading}
            className="w-full bg-brand-green text-white font-bold py-4 rounded-xl mt-4 hover:bg-green-600 shadow-lg shadow-brand-green/30 transition-all disabled:opacity-70"
          >
            {loading ? 'Salvando...' : 'Adicionar Renda'}
          </button>
        </form>
      </Modal>
    </motion.div>
  );
}