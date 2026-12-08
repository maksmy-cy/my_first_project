// frontend/src/components/ItemForm.js — форма создания/редактирования с валидацией
import React, { useEffect, useState } from 'react';

export default function ItemForm({ currentItem, onSubmit, onCancel, disabled }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completed, setCompleted] = useState(false);
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (currentItem) {
      setTitle(currentItem.title || '');
      setDescription(currentItem.description || '');
      setCompleted(Boolean(currentItem.completed));
    } else {
      setTitle('');
      setDescription('');
      setCompleted(false);
    }
    setValidationError('');
  }, [currentItem]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (trimmedTitle.length < 2) {
      setValidationError('Название задачи должно содержать минимум 2 символа.');
      return;
    }

    setValidationError('');
    onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      completed
    });

    if (!currentItem) {
      setTitle('');
      setDescription('');
      setCompleted(false);
    }
  };

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      <h2>{currentItem ? `Редактирование задачи #${currentItem.id}` : 'Новая задача'}</h2>

      {validationError && <div className="alert alert-error">{validationError}</div>}

      <div className="form-group">
        <label htmlFor="title">Название *</label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Введите название задачи..."
          disabled={disabled}
        />
      </div>

      <div className="form-group">
        <label htmlFor="description">Описание</label>
        <textarea
          id="description"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Подробности задачи..."
          disabled={disabled}
        />
      </div>

      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={completed}
          onChange={(e) => setCompleted(e.target.checked)}
          disabled={disabled}
        />
        Выполнена
      </label>

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={disabled}>
          {currentItem ? 'Сохранить изменения' : 'Добавить задачу'}
        </button>
        {currentItem && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={disabled}>
            Отмена
          </button>
        )}
      </div>
    </form>
  );
}
