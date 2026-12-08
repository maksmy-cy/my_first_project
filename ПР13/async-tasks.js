// =====================================================================
// ПР13: JavaScript — асинхронные операции (async-tasks.js)
// =====================================================================

// === ЗАДАНИЕ 1: Основы промисов ===

// 1.1. Базовый промис
function createBasicPromise(shouldResolve = true) {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            if (shouldResolve) {
                resolve('Успех!');
            } else {
                reject(new Error('Ошибка!'));
            }
        }, 1000);
    });
}

// 1.2. Обработка базового промиса
function handleBasicPromise() {
    setLoadingState('basic-promise', true);
    return createBasicPromise(true)
        .then((result) => {
            displayOutput('promise-output', `Базовый промис выполнен: ${result}`);
            return result;
        })
        .catch((err) => {
            displayOutput('promise-output', `Ошибка: ${err.message}`, true);
        })
        .finally(() => {
            setLoadingState('basic-promise', false);
        });
}

// 1.3. Цепочка промисов
function createPromiseChain() {
    setLoadingState('promise-chain', true);
    const steps = [];

    return delayWithPromise(500)
        .then(() => {
            const step1 = 10;
            steps.push(`Шаг 1: исходное значение = ${step1}`);
            return delayWithPromise(500).then(() => step1 * 2);
        })
        .then((step2) => {
            steps.push(`Шаг 2: умножено на 2 = ${step2}`);
            return delayWithPromise(500).then(() => step2 + 5);
        })
        .then((step3) => {
            steps.push(`Шаг 3: прибавлено 5 = ${step3}`);
            displayOutput('promise-output', steps.join('\n'));
            return step3;
        })
        .catch((err) => {
            displayOutput('promise-output', `Ошибка в цепочке: ${err.message}`, true);
        })
        .finally(() => {
            setLoadingState('promise-chain', false);
        });
}

// 1.4. Обработка ошибки промиса
function handlePromiseError() {
    setLoadingState('promise-error', true);
    return createBasicPromise(false)
        .then((result) => {
            displayOutput('promise-output', result);
        })
        .catch((err) => {
            displayOutput('promise-output', `Перехвачена ошибка промиса: ${err.message}`, true);
            return err.message;
        })
        .finally(() => {
            setLoadingState('promise-error', false);
        });
}

// 1.5. Настройка обработчиков промисов
function setupPromiseEvents() {
    const basicBtn = document.getElementById('basic-promise');
    const chainBtn = document.getElementById('promise-chain');
    const errorBtn = document.getElementById('promise-error');

    if (basicBtn) basicBtn.addEventListener('click', handleBasicPromise);
    if (chainBtn) chainBtn.addEventListener('click', createPromiseChain);
    if (errorBtn) errorBtn.addEventListener('click', handlePromiseError);
}

// === ЗАДАНИЕ 2: Async/Await ===

// 2.1. Базовый async/await
async function basicAsyncAwait() {
    setLoadingState('basic-async', true);
    try {
        await delayWithPromise(300);
        const result = await createBasicPromise(true);
        displayOutput('async-output', `Результат async/await: ${result}`);
        return result;
    } catch (err) {
        displayOutput('async-output', `Ошибка: ${err.message}`, true);
    } finally {
        setLoadingState('basic-async', false);
    }
}

// 2.2. Обработка ошибок async/await через try/catch
async function handleAsyncError() {
    setLoadingState('async-error', true);
    try {
        await createBasicPromise(false);
    } catch (err) {
        displayOutput('async-output', `Поймано в try/catch: ${err.message}`, true);
        return err.message;
    } finally {
        setLoadingState('async-error', false);
    }
}

// 2.3. Параллельное выполнение 3 промисов с измерением времени
async function parallelAsyncExecution() {
    setLoadingState('async-parallel', true);
    const start = performance.now();
    try {
        const results = await Promise.all([
            delayWithPromise(400).then(() => 'Задача 1 (400мс)'),
            delayWithPromise(600).then(() => 'Задача 2 (600мс)'),
            delayWithPromise(300).then(() => 'Задача 3 (300мс)')
        ]);
        const elapsed = Math.round(performance.now() - start);
        displayOutput('async-output', {
            message: 'Параллельное выполнение завершено',
            elapsedMs: elapsed,
            results
        });
        return { elapsedMs: elapsed, results };
    } catch (err) {
        displayOutput('async-output', `Ошибка: ${err.message}`, true);
    } finally {
        setLoadingState('async-parallel', false);
    }
}

