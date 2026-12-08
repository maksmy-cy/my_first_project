// seeds/initial_data.js — наполнение базы тестовыми данными
exports.seed = async function (knex) {
    await knex('books').del();
    await knex('categories').del();
    await knex('authors').del();

    const [author1] = await knex('authors')
        .insert({
            name: 'Михаил Булгаков',
            bio: 'Русский писатель, драматург и театральный режиссёр.'
        })
        .returning('id');

    const [author2] = await knex('authors')
        .insert({
            name: 'Роберт Мартин',
            bio: 'Инженер-программист, автор книг о чистом коде и архитектуре ПО.'
        })
        .returning('id');

    const [author3] = await knex('authors')
        .insert({
            name: 'Фрэнк Герберт',
            bio: 'Американский писатель-фантаст, автор цикла «Дюна».'
        })
        .returning('id');

    const a1 = author1.id || author1;
    const a2 = author2.id || author2;
    const a3 = author3.id || author3;

    const [cat1] = await knex('categories')
        .insert({ name: 'Классика', description: 'Классическая художественная литература' })
        .returning('id');

    const [cat2] = await knex('categories')
        .insert({ name: 'Программирование', description: 'Техническая литература по разработке ПО' })
        .returning('id');

    const [cat3] = await knex('categories')
        .insert({ name: 'Фантастика', description: 'Научная фантастика и фэнтези' })
        .returning('id');

    const c1 = cat1.id || cat1;
    const c2 = cat2.id || cat2;
    const c3 = cat3.id || cat3;

    await knex('books').insert([
        {
            title: 'Мастер и Маргарита',
            author_id: a1,
            category_id: c1,
            isbn: '978-5-00001-101-1',
            year: 1967
        },
        {
            title: 'Собачье сердце',
            author_id: a1,
            category_id: c1,
            isbn: '978-5-00001-102-8',
            year: 1925
        },
        {
            title: 'Чистый код',
            author_id: a2,
            category_id: c2,
            isbn: '978-5-00001-103-5',
            year: 2008
        },
        {
            title: 'Чистая архитектура',
            author_id: a2,
            category_id: c2,
            isbn: '978-5-00001-104-2',
            year: 2017
        },
        {
            title: 'Дюна',
            author_id: a3,
            category_id: c3,
            isbn: '978-5-00001-105-9',
            year: 1965
        }
    ]);
};
