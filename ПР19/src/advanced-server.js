// Студент: Мякишев Максим Николаевич | Практическая работа №19: Продвинутый сервер с middleware
const http = require('http');
const url = require('url');
const fs = require('fs');
const path = require('path');

let users = [
  { id: 1, name: 'Иван Иванов', email: 'ivan@example.com' },
  { id: 2, name: 'Петр Петров', email: 'petr@example.com' },
  { id: 3, name: 'Мария Сидорова', email: 'maria@example.com' }
];

// Middleware для логирования
function logger(req, res, next) {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.url} - IP: ${req.socket.remoteAddress}`);
  next();
}

// Middleware для парсинга JSON
function parseJsonBody(req, res, next) {
  if (req.method === 'POST' || req.method === 'PUT') {
    let body = '';

    req.on('data', chunk => {
      body += chunk.toString();
    });

    req.on('end', () => {
      try {
        if (body) {
          req.body = JSON.parse(body);
        }
        next();
      } catch (error) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Неверный формат JSON' }));
      }
    });
  } else {
    next();
  }
}

// Middleware для обслуживания статических файлов
function staticFiles(req, res, next) {
  const parsedUrl = url.parse(req.url, true);

  // Если запрос к API, пропускаем
  if (parsedUrl.pathname.startsWith('/api/')) {
    next();
    return;
  }

  // Определяем путь к файлу (поддержка public/client.html и корня проекта)
  const relPath = parsedUrl.pathname === '/' ? '/client.html' : parsedUrl.pathname;
  const publicCandidate = path.join(__dirname, '..', 'public', relPath);
  const rootCandidate = path.join(__dirname, '..', relPath);

  const targetPath = fs.existsSync(publicCandidate) ? publicCandidate : rootCandidate;

  // Проверяем существование файла
  fs.readFile(targetPath, (err, data) => {
    if (err) {
      // Если файл не найден, передаем управление дальше
      next();
      return;
    }

    // Определяем Content-Type по расширению файла
    const extname = path.extname(targetPath);
    const contentTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg'
    };

    const contentType = contentTypes[extname] || 'text/plain';

    res.writeHead(200, { 'Content-Type': contentType });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  // Установка заголовков CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // Применяем middleware
  applyMiddleware(req, res, [
    logger,
    parseJsonBody,
    staticFiles,
    handleRoutes
  ]);
});

function applyMiddleware(req, res, middlewares, index = 0) {
  if (index < middlewares.length) {
    middlewares[index](req, res, () => {
      applyMiddleware(req, res, middlewares, index + 1);
    });
  }
}

function handleRoutes(req, res) {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  if (pathname === '/api/users' && method === 'GET') {
    handleGetUsers(req, res);
  } else if (pathname === '/api/users' && method === 'POST') {
    handleCreateUser(req, res);
  } else if (pathname.startsWith('/api/users/') && method === 'GET') {
    handleGetUser(req, res, pathname);
  } else if (pathname.startsWith('/api/users/') && method === 'PUT') {
    handleUpdateUser(req, res, pathname);
  } else if (pathname.startsWith('/api/users/') && method === 'DELETE') {
    handleDeleteUser(req, res, pathname);
  } else if (pathname === '/api/status' && method === 'GET') {
    handleStatus(req, res);
  } else {
    handleNotFound(req, res);
  }
}

function handleGetUsers(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(users));
}

function handleGetUser(req, res, pathname) {
  const userId = parseInt(pathname.split('/')[3], 10);
  const user = users.find(u => u.id === userId);

  if (!user) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Пользователь не найден' }));
    return;
  }

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(user));
}

function handleCreateUser(req, res) {
  if (!req.body || !req.body.name || !req.body.email) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Имя и email обязательны' }));
    return;
  }

  const user = {
    id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
    name: req.body.name,
    email: req.body.email
  };

  users.push(user);

  res.writeHead(201, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(user));
}

function handleUpdateUser(req, res, pathname) {
  const userId = parseInt(pathname.split('/')[3], 10);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Пользователь не найден' }));
    return;
  }

  users[userIndex] = { ...users[userIndex], ...req.body };

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(users[userIndex]));
}

function handleDeleteUser(req, res, pathname) {
  const userId = parseInt(pathname.split('/')[3], 10);
  const userIndex = users.findIndex(u => u.id === userId);

  if (userIndex === -1) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Пользователь не найден' }));
    return;
  }

  const deletedUser = users.splice(userIndex, 1)[0];

  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ message: 'Пользователь удален', user: deletedUser }));
}

function handleStatus(req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({
    status: 'Server is running',
    timestamp: new Date().toISOString(),
    usersCount: users.length,
    memoryUsage: process.memoryUsage()
  }));
}

function handleNotFound(req, res) {
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'Маршрут не найден' }));
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Продвинутый сервер запущен на порту ${PORT}`);
  console.log(`Тестовая страница: http://localhost:${PORT}/client.html`);
});
