// =====================================================================
// async-tests.js — автоматические тесты для async-tasks.js (ПР13)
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
        console.group('=== Тестирование ПР13: Асинхронные операции ===');

        // 1. createBasicPromise (resolve)
        await runTest('Задача 1.1: createBasicPromise(true) резолвится с "Успех!"', async () => {
            const val = await createBasicPromise(true);
            assert(val === 'Успех!', `Ожидалось "Успех!", получено "${val}"`);
        });

        // 2. createBasicPromise (reject)
        await runTest('Задача 1.1 (краевой случай): createBasicPromise(false) отклоняется с ошибкой', async () => {
            let caught = false;
            try {
                await createBasicPromise(false);
            } catch (err) {
                caught = err.message === 'Ошибка!';
            }
            assert(caught, 'Промис должен был отклониться с сообщением "Ошибка!"');
        });

        // 3. delayWithPromise
        await runTest('Задача 4.3: delayWithPromise ждёт указанное количество миллисекунд', async () => {
            const start = performance.now();
            const res = await delayWithPromise(80);
            const elapsed = performance.now() - start;
            assert(res === 80, 'delayWithPromise должен вернуть переданное время');
            assert(elapsed >= 65, `Задержка слишком короткая: ${Math.round(elapsed)}мс`);
        });

        // 4. asyncTryCatch
        await runTest('Задача 5.1: asyncTryCatch обрабатывает TypeError, RangeError и finally', async () => {
            const logs = await asyncTryCatch();
            assert(Array.isArray(logs) && logs.length === 3, 'Должно быть 3 записи лога');
            assert(logs[0].includes('TypeError'), 'Первая запись должна содержать TypeError');
            assert(logs[1].includes('RangeError'), 'Вторая запись должна содержать RangeError');
            assert(logs[2].includes('finally'), 'Третья запись должна подтверждать finally');
        });

        // 5. handleMultipleErrors
        await runTest('Задача 5.2: handleMultipleErrors корректно считает успешные и ошибочные промисы', async () => {
            const summary = await handleMultipleErrors();
            assert(summary.total === 4, 'Всего должно быть 4 операции');
            assert(summary.succeeded === 2, 'Успешных операций должно быть 2');
            assert(summary.failed === 2, 'Ошибочных операций должно быть 2');
        });

        // 6. retryWithBackoff — успех на 3-й попытке
        await runTest('Задача 5.3: retryWithBackoff успешно завершает операцию после сбоев', async () => {
            let tries = 0;
            const res = await retryWithBackoff(async () => {
                tries += 1;
                if (tries < 3) throw new Error('Временный сбой');
                return 'OK';
            }, 3, 30);
            assert(res === 'OK' && tries === 3, 'Операция должна была завершиться успехом на 3-й попытке');
        });

        // 7. retryWithBackoff — исчерпание всех попыток (краевой случай)
        await runTest('Задача 5.3 (краевой случай): retryWithBackoff бросает ошибку после maxRetries', async () => {
            let tries = 0;
            let failed = false;
            try {
                await retryWithBackoff(async () => {
                    tries += 1;
                    throw new Error('Постоянная ошибка');
                }, 2, 20);
            } catch (err) {
                failed = err.message === 'Постоянная ошибка';
            }
            assert(failed && tries === 2, 'После 2 неудачных попыток должна быть выброшена ошибка');
        });

        // 8. demonstratePromiseRace
        await runTest('Задача 6.2: demonstratePromiseRace возвращает самый быстрый промис', async () => {
            const winner = await demonstratePromiseRace();
            assert(winner.includes('150мс'), `Ожидался победитель 150мс, получено: ${winner}`);
        });

        // 9. createRequestCache (мок-фетчер, проверка кэша и повторного запроса)
        await runTest('Задача 7.3: createRequestCache кэширует ответ и не делает повторный запрос', async () => {
            let networkCalls = 0;
            const mockFetcher = async (url) => {
                networkCalls += 1;
                return {
                    ok: true,
                    json: async () => ({ url, value: 42 })
                };
            };

            const cached = createRequestCache(mockFetcher);
            const first = await cached('/api/test');
            const second = await cached('/api/test');

            assert(networkCalls === 1, `Сетевой запрос должен выполниться 1 раз, а выполнился ${networkCalls}`);
            assert(first.fromCache === false, 'Первый вызов должен идти в сеть');
            assert(second.fromCache === true, 'Второй вызов должен возвращаться из кэша');
            assert(second.data.value === 42, 'Данные из кэша должны совпадать');
        });

        // 10. createRequestCache (краевой случай: HTTP ошибка не кэшируется)
        await runTest('Задача 7.3 (краевой случай): createRequestCache не кэширует неудачный HTTP-ответ', async () => {
            let calls = 0;
            const failingFetcher = async () => {
                calls += 1;
                return { ok: false, status: 500 };
            };
            const cached = createRequestCache(failingFetcher);
            let threw = false;
            try {
                await cached('/api/fail');
            } catch (err) {
                threw = err.message.includes('500');
            }
            assert(threw && calls === 1, 'Ошибка 500 должна выбрасываться');
        });

        console.groupEnd();
        renderResults();
    }

    window.addEventListener('load', () => {
        setTimeout(runAllTests, 100);
    });
})();
