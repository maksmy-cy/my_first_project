// backend/models/Item.js — модель данных для задач (items)
let items = [
    {
        id: 1,
        title: 'Настроить Express API',
        description: 'Создать CRUD endpoints и включить CORS для React клиента',
        completed: true,
        createdAt: '2024-01-01T10:00:00.000Z'
    },
    {
        id: 2,
        title: 'Подключить Axios на фронтенде',
        description: 'Настроить базовый URL и интерцепторы обработки ошибок',
        completed: false,
        createdAt: '2024-01-02T12:30:00.000Z'
    },
    {
        id: 3,
        title: 'Добавить оптимистичные обновления',
        description: 'Мгновенно обновлять UI с откатом при ошибке сети',
        completed: false,
        createdAt: '2024-01-03T15:45:00.000Z'
    }
];

const ItemModel = {
    findAll() {
        return items;
    },

    findById(id) {
        return items.find((item) => item.id === id) || null;
    },

    create({ title, description = '', completed = false }) {
        const nextId = items.length > 0 ? Math.max(...items.map((i) => i.id)) + 1 : 1;
        const newItem = {
            id: nextId,
            title: String(title).trim(),
            description: String(description).trim(),
            completed: Boolean(completed),
            createdAt: new Date().toISOString()
        };
        items.push(newItem);
        return newItem;
    },

    update(id, { title, description, completed }) {
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) return null;

        items[index] = {
            ...items[index],
            ...(title !== undefined && { title: String(title).trim() }),
            ...(description !== undefined && { description: String(description).trim() }),
            ...(completed !== undefined && { completed: Boolean(completed) })
        };
        return items[index];
    },

    delete(id) {
        const index = items.findIndex((item) => item.id === id);
        if (index === -1) return null;
        return items.splice(index, 1)[0];
    }
};

module.exports = ItemModel;
