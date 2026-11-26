// Starts the API (with auto-restart) and the Vite dev server together — works on Windows, macOS and Linux.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');
if (!existsSync(viteBin)) {
  console.error('\n  Dependencies are missing. Run "npm install" first.\n');
  process.exit(1);
}

const procs = [
  ['api', [process.execPath, ['--watch-path=server', '--watch-path=src/content', 'server/index.js']], '\x1b[36m'],
  ['web', [process.execPath, [viteBin]], '\x1b[35m'],
].map(([name, [cmd, args], color]) => {
  const p = spawn(cmd, args, { cwd: root, env: { ...process.env, FORCE_COLOR: '1' } });
  const tag = `${color}[${name}]\x1b[0m `;
  const pipe = (stream, out) => stream.on('data', (d) => String(d).split(/\r?\n/).filter(Boolean).forEach((l) => out.write(tag + l + '\n')));
  pipe(p.stdout, process.stdout); pipe(p.stderr, process.stderr);
  p.on('exit', (code) => { console.log(`${tag}exited with code ${code}`); shutdown(); });
  return p;
});

console.log('\n  Qelvion dev servers starting…\n  → Website:  http://localhost:5173\n  → Admin:    http://localhost:5173/admin\n  → API:      http://localhost:8787/api/health\n');

let stopping = false;
function shutdown() {
  if (stopping) return; stopping = true;
  for (const p of procs) { try { p.kill(); } catch { /* ignore */ } }
  setTimeout(() => process.exit(0), 300);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
