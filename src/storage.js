
const fs = require('fs/promises');
const path = require('path');

const dataFile = path.join(
    __dirname,
    '..',
    'data',
    'books.json'
);

// Read books from file
async function readBooks() {
    try {
        const data = await fs.readFile(dataFile, 'utf-8');

        return JSON.parse(data);

    } catch (error) {

        // If file does not exist, create it
        if (error.code === 'ENOENT') {

            await fs.mkdir(path.dirname(dataFile), {
                recursive: true
            });

            await fs.writeFile(
                dataFile,
                JSON.stringify([], null, 2)
            );

            return [];
        }

        throw error;
    }
}

// Save books to file
async function writeBooks(books) {

    await fs.mkdir(path.dirname(dataFile), {
        recursive: true
    });

    await fs.writeFile(
        dataFile,
        JSON.stringify(books, null, 2)
    );
}

module.exports = {
    readBooks,
    writeBooks
};
