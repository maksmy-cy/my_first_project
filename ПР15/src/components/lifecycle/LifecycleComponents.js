// src/components/lifecycle/LifecycleComponents.js
// ПР15. Автор: Мякишев Максим Николаевич
import React, { Component } from 'react';
import './LifecycleComponents.css';

// ЗАДАНИЕ 5: Методы жизненного цикла

// 5.1. Timer - секундомер (start/stop/reset)
export class Timer extends Component {
  state = { seconds: 0, running: false };
  intervalId = null;

  componentDidMount() {
    if (this.props.autoStart) this.start();
  }

  componentWillUnmount() {
    this.clear(); // обязательно чистим интервал, иначе утечка памяти
  }

  clear() {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  start = () => {
    if (this.intervalId !== null) return; // защита от двойного старта
    this.intervalId = setInterval(() => this.setState(s => ({ seconds: s.seconds + 1 })), 1000);
    this.setState({ running: true });
  };

  stop = () => {
    this.clear();
    this.setState({ running: false });
  };

  reset = () => {
    this.clear();
    this.setState({ seconds: 0, running: false });
  };

  format(total) {
    const pad = n => String(n).padStart(2, '0');
    return `${pad(Math.floor(total / 3600))}:${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  }

  render() {
    const { seconds, running } = this.state;
    return (
      <div className="timer">
        <span className="timer-display">{this.format(seconds)}</span>
        <button onClick={this.start} disabled={running}>Старт</button>
        <button onClick={this.stop} disabled={!running}>Стоп</button>
        <button onClick={this.reset}>Сброс</button>
      </div>
    );
  }
}

// 5.2. WindowSizeTracker - размер окна браузера
export class WindowSizeTracker extends Component {
  state = { width: window.innerWidth, height: window.innerHeight };

  handleResize = () => this.setState({ width: window.innerWidth, height: window.innerHeight });

  componentDidMount() {
    window.addEventListener('resize', this.handleResize);
  }

  componentWillUnmount() {
    window.removeEventListener('resize', this.handleResize);
  }

  render() {
    return (
      <div className="window-size">
        Размер окна: <strong>{this.state.width} x {this.state.height}</strong> px
      </div>
    );
  }
}

// 5.3. DataFetcher - загрузка данных при монтировании и смене props.url
export class DataFetcher extends Component {
  state = { data: null, loading: false, error: null };
  controller = null;

  componentDidMount() {
    this.fetchData();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.url !== this.props.url) {
      this.fetchData();
    }
  }

  componentWillUnmount() {
    if (this.controller) this.controller.abort(); // не обновляем state размонтированного компонента
  }

  async fetchData() {
    if (this.controller) this.controller.abort();
    this.controller = new AbortController();
    this.setState({ loading: true, error: null });
    try {
      const response = await fetch(this.props.url, { signal: this.controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      this.setState({ data, loading: false });
    } catch (error) {
      if (error.name === 'AbortError') return;
      this.setState({ error: error.message, loading: false });
    }
  }

  render() {
    const { data, loading, error } = this.state;
    return (
      <div className="fetcher">
        <strong>Источник: {this.props.url}</strong>
        {loading && <p className="fetcher-loading">Загрузка...</p>}
        {error && <p className="fetcher-error">Ошибка: {error}</p>}
        {!loading && !error && Array.isArray(data) && (
          <ul className="fetcher-list">
            {data.slice(0, 10).map(item => (
              <li key={item.id}>{item.name || item.title}</li>
            ))}
          </ul>
        )}
      </div>
    );
  }
}

// Основной компонент раздела
class LifecycleComponents extends Component {
  state = { resource: 'users', showTimer: true };

  render() {
    const { resource, showTimer } = this.state;
    return (
      <section className="task-section">
        <h2>Жизненный цикл компонентов</h2>

        <div className="component-demo">
          <h3>Задание 5: Методы жизненного цикла</h3>

          <div id="lifecycle-output" className="output">
            <div>
              <button className="lc-btn" onClick={() => this.setState(s => ({ showTimer: !s.showTimer }))}>
                {showTimer ? 'Размонтировать таймер' : 'Смонтировать таймер'}
              </button>
              {showTimer && <Timer />}
            </div>
            <WindowSizeTracker />
            <div>
              <button className="lc-btn" onClick={() => this.setState(s => ({ resource: s.resource === 'users' ? 'posts' : 'users' }))}>
                Сменить URL (componentDidUpdate)
              </button>
              <DataFetcher url={`https://jsonplaceholder.typicode.com/${resource}`} />
            </div>
          </div>
        </div>
      </section>
    );
  }
}

export default LifecycleComponents;
