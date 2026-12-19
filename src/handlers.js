const crypto = require('crypto');
const { validateBook } = require('./validate');
const { readBooks, writeBooks } = require('./storage');
const {
    readRequestBody,
    isValidObject,
    sendJson,
    sendError
} = require('./utils');

// GET /
async function getInfo(req, res) {
    const response = {
        fullName: 'Ruslan Absamat',
        group: 'SE-2534',
        variant: 1,
        resource: 'Books',
        endpoints: [
            'GET /api/books',
            'GET /api/books?author=AUTHOR',
            'GET /api/books/:id',
            'GET /api/books/author/:author',
            'POST /api/books',
            'PUT /api/books/:id',
            'PATCH /api/books/:id',
            'DELETE /api/books/:id',
            'DELETE /api/books'
        ]
    };

    return sendJson(res, 200, response);
}

// GET /api/books  (және ?author=...)
async function getBooks(req, res, url) {
    const books = await readBooks();
    const author = url.searchParams.get('author');

    let filteredBooks = books;

    if (author !== null) {
        filteredBooks = books.filter(
            book => book.author.toLowerCase() === author.toLowerCase()
        );
    }

    return sendJson(res, 200, {
        count: filteredBooks.length,
        data: filteredBooks
    });
}

// GET /api/books/author/:author
async function getBooksByAuthor(req, res, url) {
    const author = decodeURIComponent(
        url.pathname.slice('/api/books/author/'.length)
    );

    const books = await readBooks();
    const filteredBooks = books.filter(
        book => book.author.toLowerCase() === author.toLowerCase()
    );

    return sendJson(res, 200, {
        count: filteredBooks.length,
        data: filteredBooks
    });
}

// GET /api/books/:id
async function getBookById(req, res, id) {
    const books = await readBooks();
    const book = books.find(book => book.id === id);

    if (!book) {
        return sendError(res, 404, 'Book not found');
    }

    return sendJson(res, 200, { data: book });
}

// POST /api/books
async function createBook(req, res) {
    const newBook = await readRequestBody(req);

    if (!isValidObject(newBook)) {
        return sendError(res, 400, 'Request body must be a JSON object');
    }

    const errors = validateBook(newBook);
    if (errors.length > 0) {
        return sendError(res, 400, 'Validation failed', errors);
    }

    const books = await readBooks();
    const now = new Date().toISOString();

    const book = {
        id: crypto.randomUUID(),
        title: newBook.title,
        author: newBook.author,
        year: newBook.year,
        isRead: newBook.isRead,
        createdAt: now,
        updatedAt: now
    };

    books.push(book);
    await writeBooks(books);

    res.setHeader('Location', `/api/books/${book.id}`);
    return sendJson(res, 201, { data: book });
}

// PUT /api/books/:id
async function replaceBook(req, res, id) {
    const books = await readBooks();
    const index = books.findIndex(book => book.id === id);

    if (index === -1) {
        return sendError(res, 404, 'Book not found');
    }

    const updatedBook = await readRequestBody(req);

    if (!isValidObject(updatedBook)) {
        return sendError(res, 400, 'Request body must be a JSON object');
    }

    const errors = validateBook(updatedBook);
    if (errors.length > 0) {
        return sendError(res, 400, 'Validation failed', errors);
    }

    const updated = {
        id: books[index].id,
        title: updatedBook.title,
        author: updatedBook.author,
        year: updatedBook.year,
        isRead: updatedBook.isRead,
        createdAt: books[index].createdAt,
        updatedAt: new Date().toISOString()
    };

    books[index] = updated;
    await writeBooks(books);

    return sendJson(res, 200, { data: updated });
}

// PATCH /api/books/:id
async function updateBook(req, res, id) {
    const books = await readBooks();
    const index = books.findIndex(book => book.id === id);

    if (index === -1) {
        return sendError(res, 404, 'Book not found');
    }

    const updates = await readRequestBody(req);

    if (!isValidObject(updates)) {
        return sendError(res, 400, 'Request body must be a JSON object');
    }

    // Тек рұқсат етілген өрістерді ғана аламыз, артық өрістер елеусіз қалады (ignore)
    const allowedFields = ['title', 'author', 'year', 'isRead'];
    const filteredUpdates = {};

    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(updates, field)) {
            filteredUpdates[field] = updates[field];
        }
    }

    if (Object.keys(filteredUpdates).length === 0) {
        return sendError(res, 400, 'No valid fields provided');
    }

    const updatedBook = {
        ...books[index],
        ...filteredUpdates,
        updatedAt: new Date().toISOString()
    };

    const errors = validateBook(updatedBook);
    if (errors.length > 0) {
        return sendError(res, 400, 'Validation failed', errors);
    }

    books[index] = updatedBook;
    await writeBooks(books);

    return sendJson(res, 200, { data: updatedBook });
}

// DELETE /api/books/:id
async function deleteBook(req, res, id) {
    const books = await readBooks();
    const index = books.findIndex(book => book.id === id);

    if (index === -1) {
        return sendError(res, 404, 'Book not found');
    }

    books.splice(index, 1);
    await writeBooks(books);

    res.writeHead(204);
    return res.end();
}

// DELETE /api/books
async function deleteAllBooks(req, res) {
    await writeBooks([]);

    res.writeHead(204);
    return res.end();
}

module.exports = {
    getInfo,
    getBooks,
    getBooksByAuthor,
    getBookById,
    createBook,
    replaceBook,
    updateBook,
    deleteBook,
    deleteAllBooks
};