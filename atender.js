// Fase de quem já atende: serviços feitos, mês e quanto do kit já se pagou
(function () {
  const { D, C, h, rs, campo, topo, rotulo, telas, partes, acoes, por, avisar, salvar, app, TELAS, LIMPEZAS, VOLTAS, PODE, atende, situacao, sofa, orcamentos: O } = APP;
  const z = v => C.ler(v) ?? 0, dia = t => new Date(t).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" });
  const COMECO = ["inicio", "lista", "conta", "plano", "treino"];
  let novo = null; // serviço sendo registrado; só entra nos dados ao salvar
  TELAS.push("trabalho", "servico");
  PODE.push(id => id === "servico" && !novo ? (atende() ? "trabalho" : "plano") : atende() ? (COMECO.includes(id) ? "trabalho" : id) : id === "trabalho" ? "lista" : id);
  VOLTAS.servico = () => novo?.orc ? ["proposta", "Proposta"] : atende() ? ["trabalho", "Início"] : ["plano", "Plano"];
  LIMPEZAS.push((x, e) => {
    const valor = v => Number.isFinite(v) && v >= 0 && v < 1e7;
    e.servicos_feitos = (Array.isArray(x?.servicos_feitos) ? x.servicos_feitos : []).filter(s => s && valor(s.recebido) && valor(s.gasto) && Number.isFinite(s.data)).slice(-1000)
      .map(s => ({ data: s.data, nome: typeof s.nome === "string" ? s.nome.slice(0, 60) : "", recebido: s.recebido, gasto: s.gasto, orc: typeof s.orc === "string" ? s.orc.slice(0, 16) : "" }));
    if (e.tela === "servico") e.tela = e.fase === "atender" ? "trabalho" : "plano";
    if (e.fase === "atender" && COMECO.includes(e.tela)) e.tela = "trabalho"; else if (e.fase === "comecar" && e.tela === "trabalho") e.tela = "lista";
  });
  const resumo = () => C.trabalho({ servicos: APP.E.servicos_feitos, kit: z(APP.E.kit), meta: z(APP.E.meta), fixos: z(APP.E.cfg.num.fixos) });

  // ---- Início de quem já atende ----
  telas.trabalho = () => {
    const E = APP.E, feitos = E.servicos_feitos.map((s, i) => ({ ...s, i })).sort((a, b) => b.data - a.data), abertos = E.orcs.filter(o => ["enviada", "fechada"].includes(o.situacao)).sort((a, b) => (b.situacao === "fechada") - (a.situacao === "fechada") || b.data - a.data);
    const linha = s => `<li class="feito-linha"><span><strong>${h(s.nome.trim() || "Serviço")}</strong><small>${dia(s.data)}, entrou ${rs(s.recebido)}</small></span><b>${rs(C.cent(s.recebido - s.gasto))}</b><button class="tenho" data-acao="tirarServico" data-id="${s.i}" aria-label="Tirar ${h(s.nome.trim() || "serviço")} de ${dia(s.data)}">Tirar</button></li>`;
    return `<div id="situa"></div><main>
      <section><h2>Este mês</h2><div id="mes"></div></section>
      <section><h2>Em andamento</h2>${abertos.length ? `<div class="abas">${abertos.map(o => `<button class="aba" data-acao="abrir" data-id="${o.id}"><span><strong>${h(o.cliente.trim() || "Sem nome")}</strong><small>${o.situacao === "fechada" ? "Fechou. Falta fazer o serviço" : `Esperando resposta desde ${dia(o.data)}`}</small></span><b>${rs(O.calcular(o).total)}</b></button>`).join("")}</div>` : `<p class="dica">Nenhuma proposta esperando resposta.</p>`}<div class="botoes"><button class="leve" data-acao="novo">Novo orçamento</button></div></section>
      ${feitos.length ? `<section><h2>Serviços feitos</h2><p class="dica">O valor à direita é o que sobrou.</p><ul class="lista">${feitos.slice(0, 4).map(linha).join("")}</ul>${feitos.length > 4 ? `<details><summary>Ver os outros <b>${feitos.length - 4}</b></summary><ul class="lista">${feitos.slice(4).map(linha).join("")}</ul></details>` : ""}</section>` : ""}
      <section><h2>Suas metas</h2>${rotulo("Quanto custou o seu kit", "Se já pagou tudo ou não quer acompanhar, deixe vazio.", dado("kit"))}${rotulo("Quanto quer que sobre por mês", "Quando o kit estiver pago, o sofá passa a medir esta meta.", dado("meta"))}</section></main>`;
  };
  const dado = k => `<span class="entrada"><span>R$</span><input name="${k}" data-campo="${k}" value="${h(APP.E[k])}" inputmode="decimal" autocomplete="off"></span>`;
  partes.trabalho = () => {
    const E = APP.E, r = resumo(), total = r.alvo === "kit" ? z(E.kit) : z(E.meta), fixos = z(E.cfg.num.fixos);
    const doMes = r.livre > 0 ? `Sobraram ${rs(r.livre)} neste mês` : r.este.n ? "Este mês ainda não cobriu os gastos" : "Nenhum serviço neste mês ainda";
    const [t, p] = r.alvo === "kit" ? (r.tudo.n ? [r.tudo.sobra > 0 ? `${rs(r.tudo.sobra)} do seu kit já voltaram` : "O kit ainda não começou a voltar", `Faltam ${rs(r.falta)}.${r.mais ? ` ${r.mais === 1 ? "Mais 1 serviço" : `Mais ${r.mais} serviços`} como os que você já fez.` : ""}`] : ["Vamos pagar o seu kit", "Registre cada serviço e veja o sofá ficar limpo."])
      : r.alvo === "meta" ? [r.faltaMeta ? doMes : "Meta do mês batida", `${r.pago ? "Seu kit está pago. " : ""}${r.faltaMeta ? `Faltam ${rs(r.faltaMeta)} para a sua meta.` : `Sobraram ${rs(r.livre)}.`}`]
      : [r.pago ? "Seu kit está pago" : r.tudo.n ? doMes : "Seu trabalho em um lugar só", "Defina uma meta para o mês, no fim desta tela."];
    por("situa", topo(t, p, (r.alvo ? sofa("dinheiro", [1, 2, 3, 4].map(k => ({ nome: k === 4 ? (r.alvo === "kit" ? "Pago" : "Meta") : `${k * 25}%`, valor: k === 4 ? rs(Math.round(total)) : campo(Math.round(total * k / 4)), classe: r.parte >= k / 4 ? "cabe" : "" })), r.parte * 4) : "") + `<button class="principal sol" data-acao="registrar">Registrar serviço</button>`));
    const l = (a, b, c = "") => `<tr class="${c}"><td>${a}</td><td>${b}</td></tr>`;
    por("mes", r.este.n ? `<table>${l(r.este.n === 1 ? "1 serviço, entrou" : `${r.este.n} serviços, entrou`, rs(r.este.recebido))}${l("Gastos dos serviços", rs(r.este.gasto))}${fixos ? l("Gastos fixos", rs(fixos)) : ""}${l("Sobra", rs(r.livre), "soma")}</table><p class="dica">${fixos ? "" : "Sem contar gastos fixos. Preencha em Orçar, Meus números. "}${r.passado.n ? `No mês passado: ${r.passado.n === 1 ? "1 serviço" : `${r.passado.n} serviços`} e ${rs(C.cent(r.passado.sobra - fixos))}.` : ""}</p>` : `<p class="dica">Nenhum serviço registrado neste mês.${r.passado.n ? ` No mês passado foram ${r.passado.n}.` : ""}</p>`);
  };

  // ---- Registrar serviço ----
  const caixa = (k, extra = 'inputmode="decimal"', rs = true) => `<span class="entrada">${rs ? "<span>R$</span>" : ""}<input name="${k}" data-s="${k}" value="${h(novo[k])}" ${extra} autocomplete="off"></span>`;
  telas.servico = () => { const primeiro = !APP.E.servicos_feitos.length; return topo(primeiro && !atende() ? "Seu primeiro serviço" : "Serviço feito", novo.orc ? "Os valores vieram da proposta. Corrija se foi diferente." : "Confira o que entrou e o que saiu.") + `<main>
      <section><h2>O dinheiro</h2>${rotulo("Quanto você recebeu?", "", caixa("recebido"))}${rotulo("Quanto gastou para fazer?", "Produto, ida e volta, taxa do cartão e ajudante. Não conte o kit.", caixa("gasto"))}<div id="ficou"></div></section>
      <section><h2>Para lembrar</h2>${rotulo("Cliente ou peça", "Opcional.", caixa("nome", 'maxlength="60"', false))}</section>
      ${primeiro ? `<section><h2>Seu kit</h2>${rotulo("Quanto você gastou para montar?", "O que sobra dos serviços vai pagando este valor. Vazio, não acompanhamos.", dado("kit"))}</section>` : ""}
      <p class="erro" id="erro" role="alert"></p><button class="principal" data-acao="salvarServico">Salvar serviço</button></main>`; };
  partes.servico = () => { const a = C.ler(novo.recebido), b = C.ler(novo.gasto); por("ficou", a !== null && b !== null ? `<p class="${a < b ? "alerta" : "nota"}">${a < b ? `Faltaram <strong>${rs(C.cent(b - a))}</strong>. Reveja o preço antes do próximo.` : `Sobraram <strong>${rs(C.cent(a - b))}</strong>.`}</p>` : ""); };
  app.addEventListener("input", ev => { const k = ev.target.dataset.s; if (k && novo) { novo[k] = ev.target.value; por("erro", ""); partes.servico(); } });

  const situar = acoes.situacao;
  Object.assign(acoes, {
    registrar() {
      const E = APP.E; novo = { recebido: "", gasto: "", nome: "", orc: "" };
      if (!atende()) { // aproveita o que a pessoa já calculou na fase de começar
        const { atual: c } = situacao(), al = c.id === "alugar", p = C.ler(E.preco);
        if (p) { novo.recebido = campo(p); novo.gasto = campo(C.cent(z(E.produto) + z(E.desloc) + p * z(E.taxa) / 100 + (al ? c.maquina.preco / Math.max(1, Math.floor(z(E.clientes))) : 0))); }
        if (!E.kit) { const v = al ? c.outros : c.total; if (v) E.kit = campo(v); }
      }
      acoes.ir("servico");
    },
    // Marcar a proposta como feita leva ao registro, já preenchido
    situacao(id) {
      const o = O.atual(), ja = APP.E.servicos_feitos.some(s => s.orc === o.id);
      if (id === "feita" && !ja) {
        const e = O.problema(o); if (e) return avisar(e);
        const r = O.calcular(o), k = r.custos; novo = { recebido: campo(r.total), gasto: k ? campo(C.cent(k.produto + k.caminho + k.ajudante + k.taxa)) : r.produto ? campo(r.produto) : "", nome: o.cliente.trim(), orc: o.id };
        return acoes.ir("servico");
      }
      if (id !== "feita" && ja) { if (!confirm("Este serviço já está nas suas contas. Tirar de lá e mudar a situação?")) return; APP.E.servicos_feitos = APP.E.servicos_feitos.filter(s => s.orc !== o.id); }
      situar(id);
    },
    salvarServico() {
      const E = APP.E, a = C.ler(novo.recebido), b = C.ler(novo.gasto);
      if (!(a > 0)) return por("erro", "Digite quanto você recebeu."); if (b === null) return por("erro", "Digite quanto gastou. Se não gastou nada, digite 0.");
      const primeiro = !E.servicos_feitos.length, comecando = !atende();
      E.servicos_feitos.push({ data: Date.now(), nome: novo.nome.trim(), recebido: a, gasto: b, orc: novo.orc }); if (novo.orc) situar("feita");
      if (primeiro) E.feitos["plano3-2"] = true; APP.desmarcar("sair"); novo = null; E.fase = "atender"; acoes.ir("trabalho");
      avisar(comecando ? "Primeiro serviço feito! Esta é a sua nova tela" : "Serviço registrado");
    },
    tirarServico(i) { if (confirm("Tirar este serviço das suas contas?")) { APP.E.servicos_feitos.splice(+i, 1); salvar(); APP.mostrar(); } }
  });
})();
