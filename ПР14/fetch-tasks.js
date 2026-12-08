/**
 * ПР14: Работа с Fetch API
 * Автор: Мякишев Максим Николаевич
 */

// === FETCH API - ОСНОВНЫЕ ЗАДАНИЯ ===

const AUTHOR = 'Мякишев Максим Николаевич';

// Базовый URL для JSONPlaceholder API
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';

// ===================== ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ =====================

// Функция для вывода результатов с форматированием
function displayOutput(elementId, data, isError = false) {
    const output = document.getElementById(elementId);
    if (!output) return;

    const timestamp = new Date().toLocaleTimeString();
    let content;

    if (data instanceof Error) {
        content = `Ошибка: ${data.message}\n${data.stack || ''}`;
    } else if (typeof data === 'object' && data !== null) {
        content = JSON.stringify(data, null, 2);
    } else {
        content = String(data);
    }

    output.textContent = `[${timestamp}] ${content}`;
    output.className = `output ${isError ? 'error' : 'success'}`;
}

// Функция для отображения данных в контейнере
function displayData(elementId, data) {
    const container = document.getElementById(elementId);
    if (!container) return;

    if (Array.isArray(data)) {
        container.innerHTML = data.map(item => `
            <div class="user-card">
                <h4>${escapeHtml(item.name || item.title || 'Без названия')}</h4>
                <p>Email: ${escapeHtml(item.email || 'Нет')}</p>
                <p>Телефон: ${escapeHtml(item.phone || 'Нет')}</p>
                <p>${escapeHtml(item.body || item.description || '')}</p>
            </div>
        `).join('');
    } else if (typeof data === 'object' && data !== null) {
        container.innerHTML = `
            <div class="json-view">${escapeHtml(JSON.stringify(data, null, 2))}</div>
        `;
    } else {
        container.innerHTML = `<p>${escapeHtml(String(data))}</p>`;
    }
}

// Экранирование HTML (защита от XSS при выводе данных из API)
function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Функция для добавления спиннера загрузки
function setLoadingState(buttonId, isLoading) {
    const button = document.getElementById(buttonId);
    if (!button) return;

    if (isLoading) {
        button.disabled = true;
        button.innerHTML = '<span class="spinner"></span> Загрузка...';
    } else {
        button.disabled = false;
        // Восстанавливаем оригинальный текст из data-атрибута или из текста кнопки
        const originalText = button.getAttribute('data-original-text') || button.textContent;
        button.textContent = originalText;
    }
}

// Функция для создания URL с параметрами
function buildUrl(baseUrl, params = {}) {
    const url = new URL(baseUrl);
    Object.keys(params).forEach(key => {
        if (params[key] !== undefined && params[key] !== null) {
            url.searchParams.append(key, params[key]);
        }
    });
    return url.toString();
}

// Утилита для измерения времени выполнения
async function measureExecutionTime(asyncFunction) {
    const startTime = Date.now();
    const result = await asyncFunction();
    const endTime = Date.now();
    return {
        result,
        executionTime: endTime - startTime
    };
}

// Пауза (для retry, имитаций и т.п.)
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Универсальная проверка HTTP-статуса: fetch НЕ бросает ошибку на 4xx/5xx
class HttpError extends Error {
    constructor(status, statusText, url) {
        super(`HTTP ${status} ${statusText || ''}`.trim());
        this.name = 'HttpError';
        this.status = status;
        this.statusText = statusText;
        this.url = url;
    }
}

async function fetchJson(url, options = {}) {
    const response = await fetch(url, options);
    if (!response.ok) {
        throw new HttpError(response.status, response.statusText, url);
    }
    return response.json();
}

// ===================== ЗАДАНИЕ 1: Базовые GET запросы =====================

// 1.1. Простой GET запрос
async function fetchGetRequest() {
    setLoadingState('fetch-get', true);
    try {
        const data = await fetchJson(`${API_BASE_URL}/posts/1`);
        displayOutput('get-output', data);
        return data;
    } catch (error) {
        displayOutput('get-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-get', false);
    }
}

