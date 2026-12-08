import React, { useEffect, useState } from 'react';
import { api } from './services/api';
import './App.css';

export default function App() {
  const [health, setHealth] = useState(null);
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [h, list] = await Promise.all([api.getHealth(), api.getItems()]);
      setHealth(h);
      setItems(list);
    } catch (err) {
      setError('Не удалось подключиться к production API: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (title.trim().length < 2) return;
    try {
      const created = await api.createItem({ title: title.trim() });
      setItems((prev) => [...prev, created]);
      setTitle('');
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.deleteItem(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="deploy-app">
      <h1>Production Full-Stack Приложение (ПР25)</h1>
      {health && (
        <div className="status-badge">
          API: <strong>{health.status}</strong> | Env: <strong>{health.environment}</strong>
        </div>
      )}
      {error && <div className="error-box">{error}</div>}

      <form className="add-form" onSubmit={handleAdd}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Новая запись..."
        />
        <button type="submit">Добавить</button>
      </form>

      {loading ? (
        <p>Загрузка...</p>
      ) : (
        <ul className="items">
          {items.map((item) => (
            <li key={item.id}>
              <span>{item.title}</span>
              <button onClick={() => handleDelete(item.id)}>Удалить</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
