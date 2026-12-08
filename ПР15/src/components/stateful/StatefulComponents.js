// src/components/stateful/StatefulComponents.js
// ПР15. Автор: Мякишев Максим Николаевич
import React, { Component } from 'react';
import './StatefulComponents.css';

// ЗАДАНИЕ 3: Классовые компоненты с состоянием

// 3.1. Counter - счётчик с кнопками увеличения/уменьшения
export class Counter extends Component {
  constructor(props) {
    super(props);
    this.state = { count: props.initialValue ?? 0 };
  }

  increment = () => this.setState(prev => ({ count: prev.count + (this.props.step ?? 1) }));
  decrement = () => this.setState(prev => ({ count: prev.count - (this.props.step ?? 1) }));
  reset = () => this.setState({ count: this.props.initialValue ?? 0 });

  render() {
    return (
      <div className="counter">
        <button onClick={this.decrement} aria-label="Уменьшить">-</button>
        <span className="counter-value" data-testid="counter-value">{this.state.count}</span>
        <button onClick={this.increment} aria-label="Увеличить">+</button>
        <button onClick={this.reset}>Сброс</button>
      </div>
    );
  }
}

// 3.2. LoginForm - email, password, кнопка отправки, ошибки валидации
export class LoginForm extends Component {
  state = { email: '', password: '', errors: {}, submitted: false };

  validate = ({ email, password }) => {
    const errors = {};
    if (!email.trim()) errors.email = 'Введите email';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Некорректный формат email';
    if (!password) errors.password = 'Введите пароль';
    else if (password.length < 6) errors.password = 'Пароль должен быть не короче 6 символов';
    return errors;
  };

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState({ [name]: value, submitted: false });
  };

  handleSubmit = (e) => {
    e.preventDefault();
    const { email, password } = this.state;
    const errors = this.validate({ email, password });
    this.setState({ errors, submitted: Object.keys(errors).length === 0 });
  };

  render() {
    const { email, password, errors, submitted } = this.state;
    return (
      <form className="login-form" onSubmit={this.handleSubmit} noValidate>
        <input
          type="email" name="email" placeholder="Email" value={email}
          onChange={this.handleChange} className={errors.email ? 'invalid' : ''}
        />
        {errors.email && <span className="field-error">{errors.email}</span>}

        <input
          type="password" name="password" placeholder="Пароль" value={password}
          onChange={this.handleChange} className={errors.password ? 'invalid' : ''}
        />
        {errors.password && <span className="field-error">{errors.password}</span>}

        <button type="submit">Войти</button>
        {submitted && <span className="form-success">Форма отправлена без ошибок</span>}
      </form>
    );
  }
}

// 3.3. ColorPicker - выбор цвета из предустановленных
export class ColorPicker extends Component {
  static defaultProps = { colors: ['#ff0000', '#00ff00', '#0000ff'] };

  constructor(props) {
    super(props);
    this.state = { selected: props.colors[0] || null };
  }

  render() {
    const { colors } = this.props;
    const { selected } = this.state;
    return (
      <div className="color-picker">
        <div className="color-options">
          {colors.map(color => (
            <button
              key={color}
              type="button"
              className={`color-swatch ${selected === color ? 'selected' : ''}`}
              style={{ background: color }}
              onClick={() => this.setState({ selected: color })}
              aria-label={`Цвет ${color}`}
            />
          ))}
        </div>
        <div className="color-preview" style={{ background: selected || '#e2e8f0' }}>
          {selected ? `Выбран цвет: ${selected}` : 'Цвет не выбран'}
        </div>
      </div>
    );
  }
}

// ЗАДАНИЕ 4: Обработка событий и формы

// 4.1. TodoList - добавление, удаление, отметка выполнения
export class TodoList extends Component {
  state = { todos: [], text: '', nextId: 1 };

  handleAdd = (e) => {
    e.preventDefault();
    const text = this.state.text.trim();
    if (!text) return; // пустые задачи не добавляем
    this.setState(prev => ({
      todos: [...prev.todos, { id: prev.nextId, text, done: false }],
      text: '',
      nextId: prev.nextId + 1
    }));
  };

  toggle = (id) => this.setState(prev => ({
    todos: prev.todos.map(t => (t.id === id ? { ...t, done: !t.done } : t))
  }));

  remove = (id) => this.setState(prev => ({ todos: prev.todos.filter(t => t.id !== id) }));

  render() {
    const { todos, text } = this.state;
    const doneCount = todos.filter(t => t.done).length;
    return (
      <div className="todo">
        <form className="todo-form" onSubmit={this.handleAdd}>
          <input
            value={text} placeholder="Новая задача"
            onChange={e => this.setState({ text: e.target.value })}
          />
          <button type="submit">Добавить</button>
        </form>

        {todos.length === 0 ? (
          <p className="empty-state">Задач пока нет</p>
        ) : (
          <ul className="todo-list">
            {todos.map(todo => (
              <li key={todo.id} className={`todo-item ${todo.done ? 'done' : ''}`}>
                <input type="checkbox" checked={todo.done} onChange={() => this.toggle(todo.id)} />
                <span>{todo.text}</span>
                <button className="delete-btn" onClick={() => this.remove(todo.id)} aria-label="Удалить">x</button>
              </li>
            ))}
          </ul>
        )}
        <small>Выполнено: {doneCount} из {todos.length}</small>
      </div>
    );
  }
}

// 4.2. SearchBox - поиск по списку с очисткой
export class SearchBox extends Component {
  static defaultProps = { items: [] };
  state = { query: '' };

  getResults() {
    const q = this.state.query.trim().toLowerCase();
    if (!q) return this.props.items;
    return this.props.items.filter(item => String(item).toLowerCase().includes(q));
  }

  render() {
    const results = this.getResults();
    return (
      <div className="search-box">
        <div className="search-row">
          <input
            value={this.state.query} placeholder="Поиск..."
            onChange={e => this.setState({ query: e.target.value })}
          />
          <button type="button" onClick={() => this.setState({ query: '' })}>Очистить</button>
        </div>
        {results.length ? (
          <ul className="search-results">
            {results.map(item => <li key={item}>{item}</li>)}
          </ul>
        ) : (
          <p className="empty-state">Ничего не найдено</p>
        )}
      </div>
    );
  }
}

// Основной компонент раздела
class StatefulComponents extends Component {
  render() {
    return (
      <section className="task-section">
        <h2>Компоненты с состоянием</h2>

        <div className="component-demo">
          <h3>Задание 3: Классовые компоненты</h3>

          <div id="stateful-output-1" className="output">
            <Counter initialValue={0} />
            <LoginForm />
            <ColorPicker colors={['#ff0000', '#00ff00', '#0000ff']} />
          </div>
        </div>

        <div className="component-demo">
          <h3>Задание 4: Обработка событий</h3>

          <div id="stateful-output-2" className="output">
            <TodoList />
            <SearchBox items={['React', 'JavaScript', 'HTML', 'CSS']} />
          </div>
        </div>
      </section>
    );
  }
}

export default StatefulComponents;