// 1.2. Получение и отображение JSON данных
async function fetchJsonData() {
    setLoadingState('fetch-json', true);
    try {
        const users = await fetchJson(`${API_BASE_URL}/users`);
        displayData('get-data', users);
        displayOutput('get-output', `Загружено пользователей: ${users.length}`);
        return users;
    } catch (error) {
        displayOutput('get-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-json', false);
    }
}

// 1.3. Тест обработки ошибок (HTTP-ошибка vs сетевая ошибка)
async function fetchWithError() {
    setLoadingState('fetch-error', true);
    const report = [];
    try {
        // 1) HTTP-ошибка: сервер ответил, но статус 404 -> promise НЕ отклоняется
        const httpResp = await fetch(`${API_BASE_URL}/this-page-does-not-exist`);
        report.push(`HTTP-ошибка: fetch завершился успешно, но response.ok = ${httpResp.ok}, status = ${httpResp.status}`);

        // 2) Сетевая ошибка: домена не существует -> promise отклоняется (TypeError)
        try {
            await fetch('https://nonexistent-domain-12345.invalid/data');
        } catch (networkError) {
            report.push(`Сетевая ошибка: fetch отклонён (${networkError.name}: ${networkError.message})`);
        }
        report.push('Вывод: HTTP-статусы 4xx/5xx нужно проверять вручную через response.ok.');
        displayOutput('get-output', report.join('\n'), true);
    } catch (error) {
        displayOutput('get-output', error, true);
    } finally {
        setLoadingState('fetch-error', false);
    }
    return report;
}

// 1.4. Обработчики для GET
function setupGetRequests() {
    const bind = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    };
    bind('fetch-get', fetchGetRequest);
    bind('fetch-json', fetchJsonData);
    bind('fetch-error', fetchWithError);
}

// ===================== ЗАДАНИЕ 2: POST, PUT, PATCH, DELETE =====================

// 2.1. POST
async function fetchPostRequest() {
    setLoadingState('fetch-post', true);
    try {
        const newPost = {
            title: `Новый пост от ${AUTHOR}`,
            body: 'Пост создан в рамках практической работы по Fetch API',
            userId: 1
        };
        const created = await fetchJson(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(newPost)
        });
        displayOutput('crud-output', { message: 'POST: пост создан', created });
        return created;
    } catch (error) {
        displayOutput('crud-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-post', false);
    }
}

// 2.2. PUT (полная замена ресурса)
async function fetchPutRequest() {
    setLoadingState('fetch-put', true);
    try {
        const fullPost = {
            id: 1,
            title: `Обновлённый пост (автор: ${AUTHOR})`,
            body: 'Все поля поста заменены целиком',
            userId: 1
        };
        const updated = await fetchJson(`${API_BASE_URL}/posts/1`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify(fullPost)
        });
        displayOutput('crud-output', { message: 'PUT: пост полностью обновлён', updated });
        return updated;
    } catch (error) {
        displayOutput('crud-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-put', false);
    }
}

// 2.3. PATCH (частичное обновление) + сравнение с PUT
async function fetchPatchRequest() {
    setLoadingState('fetch-patch', true);
    try {
        const patched = await fetchJson(`${API_BASE_URL}/posts/1`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json; charset=UTF-8' },
            body: JSON.stringify({ title: `Только заголовок изменён (${AUTHOR})` })
        });
        displayOutput('crud-output', {
            message: 'PATCH: изменено только поле title, остальные поля сохранены',
            patched,
            difference: 'PUT заменяет ресурс целиком (нужно слать все поля), PATCH меняет только переданные поля.'
        });
        return patched;
    } catch (error) {
        displayOutput('crud-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-patch', false);
    }
}

