import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:8080/', // Ajuste para a porta do seu Spring Boot
  timeout: 10000,
});

// Interceptor para tratamento de erros
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Erro na API:', error.response?.data || error.message);
    // Aqui você pode disparar um Toast global de erro futuramente
    return Promise.reject(error);
  }
);