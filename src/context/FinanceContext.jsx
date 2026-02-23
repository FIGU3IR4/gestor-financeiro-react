import { createContext, useState, useEffect } from 'react';
import { api } from '../services/api';

export const FinanceContext = createContext({});

export const FinanceProvider = ({ children }) => {
  const [activeUser, setActiveUser] = useState(null);
  const [saldo, setSaldo] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    verificarSessao();
  }, []);

  useEffect(() => {
    if (activeUser?.id) {
      fetchSaldo();
    }
  }, [activeUser]);

  const verificarSessao = async () => {
    try {
      setLoadingUser(true);
      const savedId = localStorage.getItem('@FinanceApp:userId');
      
      if (savedId) {
        const response = await api.get('/usuario');
        const usuarios = response.data || [];
        const usuarioEncontrado = usuarios.find(u => u.id === Number(savedId));
        
        if (usuarioEncontrado) {
          setActiveUser(usuarioEncontrado);
        } else {
          logout(); // Se o ID salvo não existe mais no banco
        }
      }
    } catch (error) {
      console.error("Erro ao verificar sessão:", error);
    } finally {
      setLoadingUser(false);
    }
  };

  const login = async (nome) => {
    // Como não há JWT, simulamos o login buscando pelo nome no banco
    const response = await api.get('/usuario');
    const usuarios = response.data || [];
    const user = usuarios.find(u => u.nome.toLowerCase() === nome.toLowerCase());
    
    if (user) {
      setActiveUser(user);
      localStorage.setItem('@FinanceApp:userId', user.id);
      return true;
    }
    throw new Error('Usuário não encontrado');
  };

  const cadastrar = async (nome) => {
    const response = await api.post('/usuario', { nome });
    const novoUser = response.data;
    setActiveUser(novoUser);
    localStorage.setItem('@FinanceApp:userId', novoUser.id);
  };

  const logout = () => {
    setActiveUser(null);
    setSaldo(0);
    localStorage.removeItem('@FinanceApp:userId');
  };

  const fetchSaldo = async () => {
    if (!activeUser?.id) return;
    try {
      setLoading(true);
      const response = await api.get(`/saldo/${activeUser.id}`);
      setSaldo(response.data.saldo || response.data || 0);
    } catch (error) {
      console.error("Erro ao buscar saldo:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <FinanceContext.Provider value={{ 
      activeUser, loadingUser, login, cadastrar, logout, saldo, fetchSaldo, loading 
    }}>
      {children}
    </FinanceContext.Provider>
  );
};