// 2.4. DELETE
async function fetchDeleteRequest() {
    setLoadingState('fetch-delete', true);
    try {
        const response = await fetch(`${API_BASE_URL}/posts/1`, { method: 'DELETE' });
        if (response.status !== 200) {
            throw new HttpError(response.status, response.statusText, response.url);
        }
        displayOutput('crud-output', `DELETE: пост #1 успешно удалён (статус ${response.status})`);
        return true;
    } catch (error) {
        displayOutput('crud-output', error, true);
        return false;
    } finally {
        setLoadingState('fetch-delete', false);
    }
}

// 2.5. Обработчики CRUD
function setupCrudRequests() {
    const map = {
        'fetch-post': fetchPostRequest,
        'fetch-put': fetchPutRequest,
        'fetch-patch': fetchPatchRequest,
        'fetch-delete': fetchDeleteRequest
    };
    Object.entries(map).forEach(([id, fn]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    });
}

// ===================== ЗАДАНИЕ 3: Заголовки и параметры =====================

// 3.1. Кастомные заголовки
async function fetchWithHeaders() {
    setLoadingState('fetch-headers', true);
    try {
        const headers = {
            'Accept': 'application/json',
            'X-Custom-Header': 'FetchAPI-PR14',
            'Authorization': 'Bearer demo-token-123'
        };
        const posts = await fetchJson(`${buildUrl(`${API_BASE_URL}/posts`, { _limit: 3 })}`, { headers });
        displayOutput('headers-output', {
            sentHeaders: headers,
            receivedPosts: posts.length,
            firstPost: posts[0]
        });
        return posts;
    } catch (error) {
        displayOutput('headers-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-headers', false);
    }
}

// 3.2. Разные способы авторизации
async function fetchWithAuth() {
    setLoadingState('fetch-auth', true);
    try {
        const basic = 'Basic ' + btoa('student:password123');
        const bearer = 'Bearer eyJhbGciOiJIUzI1NiJ9.demo.token';
        const variants = [
            { name: 'Basic Auth', header: basic },
            { name: 'Bearer token', header: bearer },
            { name: 'Неверные учётные данные', header: 'Bearer invalid' }
        ];
        const results = [];
        for (const v of variants) {
            try {
                const response = await fetch(`${API_BASE_URL}/posts/1`, {
                    headers: { Authorization: v.header }
                });
                // JSONPlaceholder не проверяет авторизацию, поэтому 401 имитируем сами
                if (v.header === 'Bearer invalid' || response.status === 401) {
                    throw new HttpError(401, 'Unauthorized', response.url);
                }
                results.push({ способ: v.name, статус: response.status, заголовок: v.header.slice(0, 22) + '...' });
            } catch (e) {
                results.push({ способ: v.name, ошибка: e.message, обработка: 'Нужно запросить новый токен / повторно войти' });
            }
        }
        displayOutput('headers-output', results);
        return results;
    } catch (error) {
        displayOutput('headers-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-auth', false);
    }
}

// 3.3. Параметры в URL
async function fetchWithParams() {
    setLoadingState('fetch-params', true);
    try {
        const params = { _limit: 5, _sort: 'id', _order: 'desc' };

        // Способ 1: URLSearchParams
        const qs = new URLSearchParams(params).toString();
        const url1 = `${API_BASE_URL}/posts?${qs}`;
        // Способ 2: хелпер buildUrl (URL.searchParams)
        const url2 = buildUrl(`${API_BASE_URL}/posts`, params);
        // Способ 3: шаблонная строка вручную (нужно не забыть encodeURIComponent)
        const url3 = `${API_BASE_URL}/posts?_limit=${params._limit}&_sort=${encodeURIComponent(params._sort)}&_order=${params._order}`;

        const posts = await fetchJson(url2);
        displayOutput('headers-output', {
            urls: { URLSearchParams: url1, 'URL.searchParams': url2, 'шаблонная строка': url3 },
            ids: posts.map(p => p.id)
        });
        return posts;
    } catch (error) {
        displayOutput('headers-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-params', false);
    }
}

