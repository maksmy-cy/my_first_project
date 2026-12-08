// src/components/hooks/HooksComponents.js
import React, { useState, useEffect, useContext, createContext, useCallback } from 'react';
import './HooksComponents.css';

// ЗАДАНИЕ 6: Хуки useState и useEffect

// 6.1. CounterWithHooks - аналог классового Counter
export function CounterWithHooks({ initialValue = 0, step = 1 }) {
  const [count, setCount] = useState(initialValue);
  return (
    <div className="hooks-counter">
      <button onClick={() => setCount(c => c - step)} aria-label="Уменьшить">-</button>
      <span data-testid="hooks-counter-value">{count}</span>
      <button onClick={() => setCount(c => c + step)} aria-label="Увеличить">+</button>
      <button onClick={() => setCount(initialValue)}>Сброс</button>
    </div>
  );
}

// 6.2. UserProfile - форма редактирования профиля
export function UserProfile({ initialProfile }) {
  const [profile, setProfile] = useState(
    initialProfile || { name: 'Мякишев Максим Николаевич', email: 'myakishev@example.com', bio: '' }
  );
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(profile);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDraft(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) return; // имя обязательно
    setProfile(draft);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setDraft(profile);
    setIsEditing(false);
  };

  if (!isEditing) {
    return (
      <div className="profile-preview">
        <h4>{profile.name}</h4>
        <p>{profile.email}</p>
        {profile.bio && <p>{profile.bio}</p>}
        <button className="hooks-btn" onClick={() => setIsEditing(true)}>Редактировать</button>
      </div>
    );
  }

  return (
    <form className="profile-form" onSubmit={handleSave}>
      <input name="name" value={draft.name} onChange={handleChange} placeholder="Имя" />
      <input name="email" type="email" value={draft.email} onChange={handleChange} placeholder="Email" />
      <textarea name="bio" value={draft.bio} onChange={handleChange} placeholder="О себе" rows={3} />
      <div>
        <button type="submit">Сохранить</button>{' '}
        <button type="button" onClick={handleCancel}>Отмена</button>
      </div>
    </form>
  );
}

// 6.3. EffectDemo - разные варианты useEffect
export function EffectDemo() {
  const [count, setCount] = useState(0);
  const [log, setLog] = useState([]);
  const [seconds, setSeconds] = useState(0);
  const [visible, setVisible] = useState(true);

  const addLog = useCallback((msg) => setLog(prev => [...prev.slice(-9), msg]), []);

  // 1) Без массива зависимостей - после каждого рендера (только в заголовок документа)
  useEffect(() => {
    document.title = `Счёт: ${count} | Мякишев М. Н.`;
  });

  // 2) Пустой массив - только при монтировании (и cleanup при размонтировании)
  useEffect(() => {
    addLog('Эффект монтирования');
    return () => { /* cleanup при размонтировании */ };
  }, [addLog]);

  // 3) С зависимостью - при изменении count
  useEffect(() => {
    if (count > 0) addLog(`count изменился: ${count}`);
  }, [count, addLog]);

  // 4) С cleanup - таймер, который нужно очищать
  useEffect(() => {
    if (!visible) return undefined;
    const id = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(id);
  }, [visible]);

  return (
    <div className="effect-demo">
      <div>
        <button onClick={() => setCount(c => c + 1)}>Клик: {count}</button>{' '}
        <button onClick={() => setVisible(v => !v)}>{visible ? 'Остановить таймер' : 'Запустить таймер'}</button>
      </div>
      <div>Таймер (эффект с cleanup): {seconds} c</div>
      <ul className="effect-log">
        {log.map((m, i) => <li key={`${i}-${m}`}>{m}</li>)}
      </ul>
    </div>
  );
}

// ЗАДАНИЕ 7: Кастомные хуки и useContext

// 7.1. useLocalStorage - синхронизация состояния с localStorage
export function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      return stored !== null ? JSON.parse(stored) : initialValue;
    } catch (error) {
      return initialValue; // повреждённый JSON или недоступный localStorage
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.warn(`useLocalStorage: не удалось сохранить "${key}"`, error);
    }
  }, [key, value]);

  return [value, setValue];
}

// 7.2. useFetch - HTTP-запросы
export function useFetch(url) {
  const [state, setState] = useState({ data: null, loading: Boolean(url), error: null });

  useEffect(() => {
    if (!url) {
      setState({ data: null, loading: false, error: null });
      return undefined;
    }
    const controller = new AbortController();
    setState(prev => ({ ...prev, loading: true, error: null }));

    fetch(url, { signal: controller.signal })
      .then(response => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
      })
      .then(data => setState({ data, loading: false, error: null }))
      .catch(error => {
        if (error.name === 'AbortError') return;
        setState({ data: null, loading: false, error: error.message });
      });

    return () => controller.abort(); // отмена при смене url / размонтировании
  }, [url]);

  return state;
}

// 7.3. Контекст темы
export const ThemeContext = createContext({ theme: 'light', toggleTheme: () => {} });

export function ThemeProvider({ children, defaultTheme = 'light' }) {
  const [theme, setTheme] = useLocalStorage('pr15-theme', defaultTheme);
  const toggleTheme = useCallback(() => setTheme(t => (t === 'light' ? 'dark' : 'light')), [setTheme]);
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ThemeToggle - переключение светлой/тёмной темы через useContext
export function ThemeToggle() {
  const { theme, toggleTheme } = useContext(ThemeContext);
  return (
    <div className="theme-toggle">
      <div className={`theme-box ${theme}`}>
        <span>Текущая тема: {theme === 'light' ? 'светлая' : 'тёмная'}</span>
        <button onClick={toggleTheme}>Переключить тему</button>
      </div>
    </div>
  );
}

// Демонстрация кастомных хуков
function CustomHooksDemo() {
  const [name, setName] = useLocalStorage('pr15-name', 'Мякишев Максим Николаевич');
  const { data, loading, error } = useFetch('https://jsonplaceholder.typicode.com/users/1');
  return (
    <div className="custom-hook-box">
      <label>
        useLocalStorage (обновите страницу - значение сохранится):{' '}
        <input value={name} onChange={e => setName(e.target.value)} />
      </label>
      <div>
        useFetch:{' '}
        {loading && 'загрузка...'}
        {error && `ошибка: ${error}`}
        {data && `${data.name} (${data.email})`}
      </div>
    </div>
  );
}

// Основной компонент раздела
function HooksComponents() {
  return (
    <section className="task-section">
      <h2>React Hooks</h2>

      <div className="component-demo">
        <h3>Задание 6: useState и useEffect</h3>

        <div id="hooks-output-1" className="output">
          <CounterWithHooks />
          <UserProfile />
          <EffectDemo />
        </div>
      </div>

      <div className="component-demo">
        <h3>Задание 7: Кастомные хуки и Context</h3>

        <div id="hooks-output-2" className="output">
          <CustomHooksDemo />
          <ThemeProvider>
            <ThemeToggle />
          </ThemeProvider>
        </div>
      </div>
    </section>
  );
}

export default HooksComponents;
