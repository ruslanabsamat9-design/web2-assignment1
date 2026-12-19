const {
    getInfo,
    getBooks,
    getBooksByAuthor,
    getBookById,
    createBook,
    replaceBook,
    updateBook,
    deleteBook,
    deleteAllBooks
} = require('./handlers');
const { sendError } = require('./utils');

async function handleRequest(req, res, url) {
    const path = url.pathname;
    const method = req.method;

    // GET /
    if (method === 'GET' && path === '/') {
        return getInfo(req, res);
    }

    // /api/books
    if (path === '/api/books') {
        if (method === 'GET') return getBooks(req, res, url);
        if (method === 'POST') return createBook(req, res);
        if (method === 'DELETE') return deleteAllBooks(req, res);
    }

    // GET /api/books/author/:author
    if (path.startsWith('/api/books/author/')) {
        if (method === 'GET') return getBooksByAuthor(req, res, url);
    }

    // /api/books/:id
    const isBookIdRoute = /^\/api\/books\/[^/]+$/.test(path);
    if (isBookIdRoute) {
        const id = path.split('/')[3];

        if (method === 'GET') return getBookById(req, res, id);
        if (method === 'PUT') return replaceBook(req, res, id);
        if (method === 'PATCH') return updateBook(req, res, id);
        if (method === 'DELETE') return deleteBook(req, res, id);
    }

    // Маршрут бар, бірақ әдіс (method) қолдау көрсетілмесе -> 405
    let allowedMethods = null;

    if (path === '/') {
        allowedMethods = ['GET'];
    } else if (path === '/api/books') {
        allowedMethods = ['GET', 'POST', 'DELETE'];
    } else if (/^\/api\/books\/author\/.+$/.test(path)) {
        allowedMethods = ['GET'];
    } else if (isBookIdRoute) {
        allowedMethods = ['GET', 'PUT', 'PATCH', 'DELETE'];
    }

    if (allowedMethods) {
        res.setHeader('Allow', allowedMethods.join(', '));
        return sendError(res, 405, 'Method not allowed');
    }

    // Белгісіз маршрут -> 404
    return sendError(res, 404, 'Route not found');
}

module.exports = { handleRequest };