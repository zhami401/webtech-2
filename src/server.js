const http = require('http');
const { route } = require('./router');
const { sendError } = require('./utils');

const port = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
  const startedAt = Date.now();
  const timestamp = new Date(startedAt).toISOString();

  res.on('finish', () => {
    console.log(
      `[${timestamp}] ${req.method} ${req.url} ${res.statusCode} - ${Date.now() - startedAt}ms`
    );
  });

  try {
    await route(req, res);
  } catch (error) {
    console.error('Request failed:', error.message);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    } else {
      res.end();
    }
  }
});

server.listen(port, () => console.log(`API listening on http://localhost:${port}`));