// 2.4. Настройка обработчиков async/await
function setupAsyncEvents() {
    const basicBtn = document.getElementById('basic-async');
    const errorBtn = document.getElementById('async-error');
    const parallelBtn = document.getElementById('async-parallel');

    if (basicBtn) basicBtn.addEventListener('click', basicAsyncAwait);
    if (errorBtn) errorBtn.addEventListener('click', handleAsyncError);
    if (parallelBtn) parallelBtn.addEventListener('click', parallelAsyncExecution);
}

// === ЗАДАНИЕ 3: Работа с внешними API ===

// 3.1. Загрузка пользователей с JSONPlaceholder
async function fetchUsers() {
    setLoadingState('fetch-users', true);
    const dataContainer = document.getElementById('api-data');
    try {
        const response = await fetch('https://jsonplaceholder.typicode.com/users');
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status} ${response.statusText}`);
        }
        const users = await response.json();
        displayOutput('api-output', `Загружено пользователей: ${users.length}`);

        if (dataContainer) {
            dataContainer.innerHTML = users
                .map(
                    (u) => `
                <div class="user-card">
                    <h4>${u.name} (@${u.username})</h4>
                    <p>Email: ${u.email}</p>
                    <p>Город: ${u.address ? u.address.city : '—'}</p>
                    <p>Компания: ${u.company ? u.company.name : '—'}</p>
                </div>`
                )
                .join('');
        }
        return users;
    } catch (err) {
        displayOutput('api-output', `Ошибка загрузки пользователей: ${err.message}`, true);
        return null;
    } finally {
        setLoadingState('fetch-users', false);
    }
}

// 3.2. Отправка POST запроса
async function createPost() {
    setLoadingState('fetch-post', true);
    try {
        const payload = {
            title: 'Новый пост из ПР13',
            body: 'Демонстрация асинхронного POST-запроса через Fetch API.',
            userId: 1
        };
        const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json; charset=UTF-8'
            },
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }
        const created = await response.json();
        displayOutput('api-output', { message: 'Пост успешно создан', data: created });
        return created;
    } catch (err) {
        displayOutput('api-output', `Ошибка создания поста: ${err.message}`, true);
        return null;
    } finally {
        setLoadingState('fetch-post', false);
    }
}

// 3.3. Тестирование ошибок API (404 / сетевая ошибка)
async function testApiError() {
    setLoadingState('fetch-error', true);
    const report = [];
    try {
        const res404 = await fetch('https://jsonplaceholder.typicode.com/non-existent-endpoint-404');
        if (!res404.ok) {
            report.push(`HTTP ошибка (статус ${res404.status}): ресурс не найден`);
        }
    } catch (err) {
        report.push(`Сетевая ошибка на 404-запросе: ${err.message}`);
    }

    try {
        await fetch('https://non-existent-domain-xyz-99999.invalid/data');
    } catch (err) {
        report.push(`Сетевая ошибка (${err.name}): ${err.message}`);
    }

    displayOutput('api-output', report.join('\n'), true);
    setLoadingState('fetch-error', false);
    return report;
}

// 3.4. Настройка обработчиков API
function setupApiEvents() {
    const usersBtn = document.getElementById('fetch-users');
    const postBtn = document.getElementById('fetch-post');
    const errorBtn = document.getElementById('fetch-error');

    if (usersBtn) usersBtn.addEventListener('click', fetchUsers);
    if (postBtn) postBtn.addEventListener('click', createPost);
    if (errorBtn) errorBtn.addEventListener('click', testApiError);
}

// === ЗАДАНИЕ 4: Асинхронные таймеры ===

let intervalId = null;
let intervalCounter = 0;

// 4.1. Асинхронный интервал
async function startAsyncInterval() {
    if (intervalId !== null) return;
    const output = document.getElementById('interval-output');

    intervalId = setInterval(async () => {
        await delayWithPromise(50);
        intervalCounter += 1;
        if (output) {
            output.textContent = `Интервал: ${intervalCounter} (обновлено в ${new Date().toLocaleTimeString()})`;
        }
    }, 1000);
}

// 4.2. Остановка интервала
function stopAsyncInterval() {
    if (intervalId !== null) {
        clearInterval(intervalId);
        intervalId = null;
    }
    intervalCounter = 0;
    const output = document.getElementById('interval-output');
    if (output) {
        output.textContent = 'Интервал: 0';
    }
}

// 4.3. Задержка с промисом
function delayWithPromise(ms) {
    return new Promise((resolve) => {
        setTimeout(() => resolve(ms), ms);
    });
}

// 4.4. Последовательность задержек
async function testDelay() {
    setLoadingState('delay-promise', true);
    const steps = [300, 400, 500];
    let total = 0;

    for (let i = 0; i < steps.length; i++) {
        await delayWithPromise(steps[i]);
        total += steps[i];
        displayOutput(
            'timer-output',
            `Шаг ${i + 1}/${steps.length} завершён (задержка ${steps[i]}мс, всего ${total}мс)`
        );
    }

    setLoadingState('delay-promise', false);
    return total;
}

// 4.5. Настройка обработчиков таймеров
function setupTimerEvents() {
    const startBtn = document.getElementById('start-interval');
    const stopBtn = document.getElementById('stop-interval');
    const delayBtn = document.getElementById('delay-promise');

    if (startBtn) startBtn.addEventListener('click', startAsyncInterval);
    if (stopBtn) stopBtn.addEventListener('click', stopAsyncInterval);
    if (delayBtn) delayBtn.addEventListener('click', testDelay);
}

// === ЗАДАНИЕ 5: Обработка ошибок ===

// 5.1. Вложенные try/catch с разными типами ошибок
async function asyncTryCatch() {
    const logs = [];
    try {
        try {
            await delayWithPromise(100);
            throw new TypeError('Некорректный формат данных');
        } catch (innerErr) {
            if (innerErr instanceof TypeError) {
                logs.push(`Внутренний catch обработал TypeError: ${innerErr.message}`);
            } else {
                throw innerErr;
            }
        }

        await delayWithPromise(100);
        throw new RangeError('Значение вне допустимого диапазона');
    } catch (outerErr) {
        if (outerErr instanceof RangeError) {
            logs.push(`Внешний catch обработал RangeError: ${outerErr.message}`);
        } else {
            logs.push(`Неизвестная ошибка: ${outerErr.message}`);
        }
    } finally {
        logs.push('Блок finally выполнен (очистка ресурсов).');
    }

    displayOutput('error-output', logs.join('\n'));
    return logs;
}

// 5.2. Множественные ошибки через Promise.allSettled
async function handleMultipleErrors() {
    const operations = [
        delayWithPromise(150).then(() => 'Операция 1: OK'),
        delayWithPromise(200).then(() => Promise.reject(new Error('Операция 2: сбой сети'))),
        delayWithPromise(100).then(() => 'Операция 3: OK'),
        delayWithPromise(250).then(() => Promise.reject(new Error('Операция 4: таймаут')))
    ];

    const settled = await Promise.allSettled(operations);
    const fulfilled = settled.filter((r) => r.status === 'fulfilled');
    const rejected = settled.filter((r) => r.status === 'rejected');

    const summary = {
        total: settled.length,
        succeeded: fulfilled.length,
        failed: rejected.length,
        values: fulfilled.map((r) => r.value),
        errors: rejected.map((r) => r.reason.message)
    };

    displayOutput('error-output', summary, rejected.length > 0 && fulfilled.length === 0);
    return summary;
}

// 5.3. Повторные попытки с экспоненциальной задержкой
async function retryWithBackoff(operation, maxRetries = 3, baseDelay = 200) {
    let lastError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await operation(attempt);
        } catch (err) {
            lastError = err;
            if (attempt < maxRetries) {
                const delay = baseDelay * Math.pow(2, attempt - 1);
                await delayWithPromise(delay);
            }
        }
    }
    throw lastError;
}

async function demoRetryPattern() {
    setLoadingState('retry-pattern', true);
    let attempts = 0;
    try {
        const result = await retryWithBackoff(async (attempt) => {
            attempts = attempt;
            if (attempt < 3) {
                throw new Error(`Попытка #${attempt} не удалась`);
            }
            return `Успех на попытке #${attempt}!`;
        }, 3, 150);

        displayOutput('error-output', `Retry завершён: ${result} (всего попыток: ${attempts})`);
    } catch (err) {
        displayOutput('error-output', `Все попытки исчерпаны: ${err.message}`, true);
    } finally {
        setLoadingState('retry-pattern', false);
    }
}

