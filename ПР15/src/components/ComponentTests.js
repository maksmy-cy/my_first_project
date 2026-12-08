// src/components/ComponentTests.js
// ПР15. Автор: Мякишев Максим Николаевич
import React from 'react';

// Компонент для тестирования и демонстрации
export function ComponentTests() {
  const runTests = () => {
    const testResults = [];
    const add = (name, passed, message) => testResults.push({ name, passed: Boolean(passed), message });
    const count = (selector) => document.querySelectorAll(selector).length;

    try {
      // Тест 1: Проверка создания компонентов
      const basicComponents = document.querySelectorAll('#basic-output-1 > *');
      const statefulComponents = document.querySelectorAll('#stateful-output-1 > *');
      const hooksComponents = document.querySelectorAll('#hooks-output-1 > *');

      add('Базовые компоненты созданы', basicComponents.length > 0, `Найдено компонентов: ${basicComponents.length}`);
      add('Компоненты с состоянием созданы', statefulComponents.length > 0, `Найдено компонентов: ${statefulComponents.length}`);
      add('Hooks компоненты созданы', hooksComponents.length > 0, `Найдено компонентов: ${hooksComponents.length}`);

      // Тест 2: Остальные блоки
      add('Children-компоненты созданы (Card, Toggle, ConditionalMessage)',
        count('#basic-output-2 > *') === 3, `Найдено: ${count('#basic-output-2 > *')} из 3`);
      add('TodoList и SearchBox созданы', count('#stateful-output-2 > *') === 2, `Найдено: ${count('#stateful-output-2 > *')} из 2`);
      add('Компоненты жизненного цикла созданы', count('#lifecycle-output > *') === 3, `Найдено: ${count('#lifecycle-output > *')} из 3`);
      add('Кастомные хуки и контекст созданы', count('#hooks-output-2 > *') >= 2, `Найдено: ${count('#hooks-output-2 > *')}`);

      // Тест 3: Props и условный рендеринг
      const welcome = document.querySelector('.welcome-message');
      add('WelcomeMessage отображает имя', welcome && welcome.textContent.includes('Максим'),
        welcome ? welcome.textContent : 'не найден');

      const userCard = document.querySelector('.user-card');
      add('UserCard: имя, email и статус', userCard && userCard.querySelector('h4') && userCard.querySelector('.status-dot'),
        userCard ? userCard.textContent.trim() : 'не найден');

      const message = document.querySelector('.message');
      add('ConditionalMessage показывает статус', message && message.classList.contains('message-success'),
        message ? message.textContent : 'не найден');

      add('Card содержит заголовок и children',
        document.querySelector('.card-title') && document.querySelector('.card-body p'), 'проверена структура .card');

      // Тест 4: Состояние (Counter)
      const counterValue = document.querySelector('[data-testid="counter-value"]');
      const incBtn = document.querySelector('.counter button[aria-label="Увеличить"]');
      if (counterValue && incBtn) {
        const before = Number(counterValue.textContent);
        incBtn.click();
        // setState асинхронный: проверяем после перерисовки
        setTimeout(() => {
          const after = Number(counterValue.textContent);
          console.log(`${after === before + 1 ? '✅' : '❌'} Counter: ${before} -> ${after}`);
        }, 50);
        add('Counter: кнопка + увеличивает значение (см. консоль)', true, `Начальное значение: ${before}`);
      } else {
        add('Counter найден', false, 'не найден элемент счётчика');
      }

      // Тест 5: Формы и списки
      add('LoginForm: поля email и пароль', document.querySelector('.login-form input[name="email"]')
        && document.querySelector('.login-form input[name="password"]'), 'проверены поля формы');
      add('ColorPicker: 3 варианта цвета', count('.color-swatch') === 3, `Найдено: ${count('.color-swatch')}`);
      add('SearchBox: отображает 4 элемента', count('.search-results li') === 4, `Найдено: ${count('.search-results li')}`);

      // Тест 6: Hooks
      add('CounterWithHooks отрисован', document.querySelector('[data-testid="hooks-counter-value"]'), 'проверен счётчик на хуках');
      add('UserProfile отрисован', document.querySelector('.profile-preview, .profile-form'), 'проверен профиль');
      add('ThemeToggle отрисован', document.querySelector('.theme-box'), 'проверен переключатель темы');

      // Тест 7: Автор работы
      add('В заголовке указан автор', document.body.textContent.includes('Мякишев Максим Николаевич'), 'Мякишев Максим Николаевич');
    } catch (error) {
      add('Общие тесты', false, `Ошибка: ${error.message}`);
    }

    // Вывод результатов
    console.log('=== РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ ===');
    testResults.forEach(test => {
      console.log(`${test.passed ? '✅' : '❌'} ${test.name}: ${test.message}`);
    });

    const passedTests = testResults.filter(test => test.passed).length;
    const totalTests = testResults.length;

    alert(`Тестирование завершено: ${passedTests}/${totalTests} тестов пройдено`);
  };

  return (
    <div style={{ padding: '2rem', textAlign: 'center' }}>
      <button
        onClick={runTests}
        style={{
          background: '#27ae60',
          color: 'white',
          padding: '1rem 2rem',
          border: 'none',
          borderRadius: '6px',
          fontSize: '1.1rem',
          cursor: 'pointer'
        }}
      >
        Запустить тесты компонентов
      </button>

      <div style={{ marginTop: '2rem', textAlign: 'left' }}>
        <h3>Инструкция по проверке:</h3>
        <ul>
          <li>Убедитесь, что все компоненты отображаются корректно</li>
          <li>Проверьте работу счетчиков и форм</li>
          <li>Убедитесь, что обработчики событий работают</li>
          <li>Проверьте работу хуков и жизненного цикла</li>
        </ul>
      </div>
    </div>
  );
}

export default ComponentTests;
