// Miniaturas geradas por scripts/miniaturas.mjs. Se uma imagem não tiver
// miniatura, devolve o original, então nada quebra.
import mapa from './miniaturas.json';

type Miniatura = { src: string; w: number; h: number };
const m = mapa as Record<string, Miniatura>;

function chave(src: string) {
  try {
    return decodeURI(src.split('?')[0]);
  } catch {
    return src;
  }
}

export function miniatura(src?: string | null): Miniatura | null {
  return src ? m[chave(src)] ?? null : null;
}

/** Atributos de <img> para a versão leve: src, width e height. */
export function imgLeve(src: string) {
  const t = miniatura(src);
  return t ? { src: t.src, width: t.w, height: t.h } : { src };
}

/** Nome legível a partir do arquivo: "/PARALLAX%20POSTERS/OLD%20SAYING.jpg" -> "OLD SAYING". */
export function nomeDoArquivo(src: string) {
  const base = chave(src).split('/').pop() ?? '';
  return base.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
}

/** Só o endereço da versão leve (ou o original, se não houver). */
export function min(src?: string | null): string | undefined {
  if (!src) return undefined;
  return miniatura(src)?.src ?? src;
}
