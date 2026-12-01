// Gera versões leves (WebP, até 1000 px de largura) das imagens que aparecem
// em grade na home: capas dos projetos, pôsteres do parallax e do carrossel,
// e a foto do "Sobre mim". Os arquivos originais não são tocados: o painel do
// projeto e o pôster ampliado continuam usando o original, e o robô do
// LinkedIn lê os originais pelo mesmo caminho.
//
// Roda sozinho antes de cada build (npm run build). Só refaz a miniatura quando
// o original muda (compara o hash). Saída:
//   public/_min/...            as miniaturas
//   src/lib/miniaturas.json    original -> { src, w, h, hash }

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const raiz = process.cwd();
const pub = path.join(raiz, 'public');
const saidaMapa = path.join(raiz, 'src/lib/miniaturas.json');
const LARGURA = 1000;
const QUALIDADE = 74;

// Quais imagens ganham miniatura.
const PASTAS = ['PARALLAX POSTERS', 'POSTERS CAROUSEL', 'ia'];
const AVULSAS = ['/joaomarcelo-profile.jpg'];
const CAPAS_EM = 'src/components/ProjectsShowcase.tsx'; // campos img: '...'

const ehImagem = (f) => /\.(jpe?g|png|webp)$/i.test(f);

function fontes() {
  const lista = new Set(AVULSAS);
  for (const pasta of PASTAS) {
    for (const nome of fs.readdirSync(path.join(pub, pasta))) {
      if (ehImagem(nome)) lista.add(`/${pasta}/${nome}`);
    }
  }
  const codigo = fs.readFileSync(path.join(raiz, CAPAS_EM), 'utf8');
  for (const [, src] of codigo.matchAll(/\bimg:\s*['"]([^'"]+)['"]/g)) {
    if (ehImagem(src)) lista.add(decodeURI(src.split('?')[0]));
  }
  return [...lista].sort();
}

const antigo = fs.existsSync(saidaMapa) ? JSON.parse(fs.readFileSync(saidaMapa, 'utf8')) : {};
const mapa = {};
let feitas = 0;

for (const rel of fontes()) {
  const origem = path.join(pub, rel);
  if (!fs.existsSync(origem)) {
    console.error(`miniaturas: original não existe: ${rel}`);
    process.exitCode = 1;
    continue;
  }
  const hash = crypto.createHash('sha1').update(fs.readFileSync(origem)).digest('hex').slice(0, 12);
  const relMin = '/_min' + rel.replace(/\.[^.]+$/, '.webp');
  const destino = path.join(pub, relMin);

  if (antigo[rel]?.hash === hash && fs.existsSync(destino)) {
    mapa[rel] = antigo[rel];
    continue;
  }
  fs.mkdirSync(path.dirname(destino), { recursive: true });
  const info = await sharp(origem)
    .rotate()
    .resize({ width: LARGURA, withoutEnlargement: true })
    .webp({ quality: QUALIDADE, effort: 5 })
    .toFile(destino);
  mapa[rel] = { src: encodeURI(relMin), w: info.width, h: info.height, hash };
  feitas++;
}

// Apaga miniaturas que não correspondem mais a nenhum original.
const validas = new Set(Object.values(mapa).map((m) => path.join(pub, decodeURI(m.src))));
const pastaMin = path.join(pub, '_min');
if (fs.existsSync(pastaMin)) {
  (function limpar(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) {
        limpar(p);
        if (fs.readdirSync(p).length === 0) fs.rmdirSync(p);
      } else if (!validas.has(p)) {
        fs.unlinkSync(p);
      }
    }
  })(pastaMin);
}

// Só regrava o mapa se algo mudou (senão o git acusa alteração a cada build).
const novo = JSON.stringify(mapa, null, 1) + '\n';
const atual = fs.existsSync(saidaMapa) ? fs.readFileSync(saidaMapa, 'utf8').replace(/\r\n/g, '\n') : '';
if (novo !== atual) fs.writeFileSync(saidaMapa, novo);
console.log(`miniaturas: ${Object.keys(mapa).length} no mapa, ${feitas} geradas agora`);