// 5.4. Настройка обработчиков ошибок
function setupErrorEvents() {
    const tryCatchBtn = document.getElementById('try-catch');
    const multipleBtn = document.getElementById('multiple-errors');
    const retryBtn = document.getElementById('retry-pattern');

    if (tryCatchBtn) tryCatchBtn.addEventListener('click', asyncTryCatch);
    if (multipleBtn) multipleBtn.addEventListener('click', handleMultipleErrors);
    if (retryBtn) retryBtn.addEventListener('click', demoRetryPattern);
}

// === ЗАДАНИЕ 6: Параллельные операции ===

// 6.1. Promise.all
async function demonstratePromiseAll() {
    setLoadingState('promise-all', true);
    const start = performance.now();
    const promises = [
        delayWithPromise(200).then(() => 'Запрос 1 (200мс)'),
        delayWithPromise(500).then(() => 'Запрос 2 (500мс)'),
        delayWithPromise(300).then(() => 'Запрос 3 (300мс)'),
        delayWithPromise(400).then(() => 'Запрос 4 (400мс)'),
        delayWithPromise(150).then(() => 'Запрос 5 (150мс)')
    ];

    const results = await Promise.all(promises);
    const elapsed = Math.round(performance.now() - start);

    displayOutput('parallel-output', {
        method: 'Promise.all',
        elapsedMs: elapsed,
        note: 'Время равно самому долгому промису (~500мс), а не сумме (1550мс)',
        results
    });
    setLoadingState('promise-all', false);
    return results;
}

