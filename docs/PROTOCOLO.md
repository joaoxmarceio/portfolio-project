# Protocolo de qualidade do site

Serve para não cair num loop de achar problema, corrigir e achar outro. A ideia é ter metas fixas, um portão automático e no máximo uma rodada de auditoria por vez.

## 1. Metas (linha de base de 01/12/2026)

Medidas com `scripts/medir-home.js` na home, sem rolar, aba sem cache.

| Medida | Antes | Depois | Meta |
|---|---|---|---|
| Peso baixado ao abrir (desktop 1024 px) | 26,9 MB | 2,7 MB | até 4 MB |
| Peso baixado ao abrir (celular 375 px) | 26,9 MB | 1,4 MB | até 3 MB |
| Pedidos ao abrir | 55 | 30 | até 40 |
| Imagens pré-carregadas | 39 | 9 (só a primeira tela) | só a primeira tela |
| Pasta `public` (cópia em cada deploy) | 625 MB | 108 MB | até 150 MB |

Os números "depois" foram medidos no build local (`out/`), sem compressão. No ar, com a compressão da Vercel, ficam menores.

## 2. Portão automático (não depende de lembrar)

`npm run build` roda antes, sozinho:

1. `scripts/miniaturas.mjs`: gera a versão leve (WebP, 1000 px) das imagens de grade: capas dos projetos, pôsteres e foto do Sobre. O original continua no lugar, para o painel do projeto, o pôster ampliado e o robô do LinkedIn.
2. `scripts/checar.mjs`: barra o build se:
   - o código citar um arquivo que não existe em `public` (com a grafia exata, porque a Vercel diferencia maiúsculas);
   - houver arquivo em `public` que o site não usa;
   - `public` passar de 150 MB ou um arquivo passar de 8 MB;
   - uma `<img>` fora da primeira tela estiver sem `loading="lazy"`;
   - faltar título, descrição, canônico, dados estruturados, `robots`, `sitemap` ou o ícone do iPhone;
   - o banco do robô do LinkedIn citar uma imagem que saiu de `public` (só no PC do João).

Se o build parar, corrija a causa. Não afrouxe um limite sem OK do João.

## 3. Rodada de auditoria

- No máximo uma por mês, ou depois de uma mudança grande no site.
- Sempre o mesmo método: `scripts/medir-home.js` no site no ar e PageSpeed, se a cota do Google deixar.
- A rodada tem três passos: medir, corrigir só o que estourou uma meta, medir de novo do mesmo jeito. Depois ela fecha.
- Achado novo que não estoura meta não entra na rodada. Vai para a lista de pendências abaixo e espera a próxima.
- Só se corrige na mesma rodada o que a própria correção quebrou.

## 4. Como usar no dia a dia

- Imagem nova: coloque em `public`, cite no código e rode `npm run build`. A miniatura sai sozinha se a imagem for de grade.
- Original em alta, PDF ou versão antiga que o site não mostra: vai para `arquivo-originais/`, que fica fora do deploy.
- Título, descrição e textos do site: decisão do João. A checagem só confere se existem.

## 5. Pendências (fora das metas, para a próxima rodada)

- Painel da Vercel: ligar Speed Insights e definir a retenção de deploys de prévia (João).
- Apagar branches antigas já mescladas ou paradas: `redesign`, `redesign-v2`, `teste-colagem`, `projeto-baluarte`, `secao-ia`, `secao-ia-diagramas`, `fix-proj` (com OK do João).
- A imagem da primeira tela (`figma-3dman-transparent.png`, 786 KB) é a mais pesada da abertura. Só muda com OK, porque a primeira tela não muda.
- Uma página por projeto, para cada um aparecer no Google. É mudança grande, ainda não decidida.
