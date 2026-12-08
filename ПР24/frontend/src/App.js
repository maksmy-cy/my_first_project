// frontend/src/App.js — интеграция React + Express с оптимистичными обновлениями
import React, { useCallback, useEffect, useState } from 'react';
import { itemsApi } from './services/api';
import ItemForm from './components/ItemForm';
import ItemList from './components/ItemList';
import './App.css';

export default function App() {
  const [state, setState] = useState({
    items: [],
    loading: false,
    error: null,
    currentItem: null
  });
  const [successMessage, setSuccessMessage] = useState('');
  const [autoRefresh, setAutoRefresh] = useState(false);

  const showSuccess = (msg) => {
    setSuccessMessage(msg);
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const fetchItems = useCallback(async (silent = false) => {
    if (!silent) {
      setState((prev) => ({ ...prev, loading: true, error: null }));
    }
    try {
      const items = await itemsApi.getAll();
      setState((prev) => ({ ...prev, items, loading: false, error: null }));
    } catch (err) {
      setState((prev) => ({ ...prev, loading: false, error: err.message }));
    }
  }, []);

  // Загрузка при монтировании
  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Авто-обновление данных каждые 15 секунд при включении
  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(() => fetchItems(true), 15000);
    return () => clearInterval(timer);
  }, [autoRefresh, fetchItems]);

  // Создание или обновление
  const handleSave = async (payload) => {
    const editing = state.currentItem;
    setState((prev) => ({ ...prev, error: null }));

    if (editing) {
      // Оптимистичное обновление
      const prevItems = state.items;
      setState((prev) => ({
        ...prev,
        items: prev.items.map((it) => (it.id === editing.id ? { ...it, ...payload } : it)),
        currentItem: null
      }));

      try {
        const updated = await itemsApi.update(editing.id, payload);
        setState((prev) => ({
          ...prev,
          items: prev.items.map((it) => (it.id === editing.id ? updated : it))
        }));
        showSuccess('Задача успешно обновлена');
      } catch (err) {
        setState((prev) => ({ ...prev, items: prevItems, error: err.message }));
      }
    } else {
      try {
        const created = await itemsApi.create(payload);
        setState((prev) => ({ ...prev, items: [...prev.items, created] }));
        showSuccess('Задача успешно создана');
      } catch (err) {
        setState((prev) => ({ ...prev, error: err.message }));
      }
    }
  };

  // Оптимистичное переключение статуса completed
  const handleToggle = async (item) => {
    const prevItems = state.items;
    const nextCompleted = !item.completed;

    setState((prev) => ({
      ...prev,
      items: prev.items.map((it) =>
        it.id === item.id ? { ...it, completed: nextCompleted } : it
      )
    }));

    try {
      await itemsApi.toggleCompleted(item.id, nextCompleted);
    } catch (err) {
      setState((prev) => ({ ...prev, items: prevItems, error: err.message }));
    }
  };

  // Оптимистичное удаление
  const handleDelete = async (id) => {
    const prevItems = state.items;
    setState((prev) => ({
      ...prev,
      items: prev.items.filter((it) => it.id !== id),
      currentItem: prev.currentItem?.id === id ? null : prev.currentItem
    }));

    try {
      await itemsApi.remove(id);
      showSuccess('Задача удалена');
    } catch (err) {
      setState((prev) => ({ ...prev, items: prevItems, error: err.message }));
    }
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Менеджер задач (React + Express)</h1>
        <div className="toolbar">
          <button className="btn btn-secondary" onClick={() => fetchItems()} disabled={state.loading}>
            Обновить список
          </button>
          <label className="checkbox-label">
            <input
              type="checkbox"
              checked={autoRefresh}
              onChange={(e) => setAutoRefresh(e.target.checked)}
            />
            Авто-обновление (15с)
          </label>
        </div>
      </header>

      {state.error && <div className="alert alert-error">Ошибка: {state.error}</div>}
      {successMessage && <div className="alert alert-success">{successMessage}</div>}

      <ItemForm
        currentItem={state.currentItem}
        onSubmit={handleSave}
        onCancel={() => setState((prev) => ({ ...prev, currentItem: null }))}
        disabled={state.loading}
      />

      {state.loading ? (
        <div className="loading-indicator">Загрузка данных с сервера...</div>
      ) : (
        <ItemList
          items={state.items}
          onToggle={handleToggle}
          onEdit={(item) => setState((prev) => ({ ...prev, currentItem: item }))}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}