// 3.4. Таймаут через AbortController
async function fetchWithTimeout(timeoutMs = 3000, url = `${API_BASE_URL}/posts`) {
    setLoadingState('fetch-timeout', true);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(new DOMException('Timeout', 'TimeoutError')), timeoutMs);
    try {
        const response = await fetch(url, { signal: controller.signal });
        if (!response.ok) throw new HttpError(response.status, response.statusText, url);
        const data = await response.json();
        displayOutput('headers-output', `Ответ получен до таймаута (${timeoutMs} мс), записей: ${data.length}`);
        return data;
    } catch (error) {
        const isTimeout = error.name === 'AbortError' || error.name === 'TimeoutError';
        const text = isTimeout
            ? `Таймаут: запрос отменён через ${timeoutMs} мс (AbortError). Это отмена по таймеру, а не сетевая ошибка (TypeError).`
            : error;
        displayOutput('headers-output', text, true);
        return null;
    } finally {
        clearTimeout(timer);
        setLoadingState('fetch-timeout', false);
    }
}

// 3.5. Обработчики
function setupHeadersAndParams() {
    const map = {
        'fetch-headers': fetchWithHeaders,
        'fetch-auth': fetchWithAuth,
        'fetch-params': fetchWithParams,
        'fetch-timeout': () => fetchWithTimeout()
    };
    Object.entries(map).forEach(([id, fn]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    });
}

// ===================== ЗАДАНИЕ 4: Обработка ответов =====================

// 4.1. Проверка статуса
async function fetchAndCheckStatus() {
    setLoadingState('fetch-status', true);
    const urls = [
        `${API_BASE_URL}/posts/1`,
        `${API_BASE_URL}/posts/999999`,
        'https://httpstat.us/500'
    ];
    const results = [];
    try {
        for (const url of urls) {
            try {
                const response = await fetch(url);
                if (!response.ok) throw new HttpError(response.status, response.statusText, url);
                results.push({ url, status: response.status, ok: true });
            } catch (e) {
                let meaning;
                if (e instanceof HttpError) {
                    if (e.status === 404) meaning = 'Ресурс не найден';
                    else if (e.status >= 500) meaning = 'Ошибка сервера';
                    else meaning = 'Ошибка клиента';
                } else {
                    meaning = 'Сетевая ошибка (ответа нет)';
                }
                results.push({ url, ok: false, status: e.status || null, error: e.message, meaning });
            }
        }
        displayOutput('response-output', results);
        return results;
    } finally {
        setLoadingState('fetch-status', false);
    }
}

// 4.2. Чтение заголовков ответа
async function fetchAndReadHeaders() {
    setLoadingState('fetch-headers-response', true);
    try {
        const response = await fetch(`${API_BASE_URL}/posts/1`);
        if (!response.ok) throw new HttpError(response.status, response.statusText, response.url);

        const all = [];
        response.headers.forEach((value, name) => all.push(`${name}: ${value}`));
        const important = {
            'Content-Type': response.headers.get('Content-Type'),
            'Content-Length': response.headers.get('Content-Length'),
            'Date': response.headers.get('Date')
        };
        const out = document.getElementById('response-output');
        if (out) {
            out.className = 'output success';
            out.innerHTML = '<strong>Заголовки ответа:</strong><ul>' +
                all.map(h => `<li>${escapeHtml(h)}</li>`).join('') + '</ul>';
        }
        displayData('response-data', important);
        return important;
    } catch (error) {
        displayOutput('response-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-headers-response', false);
    }
}

// 4.3. Бинарные данные (Blob)
async function fetchBlobData() {
    setLoadingState('fetch-blob', true);
    try {
        const response = await fetch('https://picsum.photos/200/300');
        if (!response.ok) throw new HttpError(response.status, response.statusText, response.url);
        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        const container = document.getElementById('response-data');
        if (container) {
            container.innerHTML = '';
            const img = document.createElement('img');
            img.src = objectUrl;
            img.alt = 'Случайное изображение';
            img.onload = () => URL.revokeObjectURL(objectUrl); // освобождаем память
            container.appendChild(img);
        }
        displayOutput('response-output', `Blob получен: тип ${blob.type}, размер ${blob.size} байт`);
        return blob;
    } catch (error) {
        displayOutput('response-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-blob', false);
    }
}

