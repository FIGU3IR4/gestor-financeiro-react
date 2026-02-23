import { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Wallet, ArrowRight, UserPlus } from 'lucide-react';
import { FinanceContext } from '../context/FinanceContext';

export default function Auth() {
  const { login, cadastrar } = useContext(FinanceContext);
  const [isLogin, setIsLogin] = useState(true);
  const [nome, setNome] = useState('');
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    if (!nome.trim()) return;

    setLoading(true);
    try {
      if (isLogin) {
        await login(nome);
      } else {
        await cadastrar(nome);
      }
    } catch (error) {
      setErro(isLogin ? 'Usuário não encontrado. Tente cadastrar!' : 'Erro ao criar conta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Efeitos de fundo estilo Nubank/Inter */}
      <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-brand-blue/20 rounded-full blur-3xl"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-brand-green/20 rounded-full blur-3xl"></div>

      <motion.div 
        initial={{ y: 50, opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        transition={{ duration: 0.5 }}
        className="w-full max-w-[430px] z-10"
      >
        <div className="flex flex-col items-center mb-10 text-white">
          <div className="w-20 h-20 bg-white/10 rounded-3xl backdrop-blur-md flex items-center justify-center mb-6 shadow-2xl border border-white/10">
            <Wallet size={40} className="text-brand-blue" />
          </div>
          <h1 className="text-3xl font-bold mb-2">FinanceApp</h1>
          <p className="text-slate-400 text-center text-sm">Controle sua vida financeira de forma simples e inteligente.</p>
        </div>

        <div className="bg-white rounded-[2rem] p-8 shadow-2xl">
          <h2 className="text-2xl font-bold text-brand-dark mb-6">
            {isLogin ? 'Bem-vindo de volta' : 'Criar nova conta'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-slate-500 block mb-2">Seu Nome (Usuário)</label>
              <input 
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 outline-none focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/20 transition-all"
                placeholder="Ex: Victor Figueira"
              />
            </div>

            <AnimatePresence>
              {erro && (
                <motion.p 
                  initial={{ opacity: 0, height: 0 }} 
                  animate={{ opacity: 1, height: 'auto' }} 
                  exit={{ opacity: 0, height: 0 }}
                  className="text-brand-red text-sm font-medium"
                >
                  {erro}
                </motion.p>
              )}
            </AnimatePresence>

            <button 
              type="submit" 
              disabled={loading}
              className="w-full bg-brand-blue text-white font-bold py-4 rounded-2xl flex justify-center items-center gap-2 hover:bg-blue-600 transition-colors shadow-lg shadow-brand-blue/30 disabled:opacity-70"
            >
              {loading ? 'Aguarde...' : (isLogin ? 'Acessar Conta' : 'Cadastrar e Entrar')}
              {!loading && (isLogin ? <ArrowRight size={20} /> : <UserPlus size={20} />)}
            </button>
          </form>

          <div className="mt-8 text-center">
            <button 
              type="button"
              onClick={() => { setIsLogin(!isLogin); setErro(''); setNome(''); }}
              className="text-slate-500 text-sm hover:text-brand-blue font-medium transition-colors"
            >
              {isLogin ? 'Não tem uma conta? Cadastre-se' : 'Já tem uma conta? Faça login'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}