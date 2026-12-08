/**
 * ПР14: Тесты для Fetch API
 * Автор: Мякишев Максим Николаевич
 *
 * Запуск в браузере: результаты в консоли (F12).
 * Запуск в Node.js 18+:  node fetch-tests.js
 * Реальная сеть не используется: fetch подменяется моками.
 */
(function () {
    const isNode = typeof module !== 'undefined' && module.exports;
    const T = isNode ? require('./fetch-tasks.js') : window;
    const root = isNode ? globalThis : window;

    // ---------- Мини-фреймворк ----------
    const tests = [];
    const test = (name, fn) => tests.push({ name, fn });
    const assert = (cond, msg) => { if (!cond) throw new Error(msg || 'Assertion failed'); };
    const eq = (a, b, msg) => assert(Object.is(a, b) || JSON.stringify(a) === JSON.stringify(b),
        `${msg || 'Не равно'}: ожидалось ${JSON.stringify(b)}, получено ${JSON.stringify(a)}`);
    const rejects = async (promise, check) => {
        try { await promise; } catch (e) { if (check) check(e); return; }
        throw new Error('Ожидалась ошибка, но промис выполнился');
    };

    // ---------- Моки fetch ----------
    const makeResponse = (status, body = {}, headers = {}) => ({
        ok: status >= 200 && status < 300,
        status,
        statusText: status === 404 ? 'Not Found' : status === 500 ? 'Server Error' : 'OK',
        url: 'mock://url',
        headers: new Map(Object.entries(headers)),
        json: async () => body,
        text: async () => JSON.stringify(body)
    });

    // Подмена fetch на время теста, с записью вызовов
    async function withMockFetch(handler, fn) {
        const original = root.fetch;
        const calls = [];
        root.fetch = async (url, options) => { calls.push({ url, options }); return handler(url, options, calls.length); };
        try { return await fn(calls); } finally { root.fetch = original; }
    }

    // Заглушка DOM для Node.js (в браузере используется настоящий document)
    async function withDom(fn) {
        if (!isNode) return fn();
        const el = { className: '', textContent: '', innerHTML: '', disabled: false, getAttribute: () => null };
        root.document = { getElementById: () => el };
        try { return await fn(); } finally { delete root.document; }
    }

    // ================= buildUrl =================
    test('buildUrl: добавляет параметры', () => {
        eq(T.buildUrl('https://a.com/x', { a: 1, b: 'two' }), 'https://a.com/x?a=1&b=two');
    });
    test('buildUrl: пропускает undefined и null, но не 0 и пустую строку', () => {
        eq(T.buildUrl('https://a.com/x', { a: undefined, b: null, c: 0, d: '' }), 'https://a.com/x?c=0&d=');
    });
    test('buildUrl: без параметров возвращает URL', () => {
        eq(T.buildUrl('https://a.com/x'), 'https://a.com/x');
    });
    test('buildUrl: кодирует спецсимволы и кириллицу', () => {
        const url = T.buildUrl('https://a.com/s', { q: 'a b&c=d', name: 'Мякишев' });
        assert(url.includes('q=a+b%26c%3Dd'), 'пробел и & должны кодироваться');
        assert(!url.includes('Мякишев'), 'кириллица должна кодироваться');
    });
    test('buildUrl: сохраняет существующие параметры', () => {
        eq(T.buildUrl('https://a.com/x?z=1', { a: 2 }), 'https://a.com/x?z=1&a=2');
    });
    test('buildUrl: некорректный URL бросает ошибку', () => {
        let thrown = false;
        try { T.buildUrl('not a url'); } catch (e) { thrown = true; }
        assert(thrown, 'ожидалась ошибка для невалидного URL');
    });

    // ================= escapeHtml =================
    test('escapeHtml: экранирует теги и кавычки', () => {
        eq(T.escapeHtml('<script>"x" & \'y\'</script>'),
            '&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;');
    });
    test('escapeHtml: приводит не-строки к строке', () => {
        eq(T.escapeHtml(123), '123');
        eq(T.escapeHtml(null), 'null');
    });

    // ================= measureExecutionTime =================
    test('measureExecutionTime: возвращает результат и время', async () => {
        const r = await T.measureExecutionTime(async () => { await T.sleep(50); return 42; });
        eq(r.result, 42);
        assert(r.executionTime >= 40, `время должно быть >= 40 мс, получено ${r.executionTime}`);
    });
    test('measureExecutionTime: пробрасывает ошибку', async () => {
        await rejects(T.measureExecutionTime(async () => { throw new Error('boom'); }), e => eq(e.message, 'boom'));
    });

    // ================= fetchJson / HttpError =================
    test('fetchJson: возвращает JSON при 200', async () => {
        await withMockFetch(() => makeResponse(200, { id: 1 }), async () => {
            eq(await T.fetchJson('mock://x'), { id: 1 });
        });
    });
    test('fetchJson: на 404 бросает HttpError со статусом', async () => {
        await withMockFetch(() => makeResponse(404), async () => {
            await rejects(T.fetchJson('mock://x'), e => {
                assert(e instanceof T.HttpError, 'должен быть HttpError');
                eq(e.status, 404);
            });
        });
    });
    test('fetchJson: на 500 бросает HttpError', async () => {
        await withMockFetch(() => makeResponse(500), async () => {
            await rejects(T.fetchJson('mock://x'), e => eq(e.status, 500));
        });
    });
    test('fetchJson: сетевая ошибка остаётся TypeError (не HttpError)', async () => {
        await withMockFetch(() => { throw new TypeError('Failed to fetch'); }, async () => {
            await rejects(T.fetchJson('mock://x'), e => {
                assert(e instanceof TypeError && !(e instanceof T.HttpError));
            });
        });
    });
    test('fetchJson: невалидный JSON в ответе бросает ошибку', async () => {
        const bad = { ...makeResponse(200), json: async () => { throw new SyntaxError('Unexpected token'); } };
        await withMockFetch(() => bad, async () => {
            await rejects(T.fetchJson('mock://x'), e => assert(e instanceof SyntaxError));
        });
    });
    test('fetchJson: передаёт options в fetch', async () => {
        await withMockFetch(() => makeResponse(200, {}), async (calls) => {
            await T.fetchJson('mock://x', { method: 'POST', body: '{}' });
            eq(calls[0].options.method, 'POST');
        });
    });

    // ================= fetchWithRetry =================
    test('fetchWithRetry: успех с первой попытки', async () => {
        await withMockFetch(() => makeResponse(200), async (calls) => {
            const r = await T.fetchWithRetry('mock://x', { retryDelay: 1 }, 3);
            eq(r.status, 200);
            eq(calls.length, 1);
        });
    });
    test('fetchWithRetry: повторяет при 500 и в итоге успешен', async () => {
        await withMockFetch((u, o, n) => makeResponse(n < 3 ? 500 : 200), async (calls) => {
            const r = await T.fetchWithRetry('mock://x', { retryDelay: 1 }, 3);
            eq(r.status, 200);
            eq(calls.length, 3);
        });
    });
    test('fetchWithRetry: повторяет при сетевой ошибке', async () => {
        await withMockFetch((u, o, n) => { if (n < 2) throw new TypeError('Failed to fetch'); return makeResponse(200); }, async (calls) => {
            await T.fetchWithRetry('mock://x', { retryDelay: 1 }, 2);
            eq(calls.length, 2);
        });
    });
    test('fetchWithRetry: после всех попыток бросает последнюю ошибку', async () => {
        await withMockFetch(() => makeResponse(500), async (calls) => {
            await rejects(T.fetchWithRetry('mock://x', { retryDelay: 1 }, 2), e => eq(e.status, 500));
            eq(calls.length, 3, '1 основная попытка + 2 повтора');
        });
    });
    test('fetchWithRetry: не повторяет 404 (ошибка клиента)', async () => {
        await withMockFetch(() => makeResponse(404), async (calls) => {
            await rejects(T.fetchWithRetry('mock://x', { retryDelay: 1 }, 3), e => eq(e.status, 404));
            eq(calls.length, 1);
        });
    });
    test('fetchWithRetry: retries = 0 - только одна попытка', async () => {
        await withMockFetch(() => makeResponse(500), async (calls) => {
            await rejects(T.fetchWithRetry('mock://x', { retryDelay: 1 }, 0));
            eq(calls.length, 1);
        });
    });
    test('fetchWithRetry: задержка растёт экспоненциально', async () => {
        const times = [];
        await withMockFetch(() => { times.push(Date.now()); return makeResponse(500); }, async () => {
            await rejects(T.fetchWithRetry('mock://x', { retryDelay: 30 }, 3));
        });
        const gap1 = times[1] - times[0], gap2 = times[2] - times[1], gap3 = times[3] - times[2];
        assert(gap2 > gap1 && gap3 > gap2, `задержки должны расти: ${gap1}, ${gap2}, ${gap3}`);
    });
    test('fetchWithRetry: retryDelay не уходит в fetch options', async () => {
        await withMockFetch(() => makeResponse(200), async (calls) => {
            await T.fetchWithRetry('mock://x', { retryDelay: 1, method: 'GET' }, 1);
            assert(!('retryDelay' in calls[0].options), 'retryDelay лишний в options');
        });
    });

    // ================= createFetchCache =================
    test('createFetchCache: второй запрос берётся из кэша', async () => {
        await withMockFetch(() => makeResponse(200, { v: 1 }), async (calls) => {
            const cf = T.createFetchCache(1000);
            const a = await cf('mock://a');
            const b = await cf('mock://a');
            eq(a.fromCache, false);
            eq(b.fromCache, true);
            eq(calls.length, 1);
        });
    });
    test('createFetchCache: разные URL кэшируются отдельно', async () => {
        await withMockFetch(() => makeResponse(200, {}), async (calls) => {
            const cf = T.createFetchCache(1000);
            await cf('mock://a'); await cf('mock://b');
            eq(calls.length, 2);
            eq(cf.size(), 2);
        });
    });
    test('createFetchCache: после TTL выполняется новый запрос', async () => {
        await withMockFetch(() => makeResponse(200, {}), async (calls) => {
            const cf = T.createFetchCache(30);
            await cf('mock://a');
            await T.sleep(60);
            const r = await cf('mock://a');
            eq(r.fromCache, false);
            eq(calls.length, 2);
        });
    });
    test('createFetchCache: POST не кэшируется', async () => {
        await withMockFetch(() => makeResponse(200, {}), async (calls) => {
            const cf = T.createFetchCache(1000);
            await cf('mock://a', { method: 'POST' });
            await cf('mock://a', { method: 'POST' });
            eq(calls.length, 2);
            eq(cf.size(), 0);
        });
    });
    test('createFetchCache: ошибки не попадают в кэш', async () => {
        await withMockFetch((u, o, n) => makeResponse(n === 1 ? 500 : 200, { ok: true }), async (calls) => {
            const cf = T.createFetchCache(1000);
            await rejects(cf('mock://a'));
            const r = await cf('mock://a');
            eq(r.fromCache, false);
            eq(calls.length, 2);
        });
    });
    test('createFetchCache: clear() очищает кэш', async () => {
        await withMockFetch(() => makeResponse(200, {}), async (calls) => {
            const cf = T.createFetchCache(1000);
            await cf('mock://a'); cf.clear(); await cf('mock://a');
            eq(calls.length, 2);
        });
    });
    test('createFetchCache: независимые экземпляры не делят кэш', async () => {
        await withMockFetch(() => makeResponse(200, {}), async (calls) => {
            await T.createFetchCache(1000)('mock://a');
            await T.createFetchCache(1000)('mock://a');
            eq(calls.length, 2);
        });
    });

    // ================= fetchWithTimeout =================
    test('fetchWithTimeout: прерывает долгий запрос (AbortError) и возвращает null', async () => {
        const slow = (url, options) => new Promise((resolve, reject) => {
            options.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' })));
        });
        await withDom(() => withMockFetch(slow, async () => {
            const start = Date.now();
            const result = await T.fetchWithTimeout(50, 'mock://slow');
            eq(result, null);
            assert(Date.now() - start < 500, 'должен прерваться быстро');
        }));
    });
    test('fetchWithTimeout: быстрый ответ возвращает данные', async () => {
        await withDom(() => withMockFetch(() => makeResponse(200, [1, 2, 3]), async () => {
            eq(await T.fetchWithTimeout(500, 'mock://fast'), [1, 2, 3]);
        }));
    });

    // ================= Функции с DOM (в Node DOM отсутствует) =================
    test('displayOutput / setLoadingState: не падают при отсутствии элемента', () => {
        if (isNode) { root.document = { getElementById: () => null }; }
        T.displayOutput('no-such-id', 'x');
        T.setLoadingState('no-such-id', true);
        if (isNode) delete root.document;
    });
    test('displayOutput: помечает ошибки классом error', () => {
        const el = { className: '', textContent: '' };
        const saved = root.document;
        root.document = { getElementById: () => el };
        try {
            T.displayOutput('x', new Error('bad'), true);
            assert(el.className.includes('error'), 'класс error');
            assert(el.textContent.includes('bad'));
            T.displayOutput('x', { a: 1 });
            assert(el.className.includes('success'), 'класс success');
        } finally { if (saved) root.document = saved; else delete root.document; }
    });
    test('displayData: экранирует HTML из API (XSS)', () => {
        const el = { innerHTML: '' };
        const saved = root.document;
        root.document = { getElementById: () => el };
        try {
            T.displayData('x', [{ name: '<img src=x onerror=alert(1)>' }]);
            assert(!el.innerHTML.includes('<img'), 'теги должны быть экранированы');
        } finally { if (saved) root.document = saved; else delete root.document; }
    });
    test('displayData: пустой массив даёт пустой контейнер', () => {
        const el = { innerHTML: 'old' };
        const saved = root.document;
        root.document = { getElementById: () => el };
        try { T.displayData('x', []); eq(el.innerHTML, ''); }
        finally { if (saved) root.document = saved; else delete root.document; }
    });

    // ---------- Запуск ----------
    async function run() {
        console.log('=== Тесты Fetch API | Автор: Мякишев Максим Николаевич ===');
        let passed = 0, failed = 0;
        for (const t of tests) {
            try { await t.fn(); passed++; console.log(`  ✓ ${t.name}`); }
            catch (e) { failed++; console.error(`  ✗ ${t.name}\n      ${e.message}`); }
        }
        console.log(`Итого: ${passed} пройдено, ${failed} провалено из ${tests.length}`);
        if (isNode && failed) process.exitCode = 1;
    }
    run();
})();
