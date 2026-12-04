// Takes the screenshots in screenshots/ from the real game: serves game/ on a local port, starts
// headless Edge (or Chrome) with a DevTools port, sets a 1280x800 viewport and saves a JPEG of each
// ?shot= scene. Node 22 standard library only (http + the global WebSocket).
// Run: node tools/shoot.mjs [path-to-browser]
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, mkdtemp } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { extname, join, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const game = resolve(root, 'game');
const SHOTS = [
  ['1-bench.jpg', 'bench'],
  ['2-how-to-play.jpg', 'help'],
  ['3-order-done.jpg', 'win'],
  ['4-workshops.jpg', 'map'],
];
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.txt': 'text/plain' };
const browser = process.argv[2] ?? 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

const server = createServer(async (req, res) => {
  const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  const file = resolve(join(game, path.endsWith('/') ? path + 'index.html' : path));
  if (!file.startsWith(game + sep)) return res.writeHead(403).end();
  let body;
  try {
    body = await readFile(file);
  } catch {
    return res.writeHead(404).end();
  }
  res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(body);
}).listen(0, '127.0.0.1');
await new Promise((r) => server.once('listening', r));
const port = server.address().port;

const profile = await mkdtemp(join(tmpdir(), 'wordlathe-shot-'));
const proc = spawn(browser, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
// The DevTools address: printed on stderr by most builds, else written to DevToolsActivePort.
const wsUrl = await new Promise((ok) => {
  let buf = '';
  proc.stderr.on('data', (d) => {
    buf += d;
    const m = buf.match(/DevTools listening on (ws:\/\/\S+)/);
    if (m) ok(m[1]);
  });
  const poll = setInterval(async () => {
    try {
      const [p, path] = (await readFile(join(profile, 'DevToolsActivePort'), 'utf8')).trim().split(/\r?\n/);
      clearInterval(poll);
      ok(`ws://127.0.0.1:${p}${path}`);
    } catch { /* not written yet */ }
  }, 200);
});

const ws = new WebSocket(wsUrl);
await new Promise((r) => ws.addEventListener('open', r, { once: true }));
let id = 0;
const waiting = new Map();
ws.addEventListener('message', (e) => {
  const msg = JSON.parse(e.data);
  if (msg.id && waiting.has(msg.id)) {
    waiting.get(msg.id)(msg);
    waiting.delete(msg.id);
  }
});
const send = (method, params = {}, sessionId) => new Promise((ok) => {
  id += 1;
  waiting.set(id, ok);
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});

const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId } } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }, sessionId);
await send('Page.enable', {}, sessionId);
await mkdir(join(root, 'screenshots'), { recursive: true });
for (const [name, scene] of SHOTS) {
  await send('Page.navigate', { url: `http://127.0.0.1:${port}/index.html?shot=${scene}` }, sessionId);
  await new Promise((r) => setTimeout(r, 900));
  const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }, sessionId);
  const bytes = Buffer.from(shot.result.data, 'base64');
  await writeFile(join(root, 'screenshots', name), bytes);
  console.log(name, bytes.length, 'bytes');
}
ws.close();
proc.kill();
server.close();
