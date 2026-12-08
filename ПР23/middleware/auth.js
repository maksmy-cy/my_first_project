// middleware/auth.js — JWT аутентификация и ролевая авторизация
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_jwt_secret_key';

/**
 * Middleware проверки JWT токена из заголовка Authorization: Bearer <token>
 */
function authenticateToken(req, res, next) {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : null;

    if (!token) {
        return res.status(401).json({
            error: 'Требуется аутентификация',
            message: 'Передайте JWT токен в заголовке Authorization: Bearer <token>'
        });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = {
            userId: decoded.userId,
            email: decoded.email,
            role: decoded.role
        };
        next();
    } catch (err) {
        const isExpired = err.name === 'TokenExpiredError';
        return res.status(401).json({
            error: isExpired ? 'Срок действия токена истёк' : 'Недействительный токен'
        });
    }
}

/**
 * Middleware проверки роли пользователя (RBAC)
 * @param {...string} allowedRoles — допустимые роли, например 'admin', 'user'
 */
function authorizeRoles(...allowedRoles) {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Пользователь не аутентифицирован' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Доступ запрещён',
                message: `Требуется одна из ролей: ${allowedRoles.join(', ')}`
            });
        }

        next();
    };
}

module.exports = {
    JWT_SECRET,
    authenticateToken,
    authorizeRoles
};
