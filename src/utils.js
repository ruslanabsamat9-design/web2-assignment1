// Сұраныс денесін (body) ағыннан оқып, JSON-ға айналдыру
async function readRequestBody(req) {
    let body = '';

    for await (const chunk of req) {
        body += chunk;
    }

    return JSON.parse(body);
}

// Мәннің жарамды JSON объект екенін тексеру
function isValidObject(value) {
    return (
        typeof value === 'object' &&
        value !== null &&
        !Array.isArray(value)
    );
}

// JSON жауап жіберу
function sendJson(res, status, data) {
    res.writeHead(status);
    res.end(JSON.stringify(data, null, 2));
}

// Қате туралы JSON жауап жіберу
function sendError(res, status, message, details) {
    const error = { status, message };

    if (details) {
        error.details = details;
    }

    sendJson(res, status, { error });
}

module.exports = {
    readRequestBody,
    isValidObject,
    sendJson,
    sendError
};