// 6.2. Promise.race
async function demonstratePromiseRace() {
    setLoadingState('promise-race', true);
    const start = performance.now();
    const winner = await Promise.race([
        delayWithPromise(600).then(() => 'Медленный сервер (600мс)'),
        delayWithPromise(150).then(() => 'Быстрый сервер (150мс)'),
        delayWithPromise(400).then(() => 'Средний сервер (400мс)')
    ]);
    const elapsed = Math.round(performance.now() - start);

    displayOutput('parallel-output', {
        method: 'Promise.race',
        elapsedMs: elapsed,
        winner,
        note: 'В отличие от Promise.all, возвращает результат первого завершившегося промиса'
    });
    setLoadingState('promise-race', false);
    return winner;
}

// 6.3. Promise.allSettled
async function demonstratePromiseAllSettled() {
    setLoadingState('promise-allSettled', true);
    const results = await Promise.allSettled([
        delayWithPromise(200).then(() => 'Успешный промис 1'),
        delayWithPromise(300).then(() => Promise.reject(new Error('Отклонённый промис 2'))),
        delayWithPromise(150).then(() => 'Успешный промис 3')
    ]);

    const summary = results.map((r, i) => ({
        index: i + 1,
        status: r.status,
        result: r.status === 'fulfilled' ? r.value : r.reason.message
    }));

    displayOutput('parallel-output', {
        method: 'Promise.allSettled',
        fulfilled: results.filter((r) => r.status === 'fulfilled').length,
        rejected: results.filter((r) => r.status === 'rejected').length,
        details: summary
    });
    setLoadingState('promise-allSettled', false);
    return results;
}

// 6.4. Настройка обработчиков параллельных операций
function setupParallelEvents() {
    const allBtn = document.getElementById('promise-all');
    const raceBtn = document.getElementById('promise-race');
    const settledBtn = document.getElementById('promise-allSettled');

    if (allBtn) allBtn.addEventListener('click', demonstratePromiseAll);
    if (raceBtn) raceBtn.addEventListener('click', demonstratePromiseRace);
    if (settledBtn) settledBtn.addEventListener('click', demonstratePromiseAllSettled);
}

// === ЗАДАНИЕ 7: Реальные сценарии ===

// 7.1. Последовательные запросы к JSONPlaceholder
async function sequentialApiRequests() {
    setLoadingState('sequential-requests', true);
    try {
        const userRes = await fetch('https://jsonplaceholder.typicode.com/users/1');
        if (!userRes.ok) throw new Error(`Ошибка получения пользователя: ${userRes.status}`);
        const user = await userRes.json();

        const postsRes = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${user.id}`);
        if (!postsRes.ok) throw new Error(`Ошибка получения постов: ${postsRes.status}`);
        const posts = await postsRes.json();

        const firstPost = posts[0];
        const commentsRes = await fetch(`https://jsonplaceholder.typicode.com/comments?postId=${firstPost.id}`);
        if (!commentsRes.ok) throw new Error(`Ошибка получения комментариев: ${commentsRes.status}`);
        const comments = await commentsRes.json();

        const data = {
            user: { id: user.id, name: user.name, email: user.email },
            postsCount: posts.length,
            firstPost: { id: firstPost.id, title: firstPost.title },
            commentsCount: comments.length,
            firstComment: comments[0] ? comments[0].body : null
        };

        displayOutput('scenario-output', data);
        return data;
    } catch (err) {
        displayOutput('scenario-output', `Ошибка цепочки запросов: ${err.message}`, true);
        return null;
    } finally {
        setLoadingState('sequential-requests', false);
    }
}

