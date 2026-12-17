const { URL } = require('url');
const handlers = require('./handlers');
const { basePath } = require('./config');
const { sendError, sendJson } = require('./utils');

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const path = url.pathname;

  let routes;
  let id;
  if (path === '/') {
    routes = { GET: handlers.info };
  } else if (path === basePath) {
    routes = { GET: handlers.list, POST: handlers.create };
  } else if (path.startsWith(basePath + '/') &&
             path.slice(basePath.length + 1).length > 0 &&
             !path.slice(basePath.length + 1).includes('/')) {
    id = path.slice(basePath.length + 1);
    try {
      id = decodeURIComponent(id);
    } catch {
      return sendError(res, 404, 'Route not found');
    }
    routes = {
      GET: handlers.getOne,
      PUT: handlers.replace,
      PATCH: handlers.update,
      DELETE: handlers.remove
    };
  } else {
    return sendError(res, 404, 'Route not found');
  }

  if (!Object.hasOwn(routes, req.method)) {
    return sendJson(res, 405, {
      error: { status: 405, message: 'Method not allowed' }
    }, { Allow: Object.keys(routes).join(', ') });
  }

  await routes[req.method](req, res, { id, url });
}

module.exports = { route };
