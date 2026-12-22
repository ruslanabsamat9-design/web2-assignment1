# Books REST API (Pure Node.js)

A modular RESTful API for managing a **Books** collection, built with pure **Node.js** (using built-in `http`, `fs/promises`, `path`, and `crypto` modules) with zero external frameworks. Data is persisted locally in a JSON file (`data/books.json`).

## Student Information
* **Full Name:** Ruslan Absamat
* **Group:** SE-2534
* **Variant:** 1 (Books)

---

## Project Structure

```text
Library/
├── data/
│   └── books.json       # Persistent JSON storage
├── src/
│   ├── server.js        # Server setup, request logging, and global error handling
│   ├── router.js        # Route matching, method checks (405), and 404 handling
│   ├── handlers.js      # Business logic for all CRUD endpoints
│   ├── storage.js       # Asynchronous file I/O (fs/promises) and ENOENT handling
│   ├── validate.js      # Schema validation for book objects
│   └── utils.js         # Stream body parsing, JSON/error response helpers
├── .gitignore
├── package.json
└── README.md