// 7.2. Симуляция загрузки файла с прогресс-баром
async function simulateFileUpload() {
    setLoadingState('upload-simulation', true);
    updateProgress(0);
    displayOutput('scenario-output', 'Начало загрузки файла...');

    for (let progress = 10; progress <= 100; progress += 10) {
        await delayWithPromise(100);
        updateProgress(progress);
        displayOutput('scenario-output', `Загрузка файла: ${progress}%`);
    }

    displayOutput('scenario-output', 'Файл успешно загружен (100%)!');
    setLoadingState('upload-simulation', false);
    return true;
}

// 7.3. Кэширование запросов
function createRequestCache(fetcher = fetch) {
    const cache = new Map();

    return async function cachedRequest(url) {
        if (cache.has(url)) {
            return { fromCache: true, data: cache.get(url) };
        }

        const response = await fetcher(url);
        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }
        const data = await response.json();
        cache.set(url, data);
        return { fromCache: false, data };
    };
}

const cachedFetch = createRequestCache();

async function demoRequestCache() {
    setLoadingState('cache-requests', true);
    const url = 'https://jsonplaceholder.typicode.com/todos/1';
    try {
        const start1 = performance.now();
        const first = await cachedFetch(url);
        const t1 = Math.round(performance.now() - start1);

        const start2 = performance.now();
        const second = await cachedFetch(url);
        const t2 = Math.round(performance.now() - start2);

        displayOutput('scenario-output', {
            firstCall: { fromCache: first.fromCache, timeMs: t1 },
            secondCall: { fromCache: second.fromCache, timeMs: t2 },
            data: second.data
        });
    } catch (err) {
        displayOutput('scenario-output', `Ошибка кэширующего запроса: ${err.message}`, true);
    } finally {
        setLoadingState('cache-requests', false);
    }
}

// 7.4. Настройка обработчиков реальных сценариев
function setupRealScenarioEvents() {
    const seqBtn = document.getElementById('sequential-requests');
    const uploadBtn = document.getElementById('upload-simulation');
    const cacheBtn = document.getElementById('cache-requests');

    if (seqBtn) seqBtn.addEventListener('click', sequentialApiRequests);
    if (uploadBtn) uploadBtn.addEventListener('click', simulateFileUpload);
    if (cacheBtn) cacheBtn.addEventListener('click', demoRequestCache);
}

// === ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ ===

function displayOutput(elementId, data, isError = false) {
    const output = document.getElementById(elementId);
    if (!output) return;

    const timestamp = new Date().toLocaleTimeString();
    const content = typeof data === 'object' ? JSON.stringify(data, null, 2) : String(data);

    output.textContent = `[${timestamp}] ${content}`;
    output.className = `output ${isError ? 'error' : 'success'}`;
}

function updateProgress(percentage) {
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) {
        progressFill.style.width = `${percentage}%`;
    }
}

function setLoadingState(buttonId, isLoading) {
    const button = document.getElementById(buttonId);
    if (!button) return;

    if (isLoading) {
        if (!button.dataset.originalText) {
            button.dataset.originalText = button.textContent;
        }
        button.disabled = true;
        button.innerHTML = '<span class="spinner"></span> Загрузка...';
    } else {
        button.disabled = false;
        button.textContent = button.dataset.originalText || button.textContent;
    }
}

// === ИНИЦИАЛИЗАЦИЯ ВСЕХ ФУНКЦИЙ ===
function initializeAsyncOperations() {
    setupPromiseEvents();
    setupAsyncEvents();
    setupApiEvents();
    setupTimerEvents();
    setupErrorEvents();
    setupParallelEvents();
    setupRealScenarioEvents();

    console.log('Все асинхронные обработчики инициализированы!');
}

document.addEventListener('DOMContentLoaded', initializeAsyncOperations);
