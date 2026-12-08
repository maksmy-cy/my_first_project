// frontend/src/components/ItemList.js — список элементов с CRUD-действиями
import React from 'react';

export default function ItemList({ items, onToggle, onEdit, onDelete }) {
  if (!items.length) {
    return <p className="empty-state">Список задач пуст. Добавьте первую задачу выше.</p>;
  }

  return (
    <ul className="item-list">
      {items.map((item) => (
        <li key={item.id} className={`item-card ${item.completed ? 'completed' : ''}`}>
          <div className="item-main">
            <input
              type="checkbox"
              checked={Boolean(item.completed)}
              onChange={() => onToggle(item)}
              aria-label={`Отметить задачу ${item.title}`}
            />
            <div className="item-content">
              <h3>{item.title}</h3>
              {item.description && <p>{item.description}</p>}
              <small>Создано: {new Date(item.createdAt).toLocaleString('ru-RU')}</small>
            </div>
          </div>

          <div className="item-actions">
            <button className="btn btn-secondary" onClick={() => onEdit(item)}>
              Редактировать
            </button>
            <button
              className="btn btn-danger"
              onClick={() => {
                if (window.confirm(`Удалить задачу «${item.title}»?`)) {
                  onDelete(item.id);
                }
              }}
            >
              Удалить
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