// 4.4. FormData
async function fetchWithFormData() {
    setLoadingState('fetch-formdata', true);
    try {
        const formData = new FormData();
        formData.append('title', 'Пост через FormData');
        formData.append('body', `Отправлено студентом: ${AUTHOR}`);
        formData.append('userId', '1');

        // Content-Type НЕ указываем: браузер сам поставит multipart/form-data с boundary
        const formResp = await fetchJson(`${API_BASE_URL}/posts`, { method: 'POST', body: formData });

        const jsonResp = await fetchJson(`${API_BASE_URL}/posts`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'Пост через JSON', body: AUTHOR, userId: 1 })
        });

        displayOutput('response-output', {
            formData: formResp,
            json: jsonResp,
            difference: 'FormData уходит как multipart/form-data (подходит для файлов), JSON - как application/json (структурированные данные).'
        });
        return { formResp, jsonResp };
    } catch (error) {
        displayOutput('response-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-formdata', false);
    }
}

// 4.5. Обработчики
function setupResponseHandling() {
    const map = {
        'fetch-status': fetchAndCheckStatus,
        'fetch-headers-response': fetchAndReadHeaders,
        'fetch-blob': fetchBlobData,
        'fetch-formdata': fetchWithFormData
    };
    Object.entries(map).forEach(([id, fn]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    });
}

// ===================== ЗАДАНИЕ 5: Обработка ошибок =====================

// 5.1. Сетевые ошибки
async function fetchNetworkError() {
    setLoadingState('fetch-network-error', true);
    try {
        await fetch('https://this-domain-does-not-exist-12345.invalid/api');
        displayOutput('error-output', 'Неожиданно: запрос выполнен');
    } catch (error) {
        const message = error instanceof TypeError
            ? 'Сетевая ошибка: не удалось связаться с сервером (нет интернета, неверный домен или блокировка CORS).'
            : `Неизвестная ошибка: ${error.message}`;
        displayOutput('error-output', `${message}\nТехническое сообщение: ${error.name}: ${error.message}`, true);
        return error;
    } finally {
        setLoadingState('fetch-network-error', false);
    }
}

// 5.2. HTTP ошибки
async function fetchHttpError() {
    setLoadingState('fetch-http-error', true);
    try {
        const response = await fetch(`${API_BASE_URL}/posts/999999`);
        if (!response.ok) {
            throw new HttpError(response.status, response.statusText, response.url);
        }
        displayOutput('error-output', 'Ошибки нет');
    } catch (error) {
        const hint = error.status === 404 ? 'Ресурс не найден'
            : error.status >= 500 ? 'Ошибка сервера'
            : 'Прочая ошибка';
        displayOutput('error-output', `HTTP ошибка!\nСтатус: ${error.status}\nСообщение: ${error.message}\nПояснение: ${hint}`, true);
        return error;
    } finally {
        setLoadingState('fetch-http-error', false);
    }
}

// 5.3. Отмена запроса по кнопке
let currentAbortController = null;

async function fetchWithAbort() {
    const btn = document.getElementById('fetch-abort');

    // Повторное нажатие во время запроса = отмена
    if (currentAbortController) {
        currentAbortController.abort();
        return;
    }

    currentAbortController = new AbortController();
    if (btn) btn.textContent = 'Отменить запрос';
    displayOutput('error-output', 'Запрос запущен... нажмите кнопку ещё раз для отмены');

    try {
        // Медленный endpoint: задержка 5 секунд, чтобы успеть отменить
        const response = await fetch('https://httpbin.org/delay/5', { signal: currentAbortController.signal });
        if (!response.ok) throw new HttpError(response.status, response.statusText, response.url);
        displayOutput('error-output', 'Запрос завершён без отмены');
    } catch (error) {
        if (error.name === 'AbortError') {
            displayOutput('error-output', 'Запрос отменён пользователем (AbortError)', true);
        } else {
            displayOutput('error-output', error, true);
        }
        return error;
    } finally {
        currentAbortController = null;
        if (btn) btn.textContent = btn.getAttribute('data-original-text') || 'Отмена запроса';
    }
}

