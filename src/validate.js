

function validateBook(book) {
    const errors = [];

    // Check title
    if (
        typeof book.title !== 'string' ||
        book.title.trim() === ''
    ) {
        errors.push('Title must be a non-empty string');
    }

    // Check author
    if (
        typeof book.author !== 'string' ||
        book.author.trim() === ''
    ) {
        errors.push('Author must be a non-empty string');
    }

    // Check year
    if (
        !Number.isInteger(book.year) ||
        book.year < 1450 ||
        book.year > new Date().getFullYear()
    ) {
        errors.push('Year must be an integer between 1450 and current year');
    }

    // Check isRead
    if (typeof book.isRead !== 'boolean') {
        errors.push('isRead must be true or false');
    }

    return errors;
}

module.exports = { validateBook };
