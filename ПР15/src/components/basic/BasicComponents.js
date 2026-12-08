// src/components/basic/BasicComponents.js
import React, { useState } from 'react';
import './BasicComponents.css';

// ЗАДАНИЕ 1: Функциональный компонент с props

// 1.1. WelcomeMessage - принимает props name и age и отображает приветствие
export function WelcomeMessage({ name = 'Гость', age }) {
  const hasAge = Number.isFinite(age) && age >= 0;
  return (
    <div className="welcome-message">
      Привет, <strong>{name}</strong>!{hasAge && ` Тебе ${age} ${pluralizeYears(age)}.`}
    </div>
  );
}

// Склонение слова «год»: 1 год, 2 года, 5 лет
function pluralizeYears(n) {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return 'год';
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'года';
  return 'лет';
}

// 1.2. UserCard - карточка пользователя. props: user { name, email, avatar, isOnline }
export function UserCard({ user }) {
  if (!user) return <div className="user-card">Пользователь не задан</div>;
  const { name, email, avatar, isOnline } = user;
  return (
    <div className="user-card">
      <img src={avatar} alt={`Аватар: ${name}`} />
      <div>
        <h4>{name}</h4>
        <p>{email}</p>
        <p>
          <span className={`status-dot ${isOnline ? 'online' : 'offline'}`} />
          {isOnline ? 'В сети' : 'Не в сети'}
        </p>
      </div>
    </div>
  );
}

// 1.3. Button - кастомная кнопка. props: variant, size, onClick, children
export function Button({ variant = 'primary', size = 'medium', onClick, children, disabled = false }) {
  return (
    <button
      type="button"
      className={`btn btn-${variant} btn-${size}`}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}

// ЗАДАНИЕ 2: Работа с children и условный рендеринг

// 2.1. Card - принимает title и children
export function Card({ title, children }) {
  return (
    <div className="card">
      {title && <h4 className="card-title">{title}</h4>}
      <div className="card-body">{children}</div>
    </div>
  );
}

// 2.2. Toggle - показывает/скрывает children по клику
export function Toggle({ buttonText = 'Показать/скрыть', children, initiallyOpen = false }) {
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  return (
    <div className="toggle">
      <Button variant="secondary" size="small" onClick={() => setIsOpen(prev => !prev)}>
        {buttonText}
      </Button>
      {isOpen && <div className="toggle-content">{children}</div>}
    </div>
  );
}

// 2.3. ConditionalMessage - сообщение по статусу ('success', 'error', 'warning')
export function ConditionalMessage({ status }) {
  const messages = {
    success: 'Операция выполнена успешно!',
    error: 'Произошла ошибка. Попробуйте ещё раз.',
    warning: 'Внимание: проверьте введённые данные.'
  };
  const text = messages[status];
  if (!text) {
    return <div className="message message-info">Статус неизвестен</div>;
  }
  return <div className={`message message-${status}`} role="status">{text}</div>;
}

// Основной компонент раздела
function BasicComponents() {
  const userData = {
    name: 'Мякишев Максим Николаевич',
    email: 'myakishev@example.com',
    avatar: 'https://i.pravatar.cc/100',
    isOnline: true
  };

  return (
    <section className="task-section">
      <h2>Базовые компоненты</h2>

      <div className="component-demo">
        <h3>Задание 1: Компоненты с props</h3>

        <div id="basic-output-1" className="output">
          <WelcomeMessage name="Максим" age={25} />
          <UserCard user={userData} />
          <Button variant="primary" onClick={() => alert('Клик!')}>Нажми меня</Button>
        </div>
      </div>

      <div className="component-demo">
        <h3>Задание 2: Children и условный рендеринг</h3>

        <div id="basic-output-2" className="output">
          <Card title="Пример карточки">
            <p>Это содержимое карточки</p>
          </Card>

          <Toggle buttonText="Показать/скрыть">
            <p>Секретный контент!</p>
          </Toggle>

          <ConditionalMessage status="success" />
        </div>
      </div>
    </section>
  );
}

export default BasicComponents;
