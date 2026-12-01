import { existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

function run(command, args) {
  const result = spawnSync(command, args, { stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}

// A fresh checkout needs only npm start. Later launches reuse the installed packages.
if (!existsSync('node_modules/vite/bin/vite.js') || !existsSync('node_modules/express/package.json')) {
  run('npm', ['ci', '--include=dev', '--no-audit', '--no-fund']);
}
run(process.execPath, ['node_modules/vite/bin/vite.js', 'build']);
run(process.execPath, ['backend/server.js']);
