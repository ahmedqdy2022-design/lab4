// serve.js: starts 5 static servers (one per deployment) with gzip and CORS.
const http = require('http');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const SITES = [
  { port: 3000, dir: 'shell', label: 'shell' },
  { port: 3001, dir: 'mfe-header/dist', label: 'micro-frontend: header' },
  { port: 3002, dir: 'mfe-gallery/dist', label: 'micro-frontend: gallery' },
  { port: 3003, dir: 'mfe-footer/dist', label: 'micro-frontend: footer' },
  { port: 3004, dir: 'monolith/dist', label: 'monolith (single front end)' },
];
const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.css': 'text/css', '.svg': 'image/svg+xml',
};

SITES.forEach(({ port, dir, label }) => {
  const root = path.resolve(__dirname, dir);
  http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    if (p === '/') p = '/index.html';
    const file = path.join(root, path.normalize(p));
    if (!file.startsWith(root)) { res.statusCode = 403; return res.end(); }
    fs.readFile(file, (err, buf) => {
      if (err) { res.statusCode = 404; return res.end('Not found'); }
      const type = MIME[path.extname(file)] || 'application/octet-stream';
      res.setHeader('Content-Type', type);
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Timing-Allow-Origin', '*');
      res.setHeader('Cache-Control', 'no-cache');
      if (/gzip/.test(req.headers['accept-encoding'] || '') && /(html|javascript|json|svg|css)/.test(type)) {
        buf = zlib.gzipSync(buf);
        res.setHeader('Content-Encoding', 'gzip');
      }
      res.setHeader('Content-Length', buf.length);
      res.end(buf);
    });
  }).listen(port, () => console.log(`http://localhost:${port}  ${label}`));
});
