// Medição da home, sempre com o mesmo método (docs/PROTOCOLO.md).
// Abra o site numa aba nova (sem cache), sem rolar a página, e cole no console.
// Resultado: peso baixado e pedidos nos primeiros 6 segundos, imagens pré-carregadas e maiores arquivos.
(async () => {
  await new Promise((r) => setTimeout(r, 6000));
  const res = performance.getEntriesByType('resource');
  const tam = (r) => r.transferSize || r.encodedBodySize || 0;
  const total = res.reduce((s, r) => s + tam(r), 0);
  const maiores = res
    .map((r) => ({ arquivo: decodeURIComponent(r.name.split('/').slice(-2).join('/')), kb: Math.round(tam(r) / 1024) }))
    .sort((a, b) => b.kb - a.kb)
    .slice(0, 8);
  const preload = document.querySelectorAll('link[rel="preload"][as="image"]').length;
  const resultado = {
    pesoMB: +(total / 1048576).toFixed(1),
    pedidos: res.length,
    imagensPreCarregadas: preload,
    maiorArquivoKB: maiores[0]?.kb ?? 0,
    maiores,
  };
  console.table(maiores);
  console.log(resultado);
  return resultado;
})();