// 5.4. Повторные попытки с экспоненциальной задержкой
async function fetchWithRetry(url, options = {}, retries = 3) {
    const baseDelay = options.retryDelay ?? 500;
    const { retryDelay, ...fetchOptions } = options;
    let lastError;

    for (let attempt = 0; attempt <= retries; attempt++) {
        try {
            const response = await fetch(url, fetchOptions);
            if (response.ok) return response;
            // 4xx (кроме 408/429) повторять бессмысленно
            const retryable = response.status >= 500 || response.status === 408 || response.status === 429;
            lastError = new HttpError(response.status, response.statusText, url);
            if (!retryable) throw lastError;
        } catch (error) {
            lastError = error;
            if (error instanceof HttpError && !(error.status >= 500 || error.status === 408 || error.status === 429)) {
                throw error;
            }
        }
        if (attempt < retries) {
            const delay = baseDelay * 2 ** attempt; // 500, 1000, 2000...
            console.log(`Попытка ${attempt + 1} не удалась, повтор через ${delay} мс`);
            await sleep(delay);
        }
    }
    throw lastError;
}

async function fetchRetryDemo() {
    setLoadingState('fetch-retry', true);
    try {
        const response = await fetchWithRetry('https://httpstat.us/503', { retryDelay: 300 }, 2);
        displayOutput('error-output', `Успех: ${response.status}`);
    } catch (error) {
        displayOutput('error-output', `Все попытки исчерпаны. Последняя ошибка: ${error.message}`, true);
    } finally {
        setLoadingState('fetch-retry', false);
    }
}

// 5.5. Обработчики
function setupErrorHandling() {
    const map = {
        'fetch-network-error': fetchNetworkError,
        'fetch-http-error': fetchHttpError,
        'fetch-abort': fetchWithAbort,
        'fetch-retry': fetchRetryDemo
    };
    Object.entries(map).forEach(([id, fn]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    });
}

// ===================== ЗАДАНИЕ 6: Параллельные запросы =====================

// 6.1. Promise.all
async function fetchWithPromiseAll() {
    setLoadingState('fetch-all', true);
    try {
        const { result, executionTime } = await measureExecutionTime(() => Promise.all([
            fetchJson(`${API_BASE_URL}/users/1`),
            fetchJson(`${API_BASE_URL}/posts/1`),
            fetchJson(`${API_BASE_URL}/comments/1`)
        ]));
        const [user, post, comment] = result;
        displayOutput('parallel-output', { время_мс: executionTime, user: user.name, post: post.title, comment: comment.email });
        return result;
    } catch (error) {
        displayOutput('parallel-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-all', false);
    }
}

// 6.2. Promise.race (первый ответ / таймаут)
async function fetchWithPromiseRace() {
    setLoadingState('fetch-race', true);
    try {
        const delayed = (ms, label) => sleep(ms).then(() => fetchJson(`${API_BASE_URL}/posts/1`)).then(() => label);
        const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error('Таймаут 2 сек')), 2000));

        const winner = await Promise.race([
            delayed(800, 'медленный (800 мс)'),
            delayed(100, 'быстрый (100 мс)'),
            delayed(400, 'средний (400 мс)')
        ]);

        let timeoutDemo;
        try {
            await Promise.race([sleep(3000), timeout]);
        } catch (e) {
            timeoutDemo = `Практическое применение: ${e.message} - race отклонился раньше долгой операции`;
        }
        displayOutput('parallel-output', { победитель: winner, пример_таймаута: timeoutDemo });
        return winner;
    } catch (error) {
        displayOutput('parallel-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-race', false);
    }
}

