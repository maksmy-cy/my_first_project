// =====================================================================
// ПР12: JavaScript — обработка событий (events-tasks.js)
// =====================================================================

// ЗАДАНИЕ 1: Базовые обработчики событий

// 1.1. Обработка клика по кнопке #basic-btn
function handleBasicClick(event) {
    const output = document.getElementById('basic-output');
    const btn = event.currentTarget || event.target;

    if (output) {
        const targetInfo = event.target
            ? `${event.target.tagName.toLowerCase()}#${event.target.id}`
            : 'unknown';
        output.textContent =
            `Тип: ${event.type} | Координаты: (${event.clientX}, ${event.clientY}) | Target: ${targetInfo}`;
    }

    if (btn && btn.classList) {
        btn.classList.add('pulse');
        setTimeout(() => {
            btn.classList.remove('pulse');
        }, 500);
    }
}

// 1.2. Обработка событий мыши на #color-box
function handleMouseEvents(event) {
    const box = event.currentTarget || document.getElementById('color-box');
    const mouseOutput = document.getElementById('mouse-output');

    if (!box) return;

    if (event.type === 'mouseenter') {
        box.style.backgroundColor = '#e74c3c';
        box.textContent = 'Курсор внутри';
    } else if (event.type === 'mouseleave') {
        box.style.backgroundColor = '#3498db';
        box.textContent = 'Наведи курсор';
    } else if (event.type === 'mousemove') {
        if (mouseOutput) {
            mouseOutput.textContent =
                `Координаты мыши: client(${event.clientX}, ${event.clientY}), offset(${event.offsetX}, ${event.offsetY})`;
        }
    }
}

// 1.3. Настройка обработчиков для задачи 1
function setupBasicEvents() {
    const basicBtn = document.getElementById('basic-btn');
    const colorBox = document.getElementById('color-box');

    if (basicBtn) {
        basicBtn.addEventListener('click', handleBasicClick);
    }

    if (colorBox) {
        colorBox.addEventListener('mouseenter', handleMouseEvents);
        colorBox.addEventListener('mouseleave', handleMouseEvents);
        colorBox.addEventListener('mousemove', handleMouseEvents);
    }
}

// ЗАДАНИЕ 2: События клавиатуры

// 2.1. Обработка событий клавиатуры
function handleKeyEvents(event) {
    const output = document.getElementById('key-output');
    if (!output) return;

    const key = event.key;
    const code = event.code;
    const ctrl = event.ctrlKey;
    const alt = event.altKey;
    const shift = event.shiftKey;

    let comboMessage = '';

    if (ctrl && (key.toLowerCase() === 's' || code === 'KeyS')) {
        event.preventDefault();
        comboMessage = ' | Перехвачена комбинация Ctrl + S (сохранение отменено)';
    } else if (alt && (key.toLowerCase() === 'c' || code === 'KeyC')) {
        event.preventDefault();
        comboMessage = ' | Перехвачена комбинация Alt + C';
    } else if (shift && (key.toLowerCase() === 'a' || code === 'KeyA')) {
        event.preventDefault();
        comboMessage = ' | Перехвачена комбинация Shift + A';
    }

    output.textContent =
        `key: "${key}", code: "${code}", ctrlKey: ${ctrl}, altKey: ${alt}, shiftKey: ${shift}${comboMessage}`;
}

// 2.2. Настройка обработчиков клавиатуры
function setupKeyboardEvents() {
    const keyInput = document.getElementById('key-input');
    const output = document.getElementById('key-output');

    if (!keyInput) return;

    keyInput.addEventListener('keydown', handleKeyEvents);
    keyInput.addEventListener('keyup', (event) => {
        if (output && !event.ctrlKey && !event.altKey && !event.shiftKey) {
            output.dataset.lastReleased = event.key;
        }
    });
}

// ЗАДАНИЕ 3: Делегирование событий

