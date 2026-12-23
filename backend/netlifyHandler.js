const serverless = require('serverless-http');
const app = require('./server');

const expressHandler = serverless(app, {
  binary: ['image/*', 'application/octet-stream'],
});

exports.handler = async (event, context) => {
  context.callbackWaitsForEmptyEventLoop = false;

  // Normalize path so Express always receives /api/... or /uploads/...
  let reqPath = event.path || '/';
  if (reqPath.startsWith('/.netlify/functions/api')) {
    reqPath = reqPath.slice('/.netlify/functions/api'.length) || '/';
  }
  if (reqPath !== '/' && !reqPath.startsWith('/api') && !reqPath.startsWith('/uploads')) {
    reqPath = `/api${reqPath.startsWith('/') ? reqPath : `/${reqPath}`}`;
  }
  event.path = reqPath;

  return expressHandler(event, context);
};