// 6.3. Последовательные запросы
async function fetchSequentialRequests() {
    setLoadingState('fetch-sequential', true);
    try {
        // Последовательно: следующий запрос зависит от предыдущего
        const seq = await measureExecutionTime(async () => {
            const user = await fetchJson(`${API_BASE_URL}/users/1`);
            const posts = await fetchJson(`${API_BASE_URL}/posts?userId=${user.id}&_limit=3`);
            const comments = await fetchJson(`${API_BASE_URL}/comments?postId=${posts[0].id}&_limit=3`);
            return { user: user.name, posts: posts.length, comments: comments.length };
        });
        // Параллельно: независимые запросы
        const par = await measureExecutionTime(() => Promise.all([
            fetchJson(`${API_BASE_URL}/users/1`),
            fetchJson(`${API_BASE_URL}/posts?userId=1&_limit=3`),
            fetchJson(`${API_BASE_URL}/comments?postId=1&_limit=3`)
        ]));
        displayOutput('parallel-output', {
            последовательно: { время_мс: seq.executionTime, данные: seq.result },
            параллельно: { время_мс: par.executionTime },
            вывод: 'Если запросы независимы - используйте Promise.all, если зависят друг от друга - await по цепочке.'
        });
        return { seq, par };
    } catch (error) {
        displayOutput('parallel-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-sequential', false);
    }
}

// 6.4. Обработчики
function setupParallelRequests() {
    const map = {
        'fetch-all': fetchWithPromiseAll,
        'fetch-race': fetchWithPromiseRace,
        'fetch-sequential': fetchSequentialRequests
    };
    Object.entries(map).forEach(([id, fn]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    });
}

// ===================== ЗАДАНИЕ 7: Реальные сценарии =====================

// 7.1. Пользователь и его посты
async function fetchUserWithPosts(userId = 1) {
    setLoadingState('fetch-user-posts', true);
    try {
        const user = await fetchJson(`${API_BASE_URL}/users/${userId}`);
        const posts = await fetchJson(buildUrl(`${API_BASE_URL}/posts`, { userId: user.id }));
        const combined = { ...user, postsCount: posts.length, posts };

        displayOutput('scenario-output', `Пользователь: ${user.name} (${user.email}), постов: ${posts.length}`);
        displayData('scenario-data', posts.map(p => ({ name: p.title, email: user.email, body: p.body })));
        return combined;
    } catch (error) {
        displayOutput('scenario-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-user-posts', false);
    }
}

// 7.2. Поиск постов по ключевому слову
async function fetchWithSearch(query = 'qui') {
    setLoadingState('fetch-search', true);
    try {
        const results = await fetchJson(buildUrl(`${API_BASE_URL}/posts`, { q: query, _limit: 5 }));
        displayOutput('scenario-output', `Поиск "${query}": найдено ${results.length} (показаны первые 5)`);
        displayData('scenario-data', results);
        return results;
    } catch (error) {
        displayOutput('scenario-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-search', false);
    }
}

