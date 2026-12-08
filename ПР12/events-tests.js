// =====================================================================
// events-tests.js — автоматические тесты для events-tasks.js (ПР12)
// =====================================================================

(function () {
    'use strict';

    const results = [];

    async function runTest(name, fn) {
        try {
            await fn();
            results.push({ name, passed: true });
            console.log(`%c[PASS] ${name}`, 'color: #27ae60; font-weight: bold;');
        } catch (err) {
            results.push({ name, passed: false, error: err.message });
            console.error(`[FAIL] ${name}:`, err.message);
        }
    }

    function assert(condition, message) {
        if (!condition) {
            throw new Error(message || 'Assertion failed');
        }
    }

    function wait(ms) {
        return new Promise((resolve) => setTimeout(resolve, ms));
    }

    function renderResults() {
        const container = document.querySelector('.container');
        if (!container) return;

        let panel = document.getElementById('test-results');
        if (!panel) {
            panel = document.createElement('section');
            panel.id = 'test-results';
            panel.className = 'task-area';
            container.appendChild(panel);
        }

        const passedCount = results.filter((r) => r.passed).length;
        const totalCount = results.length;

        panel.innerHTML = `
            <h3>Результаты автоматических тестов: ${passedCount} / ${totalCount}</h3>
            ${results
                .map(
                    (r) => `
                <div class="test-result ${r.passed ? 'test-success' : 'test-failure'}">
                    <strong>${r.passed ? '✓ PASS' : '✗ FAIL'}:</strong> ${r.name}
                    ${r.error ? `<div style="margin-top:4px;color:#c0392b;">${r.error}</div>` : ''}
                </div>`
                )
                .join('')}
        `;
    }

    async function runAllTests() {
        console.group('=== Тестирование ПР12: Обработка событий ===');

        // 1. Проверка базового клика
        await runTest('Задача 1.1: handleBasicClick обновляет #basic-output и добавляет класс pulse', () => {
            const btn = document.getElementById('basic-btn');
            const output = document.getElementById('basic-output');
            btn.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 42, clientY: 84 }));
            assert(output.textContent.includes('click'), 'Вывод должен содержать тип события click');
            assert(output.textContent.includes('42') && output.textContent.includes('84'), 'Вывод должен содержать координаты');
            assert(btn.classList.contains('pulse'), 'Кнопка должна получить класс pulse');
        });

        // 2. Проверка событий мыши
        await runTest('Задача 1.2: handleMouseEvents меняет фон при mouseenter/mouseleave и координаты при mousemove', () => {
            const box = document.getElementById('color-box');
            const mouseOutput = document.getElementById('mouse-output');
            box.dispatchEvent(new MouseEvent('mouseenter'));
            assert(box.style.backgroundColor === 'rgb(231, 76, 60)', 'Фон при mouseenter должен стать #e74c3c');
            box.dispatchEvent(new MouseEvent('mousemove', { clientX: 100, clientY: 200 }));
            assert(mouseOutput.textContent.includes('100') && mouseOutput.textContent.includes('200'), 'Координаты мыши должны обновиться');
            box.dispatchEvent(new MouseEvent('mouseleave'));
            assert(box.style.backgroundColor === 'rgb(52, 152, 219)', 'Фон при mouseleave должен вернуться к #3498db');
        });

        // 3. Проверка событий клавиатуры и комбинаций
        await runTest('Задача 2: handleKeyEvents перехватывает Ctrl+S, Alt+C, Shift+A', () => {
            const input = document.getElementById('key-input');
            const output = document.getElementById('key-output');

            const ctrlS = new KeyboardEvent('keydown', { key: 's', code: 'KeyS', ctrlKey: true, cancelable: true });
            input.dispatchEvent(ctrlS);
            assert(ctrlS.defaultPrevented, 'Ctrl+S должен вызывать preventDefault()');
            assert(output.textContent.includes('Ctrl + S'), 'Вывод должен сообщать о Ctrl+S');

            const altC = new KeyboardEvent('keydown', { key: 'c', code: 'KeyC', altKey: true, cancelable: true });
            input.dispatchEvent(altC);
            assert(altC.defaultPrevented, 'Alt+C должен вызывать preventDefault()');

            const shiftA = new KeyboardEvent('keydown', { key: 'A', code: 'KeyA', shiftKey: true, cancelable: true });
            input.dispatchEvent(shiftA);
            assert(shiftA.defaultPrevented, 'Shift+A должен вызывать preventDefault()');
        });

        // 4. Проверка делегирования событий: выбор, добавление, удаление
        await runTest('Задача 3: делегирование событий (выбор, добавление и удаление элемента)', () => {
            const list = document.getElementById('item-list');
            const initialCount = list.querySelectorAll('.item').length;

            const newItem = addNewItem();
            assert(list.querySelectorAll('.item').length === initialCount + 1, 'Новый элемент должен добавиться в список');

            newItem.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            assert(newItem.classList.contains('selected'), 'Клик по новому .item должен добавить класс selected');

            const delBtn = newItem.querySelector('.delete');
            delBtn.dispatchEvent(new MouseEvent('click', { bubbles: true }));
            assert(list.querySelectorAll('.item').length === initialCount, 'Клик по .delete должен удалить родительский элемент');
        });

        // 5. Проверка предотвращения ссылки
        await runTest('Задача 4.1: preventLinkDefault отменяет переход по ссылке', () => {
            const link = document.getElementById('prevent-link');
            const clickEvent = new MouseEvent('click', { bubbles: true, cancelable: true });
            link.dispatchEvent(clickEvent);
            assert(clickEvent.defaultPrevented, 'Переход по ссылке должен быть предотвращён');
            assert(link.classList.contains('shake'), 'К ссылке должен добавляться класс shake');
        });

        // 6. Проверка формы: пустой ввод (краевой случай) и валидный ввод
        await runTest('Задача 4.2: preventFormSubmit валидирует пустое и заполненное поле', () => {
            const form = document.getElementById('prevent-form');
            const input = form.querySelector('input[type="text"]');
            const output = document.getElementById('prevention-output');

            input.value = '   ';
            const emptySubmit = new Event('submit', { bubbles: true, cancelable: true });
            form.dispatchEvent(emptySubmit);
            assert(emptySubmit.defaultPrevented, 'Отправка формы должна быть отменена');
            assert(output.classList.contains('error'), 'При пустом поле должен появиться класс error');

            input.value = 'Тестовый текст';
            const validSubmit = new Event('submit', { bubbles: true, cancelable: true });
            form.dispatchEvent(validSubmit);
            assert(output.classList.contains('success'), 'При непустом поле должен появиться класс success');
            assert(output.textContent.includes('Тестовый текст'), 'Вывод должен содержать текст из формы');
            input.value = '';
        });

        // 7. Проверка кастомного события
        await runTest('Задача 5: triggerCustomEvent отправляет customAction с event.detail', () => {
            const output = document.getElementById('custom-output');
            const ev = triggerCustomEvent();
            assert(ev.type === 'customAction', 'Имя события должно быть customAction');
            assert(output.textContent.includes('Привет от кастомного события!'), 'Вывод должен содержать текст из detail');
        });

        // 8. Проверка таймера (защита от множественного запуска и сброс)
        await runTest('Задача 7.1–7.2: startTimer не допускает дублирования, stopTimer сбрасывает счётчик', () => {
            startTimer();
            const firstId = timerInterval;
            startTimer();
            assert(timerInterval === firstId, 'Повторный вызов startTimer не должен создавать второй интервал');
            stopTimer();
            assert(timerInterval === null && timerValue === 0, 'stopTimer должен остановить и сбросить таймер');
        });

        // 9. Проверка createDebounce (краевой случай: быстрые вызовы)
        await runTest('Задача 7.3: createDebounce вызывает функцию один раз после задержки', async () => {
            let calls = 0;
            let lastArg = null;
            const fn = createDebounce((val) => {
                calls += 1;
                lastArg = val;
            }, 60);

            fn(1);
            fn(2);
            fn(3);
            assert(calls === 0, 'Функция не должна вызываться синхронно');
            await wait(100);
            assert(calls === 1, `Ожидался 1 вызов, получено ${calls}`);
            assert(lastArg === 3, `Ожидался последний аргумент 3, получено ${lastArg}`);
        });

        // 10. Проверка createThrottle (краевой случай: серия вызовов в окне интервала)
        await runTest('Задача 7.4: createThrottle ограничивает частоту вызовов', async () => {
            let calls = 0;
            const fn = createThrottle(() => {
                calls += 1;
            }, 80);

            fn();
            fn();
            fn();
            assert(calls === 1, `Сразу после серии вызовов ожидался 1 вызов, получено ${calls}`);
            await wait(100);
            fn();
            assert(calls === 2, `После интервала ожидалось 2 вызова, получено ${calls}`);
        });

        console.groupEnd();
        renderResults();
    }

    window.addEventListener('load', () => {
        setTimeout(runAllTests, 100);
    });
})();
