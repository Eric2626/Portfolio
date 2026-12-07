const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const port = Number(process.env.PORT || 3001);
const root = path.join(__dirname, '..');
const assets = new Map([
  ['/Portfolio/node/', ['node/index.html', 'text/html']],
  ['/Portfolio/node/index.html', ['node/index.html', 'text/html']],
  ['/Portfolio/node/app.js', ['node/app.js', 'text/javascript']],
  ['/Portfolio/node/profile.json', ['node/profile.json', 'application/json']],
  ['/Portfolio/api/styles.css', ['api/styles.css', 'text/css']],
  ['/Portfolio/api/src/hooks/useFetch.js', ['api/src/hooks/useFetch.js', 'text/javascript']],
  ['/Portfolio/router/loader.js', ['router/loader.js', 'text/javascript']]
]);

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(body);
}

const server = http.createServer(async (req, res) => {
  try {
    const route = new URL(req.url, 'http://localhost').pathname;
    if (req.method !== 'GET') return send(res, 405, 'text/plain', 'Method Not Allowed');
    if (route === '/' || route === '/Portfolio/node') {
      res.writeHead(302, { Location: '/Portfolio/node/' });
      return res.end();
    }
    if (route === '/api/profile') {
      const profile = JSON.parse(await fs.readFile(path.join(__dirname, 'profile.json'), 'utf8'));
      return send(res, 200, 'application/json', JSON.stringify({ ...profile, runtime: process.version }));
    }
    if (route === '/api/time') {
      return send(res, 200, 'application/json', JSON.stringify({ time: new Date().toISOString() }));
    }
    const asset = assets.get(route);
    if (!asset) return send(res, 404, 'text/plain', 'Not Found');
    const content = await fs.readFile(path.join(root, asset[0]));
    return send(res, 200, asset[1], content);
  } catch (err) {
    console.error(err.message);
    return send(res, 500, 'text/plain', 'Server Error');
  }
});
server.listen(port, '127.0.0.1', () => console.log('Portfolio: http://localhost:' + server.address().port + '/Portfolio/node/'));