// 7.3. Симуляция загрузки файла с прогрессом (XMLHttpRequest)
function simulateFileUpload() {
    setLoadingState('fetch-upload', true);
    return new Promise((resolve) => {
        const blob = new Blob([`Файл студента: ${AUTHOR}\n`.repeat(2000)], { type: 'text/plain' });
        const formData = new FormData();
        formData.append('file', blob, 'report.txt');
        formData.append('author', AUTHOR);

        const out = document.getElementById('scenario-output');
        if (out) {
            out.className = 'output';
            out.innerHTML = 'Загрузка: <span id="upload-percent">0%</span><div class="progress"><div class="progress-bar" id="upload-bar"></div></div>';
        }

        const xhr = new XMLHttpRequest();
        xhr.open('POST', `${API_BASE_URL}/posts`);
        xhr.upload.onprogress = (e) => {
            if (!e.lengthComputable) return;
            const percent = Math.round((e.loaded / e.total) * 100);
            const bar = document.getElementById('upload-bar');
            const label = document.getElementById('upload-percent');
            if (bar) bar.style.width = percent + '%';
            if (label) label.textContent = percent + '%';
        };
        xhr.onload = () => {
            setLoadingState('fetch-upload', false);
            const ok = xhr.status >= 200 && xhr.status < 300;
            displayOutput('scenario-output', ok ? `Файл загружен (${blob.size} байт), статус ${xhr.status}` : `Ошибка загрузки: ${xhr.status}`, !ok);
            resolve(ok);
        };
        xhr.onerror = () => {
            setLoadingState('fetch-upload', false);
            displayOutput('scenario-output', 'Сетевая ошибка при загрузке', true);
            resolve(false);
        };
        xhr.send(formData);
    });
}

// 7.4. Кэш запросов с TTL
function createFetchCache(ttl = 60000) {
    const cache = new Map();

    const cachedFetch = async function (url, options = {}) {
        const method = (options.method || 'GET').toUpperCase();
        const key = `${method}:${url}`;
        const now = Date.now();

        // Кэшируем только GET
        if (method === 'GET') {
            const entry = cache.get(key);
            if (entry && now - entry.time < ttl) {
                return { data: entry.data, fromCache: true };
            }
            if (entry) cache.delete(key); // протух
        }

        const data = await fetchJson(url, options);
        if (method === 'GET') cache.set(key, { data, time: now });
        return { data, fromCache: false };
    };
    cachedFetch.clear = () => cache.clear();
    cachedFetch.size = () => cache.size;
    return cachedFetch;
}

async function fetchCacheDemo() {
    setLoadingState('fetch-cache', true);
    try {
        const cachedFetch = createFetchCache(10000);
        const url = `${API_BASE_URL}/posts/1`;
        const first = await measureExecutionTime(() => cachedFetch(url));
        const second = await measureExecutionTime(() => cachedFetch(url));
        displayOutput('scenario-output', {
            первый_запрос: { время_мс: first.executionTime, изКэша: first.result.fromCache },
            второй_запрос: { время_мс: second.executionTime, изКэша: second.result.fromCache }
        });
        return { first, second };
    } catch (error) {
        displayOutput('scenario-output', error, true);
        return null;
    } finally {
        setLoadingState('fetch-cache', false);
    }
}

// 7.5. Обработчики реальных сценариев
function setupRealScenarios() {
    const map = {
        'fetch-user-posts': () => fetchUserWithPosts(),
        'fetch-search': () => fetchWithSearch(),
        'fetch-upload': simulateFileUpload,
        'fetch-cache': fetchCacheDemo
    };
    Object.entries(map).forEach(([id, fn]) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
    });
}

// ===================== ИНИЦИАЛИЗАЦИЯ ВСЕХ ФУНКЦИЙ =====================
function initializeFetchAPI() {
    setupGetRequests();
    setupCrudRequests();
    setupHeadersAndParams();
    setupResponseHandling();
    setupErrorHandling();
    setupParallelRequests();
    setupRealScenarios();

    // Сохраняем оригинальные тексты кнопок
    document.querySelectorAll('button').forEach(button => {
        button.setAttribute('data-original-text', button.textContent);
    });

    console.log(`Все обработчики Fetch API инициализированы! Автор: ${AUTHOR}`);
}

// Запуск инициализации когда DOM загружен
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', initializeFetchAPI);
}

// Экспорт для тестов в Node.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        API_BASE_URL, AUTHOR, HttpError, escapeHtml, buildUrl, measureExecutionTime,
        fetchJson, fetchWithRetry, createFetchCache, displayOutput, displayData, setLoadingState,
        fetchGetRequest, fetchPostRequest, fetchWithTimeout, sleep
    };
}