function updateDelegationOutput() {
    const itemList = document.getElementById('item-list');
    const output = document.getElementById('delegation-output');
    if (!itemList || !output) return;

    const selectedItems = Array.from(itemList.querySelectorAll('.item.selected'))
        .map((el) => `#${el.dataset.id}`);

    output.textContent = selectedItems.length > 0
        ? `Выбранные элементы: ${selectedItems.join(', ')}`
        : 'Выбранные элементы: нет';
}

// 3.1. Обработка кликов на #item-list через делегирование
function handleDelegationClick(event) {
    const deleteBtn = event.target.closest('.delete');
    if (deleteBtn) {
        const parentItem = deleteBtn.closest('.item');
        if (parentItem) {
            parentItem.remove();
            updateDelegationOutput();
        }
        return;
    }

    const item = event.target.closest('.item');
    if (item && event.currentTarget.contains(item)) {
        item.classList.toggle('selected');
        updateDelegationOutput();
    }
}

// 3.2. Добавление нового элемента в список
function addNewItem() {
    const itemList = document.getElementById('item-list');
    if (!itemList) return;

    const existingIds = Array.from(itemList.querySelectorAll('.item'))
        .map((el) => parseInt(el.dataset.id, 10) || 0);
    const nextId = existingIds.length > 0 ? Math.max(...existingIds) + 1 : 1;

    const newItem = document.createElement('div');
    newItem.className = 'item';
    newItem.dataset.id = String(nextId);
    newItem.innerHTML = `Элемент ${nextId} <span class="delete">×</span>`;

    itemList.appendChild(newItem);
    return newItem;
}

// 3.3. Настройка делегирования
function setupDelegationEvents() {
    const itemList = document.getElementById('item-list');
    const addBtn = document.getElementById('add-item-btn');

    if (itemList) {
        itemList.addEventListener('click', handleDelegationClick);
    }

    if (addBtn) {
        addBtn.addEventListener('click', addNewItem);
    }
}

// ЗАДАНИЕ 4: Предотвращение поведения

// 4.1. Предотвращение перехода по ссылке
function preventLinkDefault(event) {
    event.preventDefault();

    const link = event.currentTarget || document.getElementById('prevent-link');
    const output = document.getElementById('prevention-output');

    if (output) {
        const href = link ? link.getAttribute('href') : '';
        output.textContent = `Переход по ссылке (${href}) предотвращён!`;
    }

    if (link && link.classList) {
        link.classList.remove('shake');
        void link.offsetWidth;
        link.classList.add('shake');
        setTimeout(() => link.classList.remove('shake'), 300);
    }
}

// 4.2. Обработка отправки формы
function preventFormSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget || document.getElementById('prevent-form');
    const output = document.getElementById('prevention-output');
    if (!form || !output) return;

    const input = form.querySelector('input[type="text"]');
    const value = input ? input.value.trim() : '';

    if (!value) {
        output.textContent = 'Ошибка валидации: поле ввода не должно быть пустым!';
        output.classList.remove('success');
        output.classList.add('error');
        return;
    }

    output.textContent = `Отправка формы перехвачена! Введённые данные: "${value}"`;
    output.classList.remove('error');
    output.classList.add('success');
}

// 4.3. Настройка предотвращения
function setupPreventionEvents() {
    const link = document.getElementById('prevent-link');
    const form = document.getElementById('prevent-form');

    if (link) {
        link.addEventListener('click', preventLinkDefault);
    }

    if (form) {
        form.setAttribute('novalidate', 'true');
        form.addEventListener('submit', preventFormSubmit);
    }
}

// ЗАДАНИЕ 5: Кастомные события

let multipleListenersAdded = false;

// 5.1. Создание и запуск кастомного события
function triggerCustomEvent() {
    const customEvent = new CustomEvent('customAction', {
        detail: {
            message: 'Привет от кастомного события!',
            timestamp: new Date().toLocaleTimeString()
        },
        bubbles: true,
        cancelable: true
    });

    document.dispatchEvent(customEvent);
    return customEvent;
}

