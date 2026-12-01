import express from 'express';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { prepareUsage } from './usage.js';

const source = new URL('../service-usage.json', import.meta.url);
const assets = fileURLToPath(new URL('../dist/', import.meta.url));

export function createApp() {
  const usage = prepareUsage(JSON.parse(readFileSync(source, 'utf8')));
  const app = express();
  app.disable('x-powered-by');
  app.get('/api/usage', (_req, res) => res.json(usage));
  app.all('/api/usage', (_req, res) => res.set('Allow', 'GET, HEAD').sendStatus(405));
  app.use(express.static(assets));
  return app;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 3001);
  createApp().listen(port, '127.0.0.1', function (error) {
    if (error) {
      console.error('Could not start Service Monitor:', error.message);
      process.exitCode = 1;
      return;
    }
    console.log('Service Monitor is ready at http://127.0.0.1:' + this.address().port);
  });
}
