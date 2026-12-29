// Fotografa os produtos e as cenas paradas. Uso: npm run estudio [nome ...]
// Abre um Chrome sem janela, renderiza com three.js e grava em public/img/*.webp.
import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { mkdir, readFile } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { dirname, extname, join } from 'node:path';
import sharp from 'sharp';
import ts from 'typescript';

const CHROME = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((c) => c && existsSync(c));
const TIPOS = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.ts': 'text/javascript', '.html': 'text/html', '.glb': 'model/gltf-binary', '.webp': 'image/webp' };
const pedidos = process.argv.slice(2).join(',');

const servidor = http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x');
  if (req.method === 'POST' && url.pathname === '/salvar') {
    const partes = [];
    for await (const p of req) partes.push(p);
    const destino = `public/img/${url.searchParams.get('arquivo')}.webp`;
    await mkdir(dirname(destino), { recursive: true });
    const { size } = await sharp(Buffer.concat(partes)).webp({ quality: 88, alphaQuality: 92 }).toFile(destino);
    console.log(destino, `${Math.round(size / 1024)} KB`);
    return res.end();
  }
  if (url.pathname === '/fim') { res.end(); return fechar(0); }
  let arquivo = decodeURIComponent(url.pathname).slice(1);
  if (!extname(arquivo)) arquivo += '.ts';
  try {
    let corpo = await readFile(arquivo);
    if (extname(arquivo) === '.ts') corpo = ts.transpileModule(corpo.toString(), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
    res.writeHead(200, { 'content-type': TIPOS[extname(arquivo)] ?? 'application/octet-stream' }).end(corpo);
  } catch { res.writeHead(404).end(); }
});

const perfil = mkdtempSync(join(tmpdir(), 'estudio-'));
let navegador;
function fechar(codigo) {
  navegador?.kill();
  servidor.close();
  setTimeout(() => { try { rmSync(perfil, { recursive: true, force: true }); } catch { /* o Chrome ainda solta a pasta */ } process.exit(codigo); }, 400);
}
servidor.listen(0, () => {
  navegador = spawn(CHROME, ['--headless=new', `--user-data-dir=${perfil}`, '--no-first-run', '--ignore-gpu-blocklist', '--use-angle=default', '--enable-logging=stderr', `http://localhost:${servidor.address().port}/scripts/estudio/index.html?so=${pedidos}`]);
  navegador.stderr.on('data', (d) => String(d).split('\n').filter((l) => /CONSOLE/.test(l) && !/GPU stall/.test(l)).forEach((l) => console.log(l.replace(/^.*?\] /, '').slice(0, 260))));
  setTimeout(() => { console.error('Passou de 3 minutos, desistindo.'); fechar(1); }, 180_000);
});
