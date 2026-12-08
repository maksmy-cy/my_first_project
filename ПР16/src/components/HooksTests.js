// Практическая работа №16. Выполнил: Мякишев Максим Николаевич
import React from 'react';

function HooksTests() {
  const runTests = () => {
    const testResults = [];

    // Простые проверки наличия разделов на странице
    const sections = [
      { id: 'basic-hooks', name: 'Базовые хуки созданы' },
      { id: 'advanced-hooks', name: 'Продвинутые хуки созданы' },
      { id: 'custom-hooks', name: 'Кастомные хуки созданы' }
    ];

    sections.forEach(({ id, name }) => {
      try {
        const found = document.querySelectorAll(`[id^="${id}"]`);
        testResults.push({
          name,
          passed: found.length > 0,
          message: `Найдено компонентов: ${found.length}`
        });
      } catch (error) {
        testResults.push({ name, passed: false, message: `Ошибка: ${error.message}` });
      }
    });

    // Проверка отдельных элементов интерфейса
    const headings = Array.from(document.querySelectorAll('h3')).map(h => h.textContent);
    const checks = [
      ['Счетчик (useState)', h => h.startsWith('Счетчик')],
      ['Таймер (useEffect)', h => h.startsWith('Таймер')],
      ['Корзина (useReducer)', h => h === 'Корзина покупок'],
      ['Секундомер (useReducer)', h => h.startsWith('Секундомер')],
      ['Тема (useContext)', h => h.startsWith('Тема')],
      ['Вычисления (useMemo)', h => h === 'Сложные вычисления'],
      ['Фокус (useRef)', h => h === 'Фокус на input'],
      ['useLocalStorage', h => h === 'useLocalStorage'],
      ['useFetch', h => h === 'useFetch'],
      ['useToggle', h => h === 'useToggle'],
      ['useDebounce', h => h === 'useDebounce'],
      ['useWindowSize', h => h === 'useWindowSize']
    ];
    checks.forEach(([name, predicate]) => {
      testResults.push({
        name,
        passed: headings.some(predicate),
        message: headings.some(predicate) ? 'Компонент отображается' : 'Компонент не найден'
      });
    });

    // Вывод результатов
    console.log('=== РЕЗУЛЬТАТЫ ТЕСТИРОВАНИЯ ХУКОВ ===');
    testResults.forEach(test => {
      console.log(`${test.passed ? '✅' : '❌'} ${test.name}: ${test.message}`);
    });

    const passedTests = testResults.filter(test => test.passed).length;
    const totalTests = testResults.length;

    alert(`Тестирование завершено: ${passedTests}/${totalTests} тестов пройдено\n\nПроверьте консоль для подробностей.`);
  };

  return (
    <div style={{ padding: '20px', border: '2px solid orange', margin: '10px' }}>
      <h2>Тестирование хуков</h2>
      <button
        onClick={runTests}
        style={{ padding: '10px 20px', fontSize: '16px' }}
      >
        Запустить тесты
      </button>

      <div style={{ marginTop: '20px', textAlign: 'left' }}>
        <h4>Инструкция по проверке:</h4>
        <ul>
          <li>✅ Счетчик - увеличивается/уменьшается/сбрасывается</li>
          <li>✅ Форма - сохраняет значения в state</li>
          <li>✅ Список задач - добавляет/удаляет/фильтрует задачи</li>
          <li>✅ Таймер - запускается/останавливается</li>
          <li>✅ Размер окна - отображает текущие размеры</li>
          <li>✅ Загрузка данных - показывает данные с API</li>
          <li>✅ Корзина - добавляет/удаляет товары, считает сумму</li>
          <li>✅ Секундомер - работает с useReducer</li>
          <li>✅ Тема - переключается через useContext</li>
          <li>✅ useMemo - оптимизирует вычисления</li>
          <li>✅ useRef - работает с DOM и значениями</li>
          <li>✅ Кастомные хуки - работают корректно</li>
        </ul>
      </div>
    </div>
  );
}

export default HooksTests;