// 5.2. Обработка кастомного события
function handleCustomEvent(event) {
    const output = document.getElementById('custom-output');
    const triggerBtn = document.getElementById('trigger-custom');

    const message = event.detail && event.detail.message
        ? event.detail.message
        : 'Нет данных';
    const time = event.detail && event.detail.timestamp
        ? ` (${event.detail.timestamp})`
        : '';

    if (output) {
        output.textContent = `Кастомные события: ${message}${time}`;
    }

    if (triggerBtn && triggerBtn.classList) {
        triggerBtn.classList.add('pulse');
        setTimeout(() => triggerBtn.classList.remove('pulse'), 500);
    }
}

// 5.3. Добавление нескольких обработчиков для одного кастомного события
function setupMultipleListeners() {
    const output = document.getElementById('custom-output');

    if (multipleListenersAdded) {
        if (output) {
            output.textContent = 'Кастомные события: 3 дополнительных обработчика уже добавлены. Нажмите «Запустить кастомное событие».';
        }
        return;
    }

    multipleListenersAdded = true;

    const listener1 = (e) => {
        console.log('[Обработчик 1]: получено сообщение ->', e.detail.message);
        if (output) output.textContent += ' | [Обработчик 1: ОК]';
    };

    const listener2 = (e) => {
        console.log('[Обработчик 2]: время события ->', e.detail.timestamp);
        if (output) output.textContent += ' | [Обработчик 2: Лог записан]';
    };

    const listener3 = () => {
        console.log('[Обработчик 3]: завершение обработки customAction');
        if (output) output.textContent += ' | [Обработчик 3: Готово]';
    };

    document.addEventListener('customAction', listener1);
    document.addEventListener('customAction', listener2);
    document.addEventListener('customAction', listener3);

    if (output) {
        output.textContent = 'Кастомные события: добавлены 3 дополнительных обработчика. Запустите событие!';
    }
}

// 5.4. Настройка кастомных событий
function setupCustomEvents() {
    document.addEventListener('customAction', handleCustomEvent);

    const triggerBtn = document.getElementById('trigger-custom');
    const multiBtn = document.getElementById('multiple-listeners');

    if (triggerBtn) {
        triggerBtn.addEventListener('click', triggerCustomEvent);
    }

    if (multiBtn) {
        multiBtn.addEventListener('click', setupMultipleListeners);
    }
}

// ЗАДАНИЕ 6: События загрузки и ошибок

// 6.1. Загрузка изображения с обработкой событий
function loadImageWithEvents(customUrl) {
    const container = document.getElementById('image-container');
    const output = document.getElementById('loading-output');
    if (!container || !output) return null;

    container.innerHTML = '';
    container.classList.remove('success', 'error');
    container.classList.add('loading');

    const img = document.createElement('img');
    img.alt = 'Загруженное изображение';

    const onLoadStart = () => {
        output.textContent = 'Статус загрузки: начало загрузки изображения...';
    };

    const onLoadEnd = (statusText) => {
        container.classList.remove('loading');
        output.textContent += ` (${statusText})`;
    };

    img.addEventListener('loadstart', onLoadStart);
    img.addEventListener('load', () => {
        container.classList.add('success');
        output.textContent = 'Статус загрузки: изображение успешно загружено!';
        onLoadEnd('loadend: успех');
    });
    img.addEventListener('error', () => {
        container.classList.add('error');
        container.textContent = 'Ошибка загрузки';
        output.textContent = 'Статус загрузки: ошибка при загрузке изображения!';
        onLoadEnd('loadend: ошибка');
    });

    onLoadStart();
    img.src = customUrl || `https://picsum.photos/300/200?random=${Date.now()}`;
    container.appendChild(img);

    return img;
}

// 6.2. Симуляция ошибки загрузки
function simulateLoadError() {
    return loadImageWithEvents('https://invalid-domain-that-does-not-exist-12345.local/broken.jpg');
}

