// Guarda o que a pessoa comprou, separado dos dados dela: "Apagar tudo" e cópias não mexem nas compras
(function () {
  const V = VERSOES, { telas, acoes, mostrar, avisar } = APP, CHAVE = "sofa-na-conta-compras";
  let compras = []; try { compras = V.arrumar(JSON.parse(localStorage.getItem(CHAVE))); } catch { }
  const guardar = l => { compras = V.arrumar(l); try { localStorage.setItem(CHAVE, JSON.stringify(compras)); } catch { } };
  const novas = V.doEndereco(location.search);
  if (novas.length) { guardar([...compras, ...novas]); history.replaceState(null, "", location.pathname + location.hash); addEventListener("load", () => avisar("Sua compra foi liberada neste aparelho")); }
  APP.comprou = parte => V.tem(compras, parte);

  const mais = telas.mais;
  telas.mais = () => {
    const linhas = ["principal", ...compras].map(p => { const l = V.produtos[p].partes.filter(x => V.partes[x].pronta || V.teste); return `<li><strong>${V.produtos[p].nome}</strong>${p === "principal" ? `<p class="dica">Kit, conta, plano, orçamentos, propostas e mensagens.</p>` : l.map(x => `<p class="dica">${V.partes[x].nome}${V.partes[x].pronta ? "" : " (ainda não construído)"}</p>`).join("")}</li>`; }).join("");
    const seletor = V.teste ? `<h3 class="ver-como">Só para teste: ver como quem comprou</h3><div class="fichas">${V.extras.map(p => `<button class="ficha" data-acao="simular" data-id="${p}" aria-pressed="${compras.includes(p)}">${V.produtos[p].nome}</button>`).join("")}</div>` : "";
    return mais().replace("</section></main>", `</section><section><h2>Sua compra</h2><ul class="lista">${linhas}</ul>${seletor}</section></main>`);
  };
  acoes.simular = p => { if (!V.teste) return; guardar(compras.includes(p) ? compras.filter(x => x !== p) : [...compras.filter(x => !(p === "textos" && x === "profissional")), p]); mostrar(); };
})();
