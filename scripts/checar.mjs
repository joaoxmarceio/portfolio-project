// Checagem que roda antes de cada build (npm run build) e barra o deploy se
// alguma regra do site for quebrada. Regras e limites em docs/PROTOCOLO.md.
// Mudar um limite aqui só com OK do João.

import fs from 'node:fs';
import path from 'node:path';

const LIMITE_PUBLIC_MB = 150; // peso total da pasta public (cada deploy guarda uma cópia)
const LIMITE_ARQUIVO_MB = 8; // maior arquivo aceito em public
// Imagens que podem ficar sem loading="lazy": primeira tela e ícones svg.
const IMG_SEM_LAZY_OK = /figma-|\{icon\}|\.svg/;
// Arquivos de public que não aparecem no código mas são usados por convenção.
const SEMPRE_OK = new Set(['/apple-touch-icon.png']);

const raiz = process.cwd();
const pub = path.join(raiz, 'public');
const erros = [];
const erro = (regra, msg) => erros.push(`[${regra}] ${msg}`);

function arquivos(dir, filtro = () => true) {
  const lista = [];
  (function andar(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) andar(p);
      else if (filtro(e.name)) lista.push(p);
    }
  })(dir);
  return lista;
}
const relPublic = (p) => '/' + path.relative(pub, p).split(path.sep).join('/');
const decodificar = (s) => {
  try { return decodeURI(s); } catch { return s; }
};

// Existe com a grafia exata? (o Windows ignora maiúsculas, a Vercel não)
function existeExato(rel) {
  let atual = pub;
  for (const parte of rel.split('/').filter(Boolean)) {
    if (!fs.existsSync(atual) || !fs.statSync(atual).isDirectory()) return false;
    if (!fs.readdirSync(atual).includes(parte)) return false;
    atual = path.join(atual, parte);
  }
  return true;
}

const fontes = arquivos(path.join(raiz, 'src'), (n) => /\.(tsx?|jsx?|css)$/.test(n));
const codigo = fontes.map((f) => [f, fs.readFileSync(f, 'utf8')]);
const tudo = codigo.map(([, t]) => t).join('\n');

// 1. Todo caminho de arquivo citado no código existe em public, com a grafia exata.
const EXT = 'jpe?g|png|webp|gif|svg|mp4|webm|pdf|ttf|woff2?';
const reCaminho = new RegExp(`["'\`(](/[^"'\`()\\s$]*\\.(?:${EXT}))(?:\\?[^"'\`)]*)?["'\`)]`, 'gi');
const citados = new Set();
for (const [f, t] of codigo) {
  for (const [, c] of t.matchAll(reCaminho)) {
    const rel = decodificar(c);
    citados.add(rel);
    if (!existeExato(rel)) erro('caminho', `${path.relative(raiz, f)} cita ${rel}, que não existe em public`);
  }
}

// 2. Nada em public sem uso (cada arquivo parado pesa em todo deploy).
const mapa = JSON.parse(fs.readFileSync(path.join(raiz, 'src/lib/miniaturas.json'), 'utf8'));
const miniaturas = new Set(Object.values(mapa).map((m) => decodificar(m.src)));
for (const [orig, m] of Object.entries(mapa)) {
  if (!existeExato(decodificar(m.src))) erro('miniatura', `falta a miniatura de ${orig}: rode node scripts/miniaturas.mjs`);
}
const todos = arquivos(pub);
for (const p of todos) {
  const rel = relPublic(p);
  if (citados.has(rel) || miniaturas.has(rel) || SEMPRE_OK.has(rel)) continue;
  if (tudo.includes(rel) || tudo.includes(encodeURI(rel))) continue;
  erro('sem uso', `${rel} não é usado pelo site: mova para arquivo-originais/ ou use no código`);
}

// 3. Peso.
let total = 0;
for (const p of todos) {
  const mb = fs.statSync(p).size / 1048576;
  total += mb;
  if (mb > LIMITE_ARQUIVO_MB) erro('peso', `${relPublic(p)} tem ${mb.toFixed(1)} MB (limite ${LIMITE_ARQUIVO_MB} MB)`);
}
if (total > LIMITE_PUBLIC_MB) erro('peso', `public tem ${total.toFixed(0)} MB (limite ${LIMITE_PUBLIC_MB} MB)`);

// 4. Toda imagem fora da primeira tela carrega só quando chega perto da tela.
for (const [f, t] of codigo) {
  if (!/\.(t|j)sx$/.test(f)) continue;
  for (const m of t.matchAll(/<(?:motion\.)?img\b[\s\S]*?\/>/g)) {
    const tag = m[0];
    if (/\bloading=/.test(tag) || IMG_SEM_LAZY_OK.test(tag)) continue;
    const linha = t.slice(0, m.index).split('\n').length;
    erro('lazy', `${path.relative(raiz, f)}:${linha} <img> sem loading="lazy"`);
  }
}

// 5. SEO básico.
const layout = fs.readFileSync(path.join(raiz, 'src/app/layout.tsx'), 'utf8');
for (const k of ['title', 'description', 'metadataBase', 'canonical', 'application/ld+json']) {
  if (!layout.includes(k)) erro('seo', `layout.tsx sem ${k}`);
}
for (const f of ['src/app/robots.ts', 'src/app/sitemap.ts', 'public/apple-touch-icon.png']) {
  if (!fs.existsSync(path.join(raiz, f))) erro('seo', `falta ${f}`);
}

// 6. Robô do LinkedIn: as imagens do banco dele continuam no lugar (só no PC do João).
const banco = path.join(raiz, '../linkedin-autopilot/banco/projetos.json');
if (fs.existsSync(banco)) {
  const texto = fs.readFileSync(banco, 'utf8');
  for (const [, c] of texto.matchAll(/"(\/(?:PROJECTS|POSTERS|PARALLAX)[^"]+)"/g)) {
    if (!existeExato(decodificar(c))) erro('linkedin', `banco do LinkedIn usa ${c}, que não existe mais em public`);
  }
}

if (erros.length) {
  console.error(`checar: ${erros.length} problema(s). O build parou. Veja docs/PROTOCOLO.md.\n`);
  for (const e of erros) console.error('  ' + e);
  process.exit(1);
}
console.log(`checar: tudo certo (public ${total.toFixed(0)} MB, ${todos.length} arquivos)`);
