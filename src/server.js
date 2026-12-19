const http = require('http');
const { handleRequest } = require('./router');
const { sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    const startTime = Date.now();
    const url = new URL(req.url, `http://${req.headers.host}`);

    res.setHeader('Content-Type', 'application/json; charset=utf-8');

    // Әр сұранысты консольге логтау
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        console.log(
            `[${new Date().toISOString()}] ` +
            `${req.method} ${url.pathname} ` +
            `${res.statusCode} ${duration}ms`
        );
    });

    try {
        await handleRequest(req, res, url);
    } catch (error) {
        if (error instanceof SyntaxError) {
            return sendError(res, 400, 'Invalid JSON');
        }

        console.error(error);

        if (!res.headersSent) {
            return sendError(res, 500, 'Internal server error');
        }

        res.end();
    }
});

server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});