// frontend/src/services/api.js — HTTP-клиент на Axios с интерцепторами
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Интерцептор запросов (например, добавление JWT при наличии)
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Интерцептор ответов для централизованной обработки ошибок
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const serverMessage =
        error.response.data?.error ||
        error.response.data?.message ||
        `Ошибка сервера (${error.response.status})`;
      return Promise.reject(new Error(serverMessage));
    }
    if (error.request) {
      return Promise.reject(new Error('Сервер недоступен. Проверьте, что бэкенд запущен.'));
    }
    return Promise.reject(new Error(error.message || 'Неизвестная ошибка сети'));
  }
);

export const itemsApi = {
  async getAll() {
    const { data } = await apiClient.get('/items');
    return data.data;
  },

  async create(payload) {
    const { data } = await apiClient.post('/items', payload);
    return data.data;
  },

  async update(id, payload) {
    const { data } = await apiClient.put(`/items/${id}`, payload);
    return data.data;
  },

  async toggleCompleted(id, completed) {
    const { data } = await apiClient.patch(`/items/${id}`, { completed });
    return data.data;
  },

  async remove(id) {
    const { data } = await apiClient.delete(`/items/${id}`);
    return data.data;
  }
};

export default apiClient;
