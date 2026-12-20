import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { aggregateReceipt, validRange } from './receipt.mjs';
import { readUsage } from './usage_reader.mjs';

const routes = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/styles.css', ['styles.css', 'text/css; charset=utf-8']],
  ['/checkout.mjs', ['checkout.mjs', 'text/javascript; charset=utf-8']],
  ['/app.mjs', ['app.mjs', 'text/javascript; charset=utf-8']],
  ['/copy.mjs', ['copy.mjs', 'text/javascript; charset=utf-8']],
  ['/card.mjs', ['card.mjs', 'text/javascript; charset=utf-8']],
  ['/assets/gemini-chibi.png', ['assets/gemini-chibi.png', 'image/png']],
  ['/assets/logo.svg', ['assets/logo.svg', 'image/svg+xml']],
]);

export function createReceiptServer(load = readUsage) {
  return createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const headers = {
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' blob:; connect-src 'self'; base-uri 'none'; form-action 'none'",
    };
    const send = (status, type, body) => {
      res.writeHead(status, { ...headers, 'Content-Type': type });
      res.end(body);
    };
    const json = (status, data) => send(status, 'application/json; charset=utf-8', JSON.stringify(data));
    if (req.method !== 'GET') return json(405, { ok: false, error: 'Method not allowed' });
    if (url.pathname === '/api/receipt') {
      const range = url.searchParams.get('range') ?? 'today';
      const now = Date.now();
      if (!validRange(range, now)) return json(400, { ok: false, error: 'Unknown range' });
      const showProjects = url.searchParams.get('showProjects') === '1';
      try {
        const { records, files, errors } = load({ showProjects });
        return json(200, { ok: true, ...aggregateReceipt(records, { range, showProjects, now }), diagnostics: { files, errors } });
      } catch {
        return json(503, { ok: false, error: 'Usage is temporarily unavailable' });
      }
    }
    // The desktop plugin protocol needs a classic script instead of module imports.
    if (url.pathname === '/panel.js') {
      try {
        const body = ['copy','checkout','card','app'].map(name =>
          readFileSync(new URL('./'+name+'.mjs', import.meta.url),'utf8')
            .replace(/^import .*$/gm,'').replace(/^export /gm,'')
            .replaceAll('import.meta.url','document.baseURI')).join('\n');
        return send(200,'text/javascript; charset=utf-8',"'use strict';\n"+body);
      } catch {
        return json(503,{ok:false,error:'Panel unavailable'});
      }
    }
    const asset = routes.get(url.pathname);
    if (!asset) return json(404, { ok: false, error: 'Not found' });
    try {
      return send(200, asset[1], readFileSync(new URL(asset[0], import.meta.url)));
    } catch {
      return json(503, { ok: false, error: 'Asset unavailable' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  // Honor the native host's allocated port. Standalone QA uses the same server.
  const port = Number(process.env.ANTIGRAVITY_SIDECAR_WEB_PORT ?? 4173);
  createReceiptServer().listen(port, '127.0.0.1', () => console.log(`Receipt listening on port ${port}`));
}
