import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const client = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' }
});

export const api = {
  getHealth: () => client.get('/health').then((r) => r.data),
  getItems: () => client.get('/api/items').then((r) => r.data.data),
  createItem: (payload) => client.post('/api/items', payload).then((r) => r.data.data),
  deleteItem: (id) => client.delete(`/api/items/${id}`).then((r) => r.data.data)
};