// 6.3. Настройка событий загрузки
function setupLoadingEvents() {
    const loadBtn = document.getElementById('load-image');
    const errorBtn = document.getElementById('load-error');

    if (loadBtn) {
        loadBtn.addEventListener('click', () => loadImageWithEvents());
    }

    if (errorBtn) {
        errorBtn.addEventListener('click', simulateLoadError);
    }
}

// ЗАДАНИЕ 7: Таймеры и асинхронные события

let timerInterval = null;
let timerValue = 0;

// 7.1. Запуск секундомера
function startTimer() {
    if (timerInterval !== null) return;

    const output = document.getElementById('timer-output');
    timerInterval = setInterval(() => {
        timerValue += 1;
        if (output) {
            output.textContent = `Таймер: ${timerValue}`;
        }
    }, 1000);
}

// 7.2. Остановка секундомера
function stopTimer() {
    if (timerInterval !== null) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
    timerValue = 0;
    const output = document.getElementById('timer-output');
    if (output) {
        output.textContent = `Таймер: ${timerValue}`;
    }
}

// 7.3. Реализация debounce
function createDebounce(func, delay) {
    let timeoutId = null;
    return function debounced(...args) {
        clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
            func.apply(this, args);
        }, delay);
    };
}

// 7.4. Реализация throttle
function createThrottle(func, interval) {
    let lastCallTime = 0;
    return function throttled(...args) {
        const now = Date.now();
        if (now - lastCallTime >= interval) {
            lastCallTime = now;
            return func.apply(this, args);
        }
    };
}

let debounceClickCount = 0;
let debounceExecCount = 0;
const debouncedAction = createDebounce(() => {
    debounceExecCount += 1;
    const output = document.getElementById('async-output');
    if (output) {
        output.textContent =
            `Debounce: кликов = ${debounceClickCount}, выполнений = ${debounceExecCount} (выполняется после паузы 500мс)`;
    }
}, 500);

// 7.5. Тестирование debounce
function testDebounce() {
    debounceClickCount += 1;
    const output = document.getElementById('async-output');
    if (output) {
        output.textContent =
            `Debounce: клик #${debounceClickCount}, ожидание паузы 500мс... (выполнений: ${debounceExecCount})`;
    }
    debouncedAction();
}

let throttleClickCount = 0;
let throttleExecCount = 0;
const throttledAction = createThrottle(() => {
    throttleExecCount += 1;
    const output = document.getElementById('async-output');
    if (output) {
        output.textContent =
            `Throttle: кликов = ${throttleClickCount}, выполнений = ${throttleExecCount} (не чаще 1 раза в 1000мс)`;
    }
}, 1000);

// 7.6. Тестирование throttle
function testThrottle() {
    throttleClickCount += 1;
    throttledAction();
}

// 7.7. Настройка таймеров
function setupTimerEvents() {
    const startBtn = document.getElementById('start-timer');
    const stopBtn = document.getElementById('stop-timer');
    const debounceBtn = document.getElementById('debounce-btn');
    const throttleBtn = document.getElementById('throttle-btn');

    if (startBtn) startBtn.addEventListener('click', startTimer);
    if (stopBtn) stopBtn.addEventListener('click', stopTimer);
    if (debounceBtn) debounceBtn.addEventListener('click', testDebounce);
    if (throttleBtn) throttleBtn.addEventListener('click', testThrottle);
}

// ИНИЦИАЛИЗАЦИЯ ВСЕХ ФУНКЦИЙ
function initializeEventHandlers() {
    setupBasicEvents();
    setupKeyboardEvents();
    setupDelegationEvents();
    setupPreventionEvents();
    setupCustomEvents();
    setupLoadingEvents();
    setupTimerEvents();

    console.log('Все обработчики событий инициализированы!');
}

// Запуск инициализации когда DOM загружен
document.addEventListener('DOMContentLoaded', initializeEventHandlers);
