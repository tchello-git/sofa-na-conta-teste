// Parte 2: números, preços, avaliação, proposta e treino
(function () {
  const { D, C, app, h, rs, campo, topo, rotulo, telas, partes, acoes, por, avisar, salvar, mostrar, copiarTexto, TELAS, LIMPEZAS, VOLTAS, ICONE, PODE, atende } = APP;
  const PECA = Object.fromEntries(D.pecas), ACR = Object.fromEntries(D.acrescimos.map(([i, n, m]) => [i, { nome: n, motivo: m }]));
  const GRUPOS = [["Sofá", ["sofa2", "sofa3", "sofa4", "retratil"]], ["Poltrona e cadeira", ["poltrona", "cadeira"]], ["Colchão", ["solteiro", "casal", "queen", "king"]], ["No mesmo ambiente", ["tapete"]]];
  const curta = t => { const c = t.replace(/^(Sofá|Colchão) (de )?/, ""); return c[0].toUpperCase() + c.slice(1); };
  const SITUACAO = { rascunho: "Rascunho", enviada: "Enviada", fechada: "Fechada", perdida: "Não fechou", feita: "Serviço feito" };
  const NUM = ["fixos", "servicos", "hora", "km", "ajudante", "taxa", "sobra"], REGRA = ["kmPreco", "kmGratis", "minimo"], VAL = ["preco", "horas", "produto"];
  TELAS.push("orcar", "numeros", "precos", "avaliar", "preco", "proposta", "treino");
  PODE.push(id => (id === "avaliar" && !orc()) || (["preco", "proposta"].includes(id) && (treino || !orc())) ? "orcar" : id);
  const orcs = ["orcar", "Orçamentos"];
  Object.assign(VOLTAS, { numeros: () => orcs, precos: () => atende() ? null : orcs, treino: () => orcs, avaliar: () => treino ? ["treino", "Pedidos de treino"] : orcs, preco: () => ["avaliar", "Avaliação"], proposta: () => ["preco", "Preço e sobra"] });
  const passos = n => `<ol class="passos">${["Avaliar", "Preço", "Proposta"].map((t, i) => `<li class="${i < n ? "feito" : ""}" ${i === n ? 'aria-current="step"' : ""}>${t}</li>`).join("")}</ol>`;
  let treino = null; // { caso, orc, visto }: não é salvo, é só exercício

  // ---- Dados: só entra o que a ferramenta conhece ----
  const txt = (v, max = 20) => typeof v === "string" ? v.slice(0, max) : "";
  const pega = (x, chaves, max) => Object.fromEntries(chaves.map(k => [k, txt(x?.[k], max)]));
  function limparCfg(x) {
    const c = { num: pega(x?.num, NUM), regra: pega(x?.regra, REGRA), pecas: {}, acr: {}, telefone: txt(x?.telefone, 30), incluido: txt(x?.incluido, 400), cuidados: txt(x?.cuidados, 400) };
    for (const [i] of D.pecas) c.pecas[i] = pega(x?.pecas?.[i], [...VAL, "minimo"]);
    for (const [i, , m] of D.acrescimos) c.acr[i] = { valor: txt(x?.acr?.[i]?.valor), motivo: typeof x?.acr?.[i]?.motivo === "string" ? x.acr[i].motivo.slice(0, 120) : m };
    return c;
  }
  function limparOrc(x) {
    const o = { id: typeof x?.id === "string" && /^[a-z0-9]{1,16}$/.test(x.id) ? x.id : novoId(), criado: Number.isFinite(x?.criado) ? x.criado : Date.now(), situacao: Object.hasOwn(SITUACAO, x?.situacao) ? x.situacao : "rascunho",
      cliente: txt(x?.cliente, 60), bairro: txt(x?.bairro, 60), km: txt(x?.km), horas: txt(x?.horas), produto: txt(x?.produto), desconto: txt(x?.desconto), validade: txt(x?.validade, 3) || "10",
      etiqueta: typeof x?.etiqueta === "boolean" ? x.etiqueta : null, acr: {}, pecas: [] };
    for (const [i] of D.acrescimos) if (typeof x?.acr?.[i] === "string") o.acr[i] = txt(x.acr[i]);
    for (const p of Array.isArray(x?.pecas) ? x.pecas.slice(0, 30) : []) if (p && (Object.hasOwn(PECA, p.tipo) || p.tipo === "livre"))
      o.pecas.push({ tipo: p.tipo, qtd: Math.min(99, Math.max(1, Math.floor(p.qtd) || 1)), ...pega(p, [...VAL, "minimo", "larg", "comp"]), nome: txt(p.nome, 60), material: D.materiais.some(m => m[0] === p.material) ? p.material : "" });
    if (o.situacao !== "rascunho") { o.cfg = limparCfg(x.cfg || {}); o.data = Number.isFinite(x.data) ? x.data : o.criado; }
    return o;
  }
  const novoId = () => Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  LIMPEZAS.push((x, e) => {
    e.cfg = limparCfg(x?.cfg);
    e.orcs = (Array.isArray(x?.orcs) ? x.orcs : []).slice(0, 300).map(limparOrc);
    const vistos = new Set(); for (const o of e.orcs) { while (vistos.has(o.id)) o.id = novoId(); vistos.add(o.id); }
    e.orc = e.orcs.some(o => o.id === x?.orc) ? x.orc : "";
    if (["avaliar", "preco", "proposta"].includes(e.tela) && !e.orc) e.tela = "orcar";
  });

  APP.orcamentos = { calcular: o => calcular(o), problema: o => problema(o), atual: () => orc(), numeros: c => numeros(c), SITUACAO };
  const n = v => C.ler(v), z = v => n(v) ?? 0;
  const orc = () => treino ? treino.orc : APP.E.orcs.find(o => o.id === APP.E.orc);
  // Depois de enviada, a proposta guarda os preços daquele dia
  const cfgDe = o => o.situacao === "rascunho" ? APP.E.cfg : o.cfg;
  function numeros(cfg) {
    const v = Object.fromEntries(NUM.map(k => [k, n(cfg.num[k])]));
    if (["fixos", "hora", "km", "taxa", "sobra"].some(k => v[k] === null) || !(v.servicos >= 1)) return null;
    return { ...v, ajudante: v.ajudante || 0 };
  }
  const m2 = p => { const a = n(p.larg), b = n(p.comp); return a && b ? C.cent(a * b) : 0; };
  const tempo = p => p.tipo === "tapete" ? z(p.horas) / 60 : z(p.horas); // tapete é em minutos por m²
  const nomePeca = p => p.tipo === "livre" ? p.nome.trim() || "Outra peça" : PECA[p.tipo];
  function calcular(o) {
    const cfg = cfgDe(o);
    return C.orcamento({
      pecas: o.pecas.map(p => ({ nome: p.tipo === "tapete" ? `Tapete de ${campo(z(p.larg))} × ${campo(z(p.comp))} m` : nomePeca(p), qtd: p.qtd, preco: z(p.preco), horas: tempo(p), produto: z(p.produto),
        ...(p.tipo === "tapete" ? { m2: m2(p), minimo: z(p.minimo) } : {}) })),
      acrescimos: Object.keys(o.acr).map(i => ({ nome: ACR[i].nome, motivo: cfg.acr[i].motivo.trim(), valor: z(o.acr[i]) })),
      km: z(o.km), regra: { kmPreco: z(cfg.regra.kmPreco), kmGratis: z(cfg.regra.kmGratis), minimo: z(cfg.regra.minimo) },
      num: numeros(cfg), desconto: z(o.desconto), horas: n(o.horas), produto: n(o.produto)
    });
  }
  function problema(o) {
    if (!o.pecas.length) return "Escolha pelo menos uma peça.";
    for (const p of o.pecas) {
      if (p.tipo === "tapete" && !m2(p)) return "Preencha a largura e o comprimento do tapete.";
      if (!(z(p.preco) > 0)) return `Falta o preço de ${nomePeca(p)}.`;
    }
    for (const i in o.acr) if (n(o.acr[i]) === null) return `Falta o valor de ${ACR[i].nome}. Se não vai cobrar, digite 0.`;
    if (n(o.km) === null) return "Preencha a distância de ida e volta. Se for no mesmo lugar, digite 0.";
    return "";
  }

  // ---- Peças de tela. data-c é o caminho do dado: "cfg.num.hora" ou "orc.km" ----
  const alvo = c => { const [raiz, ...r] = c.split("."); let o = raiz === "cfg" ? APP.E.cfg : raiz === "nome" ? APP.E : orc(); const k = raiz === "nome" ? "nome" : r.pop(); for (const p of r) o = o?.[p]; return [o, k]; };
  const valor = c => { const [o, k] = alvo(c); return h(o?.[k] ?? ""); };
  const cx = (c, antes, extra = 'inputmode="decimal"') => `<span class="entrada">${antes === "R$" ? "<span>R$</span>" : ""}<input name="${c}" data-c="${c}" value="${valor(c)}" ${extra} autocomplete="off">${antes && antes !== "R$" ? `<span>${antes}</span>` : ""}</span>`;
  const texto = (c, ex) => `<textarea class="area" data-c="${c}" rows="3" maxlength="400" placeholder="${ex}">${valor(c)}</textarea>`;
  const duas = (...c) => `<div class="duas">${c.join("")}</div>`;
  const botao = (acao, id, t, cl = "leve") => `<button class="${cl}" data-acao="${acao}" ${id !== "" ? `data-id="${id}"` : ""}>${t}</button>`;
  const ficha = (acao, id, t, on) => `<button class="ficha" data-acao="${acao}" data-id="${id}" aria-pressed="${on}">${t}</button>`;

  telas.orcar = () => {
    treino = null; const E = APP.E, ok = numeros(E.cfg), temPreco = Object.values(E.cfg.pecas).some(p => z(p.preco) > 0);
    const pronto = ok && temPreco, linha = (id, t, p, e) => `<button class="aba" data-acao="ir" data-id="${id}"><span><strong>${t}</strong><small>${p}</small></span><span class="estado">${e}</span></button>`;
    return topo(pronto ? "Saiba quanto sobra antes de dar o preço" : "Prepare uma vez, orce em minutos", pronto ? "Avalie as fotos, confira a sobra e mande a proposta." : "Primeiro os seus custos, depois os seus preços. Cada orçamento sai deles.") + `<main>
      ${pronto ? `${botao("novo", "", "Novo orçamento", "principal")}` : ""}
      ${E.orcs.length ? `<section><h2>Orçamentos salvos</h2><div class="abas">${[...E.orcs].sort((a, b) => b.criado - a.criado).map(o => `<button class="aba" data-acao="abrir" data-id="${o.id}"><span><strong>${h(o.cliente.trim() || "Sem nome")}</strong><small>${SITUACAO[o.situacao]}, ${new Date(o.data || o.criado).toLocaleDateString("pt-BR")}</small></span><b>${rs(calcular(o).total)}</b></button>`).join("")}</div></section>` : ""}
      <section><h2>${pronto ? "Sua base" : "Comece por aqui"}</h2><div class="abas">${linha("numeros", "1. Meus números", "Quanto custa sair de casa", ok ? "✓ Pronto" : "Preencher")}${linha("precos", "2. Meus preços", "Peças, acréscimos e deslocamento", temPreco ? "✓ Pronto" : "Preencher")}</div>
      ${pronto ? "" : botao("ir", ok ? "precos" : "numeros", ok ? "Preencher meus preços" : "Preencher meus números", "principal") + botao("novo", "", "Pular e orçar agora", "leve cheio")}</section>
      ${atende() ? "" : `<section><h2>Ainda sem cliente?</h2><p class="dica">Treine com 3 pedidos fictícios e veja o que você esqueceria de cobrar.</p><div class="botoes">${botao("ir", "treino", "Começar o treino")}</div></section>`}</main>`;
  };

  telas.numeros = () => topo("Quanto custa você sair de casa?", "Só você vê estes números.") + `<main>
    <section><h2>No mês</h2>${rotulo("Gastos fixos do mês", "Celular, anúncio, MEI e outros. Se não tem, digite 0.", cx("cfg.num.fixos", "R$"))}
    ${rotulo("Serviços por mês", "Uma média. Se está começando, use um número baixo.", cx("cfg.num.servicos", ""))}<div id="fixo"></div></section>
    <section><h2>Em cada serviço</h2>${rotulo("Valor da sua hora", "Quanto você quer receber por hora trabalhada.", cx("cfg.num.hora", "R$"))}
    ${rotulo("Custo por km rodado", "Preço do litro dividido pelos km que faz por litro, mais uma reserva para manutenção.", cx("cfg.num.km", "R$"))}
    <details><summary>Calcular meu custo por km</summary>${duas(rotulo("Preço do litro", "", `<span class="entrada"><span>R$</span><input id="litro" inputmode="decimal"></span>`), rotulo("Km por litro", "", `<span class="entrada"><input id="faz" inputmode="decimal"></span>`))}
      ${rotulo("Manutenção por km", "Se não sabe, deixe vazio.", `<span class="entrada"><span>R$</span><input id="manut" inputmode="decimal"></span>`)}<div class="botoes">${botao("calcKm", "", "Usar este custo")}</div></details>
    ${rotulo("Ajudante, por serviço", "Deixe vazio se trabalha sem ajudante.", cx("cfg.num.ajudante", "R$"))}
    ${duas(rotulo("Taxa do cartão", "", cx("cfg.num.taxa", "%")), rotulo("Sobra desejada", "", cx("cfg.num.sobra", "%")))}
    <p class="dica">A sobra é o que fica depois de pagar tudo, inclusive a sua hora.</p></section>
    ${botao("ir", "precos", "Continuar para os preços", "principal")}</main>`;
  partes.numeros = () => { const f = z(APP.E.cfg.num.fixos), s = z(APP.E.cfg.num.servicos); por("fixo", f && s >= 1 ? `<p class="nota">Cada serviço já começa custando <strong>${rs(C.cent(f / s))}</strong> de gastos fixos.</p>` : ""); };

  telas.precos = () => topo("Seu preço, do seu jeito", "Comece pelas 3 peças que você mais atende.") + `<main>
    <section><h2>Peças</h2>${D.pecas.map(([i, t]) => { const c = `cfg.pecas.${i}.`, tap = i === "tapete", un = tap ? " por m²" : ""; return `<details data-peca="${i}"><summary><span>${t}${un}</span><b id="ps-${i}"></b></summary>
      ${duas(rotulo(`Tempo${un}`, "", cx(c + "horas", tap ? "min" : "horas")), rotulo(`Produto${un}`, "", cx(c + "produto", "R$")))}
      ${rotulo(`Seu preço${un}`, "", cx(c + "preco", "R$"))}${tap ? rotulo("Valor mínimo por tapete", "Para tapete pequeno não dar prejuízo.", cx(c + "minimo", "R$")) : ""}
      <div class="botoes">${botao("sugerir", i, "Calcular pelo meu custo")}</div></details>`; }).join("")}
      <p class="dica" style="margin-top:12px">Cortina ou outra peça? Adicione direto no orçamento, em “Outra peça”.</p></section>
    <section><h2>Acréscimos</h2><p class="dica">Quanto cobra a mais. O motivo aparece na proposta.</p>${D.acrescimos.map(([i, t]) => `<details><summary><span>${t}</span><b id="as-${i}"></b></summary>${rotulo("Valor", "", cx(`cfg.acr.${i}.valor`, "R$"))}${rotulo("Motivo para o cliente", "", cx(`cfg.acr.${i}.motivo`, "", 'maxlength="120"'))}</details>`).join("")}</section>
    <section><h2>Deslocamento e mínimo</h2>${duas(rotulo("Cobro por km", "", cx("cfg.regra.kmPreco", "R$")), rotulo("Km sem cobrança", "", cx("cfg.regra.kmGratis", "")))}${rotulo("Valor mínimo do atendimento", "Se o total ficar abaixo, a diferença entra na proposta.", cx("cfg.regra.minimo", "R$"))}</section>
    <section><h2>Textos da proposta</h2>${rotulo("Seu nome", "", cx("nome", "", 'maxlength="40" autocomplete="given-name"'))}${rotulo("Seu telefone", "", cx("cfg.telefone", "", 'type="tel" autocomplete="tel" maxlength="30"'))}
      ${rotulo("O que está incluído", "Escreva só o que você faz mesmo.", texto("cfg.incluido", "Ex.: aspiração e limpeza com extratora"))}${rotulo("Cuidados depois do serviço", "", texto("cfg.cuidados", "Ex.: tempo de secagem que você orienta"))}</section>
    ${botao("novo", "", "Fazer um orçamento", "principal")}</main>`;
  partes.precos = () => {
    for (const [i] of D.pecas) { const p = z(APP.E.cfg.pecas[i].preco); por("ps-" + i, p ? rs(p) : ""); }
    for (const [i] of D.acrescimos) { const v = n(APP.E.cfg.acr[i].valor); por("as-" + i, v ? rs(v) : ""); }
  };

  telas.avaliar = () => {
    const o = orc(), T = treino, usadas = o.pecas, c = T && D.casos[T.caso];
    return (T ? "" : passos(0)) + topo(T ? `Treino ${T.caso + 1} de ${D.casos.length}: ${c.nome}` : "Como está o estofado?", T ? "Leia o pedido e marque tudo o que entra no preço." : "Marque o que você viu nas fotos.") + `<main>
      ${T ? `<p class="balao">${c.fala}</p>` : `<section><h2>Para quem</h2>${duas(rotulo("Cliente", "", cx("orc.cliente", "", 'maxlength="60"')), rotulo("Bairro", "", cx("orc.bairro", "", 'maxlength="60"')))}</section>`}
      <section><h2>Peças</h2><div data-h="cartoes">${usadas.map((p, i) => cartao(p, i, T)).join("")}</div>
        ${GRUPOS.map(([g, ids]) => `<p class="grupo">${g}</p><div class="fichas">${ids.map(i => `<button class="ficha" data-acao="addPeca" data-id="${i}" aria-label="Adicionar ${PECA[i]}">+ ${curta(PECA[i])}</button>`).join("")}${ids.includes("tapete") && !T ? botao("addPeca", "livre", "+ Outra peça", "ficha") : ""}</div>`).join("")}
        <div data-h="tapete">${!T && usadas.length && !usadas.some(p => p.tipo === "tapete") ? `<p class="nota">Tem tapete no mesmo ambiente? Aproveite a visita: o deslocamento você já pagou.</p>` : ""}</div></section>
      <section><h2>O que dá mais trabalho?</h2><div class="fichas">${D.acrescimos.map(([i, t]) => ficha("acr", i, t, i in o.acr)).join("")}</div>
        <div data-h="acr">${T ? "" : Object.keys(o.acr).map(i => rotulo(`${ACR[i].nome}: quanto a mais?`, "", cx(`orc.acr.${i}`, "R$"))).join("")}</div></section>
      <section><h2>Deslocamento e tecido</h2>${rotulo("Distância de ida e volta", T ? "O cliente diz só a ida." : "", cx("orc.km", "km"))}
        <p class="sub">Você viu a etiqueta do tecido?</p><div class="fichas">${ficha("etiqueta", "sim", "Sim", o.etiqueta === true)}${ficha("etiqueta", "nao", "Não", o.etiqueta === false)}</div>
        <div data-h="etiqueta">${o.etiqueta === false && !T ? `<p class="alerta">A proposta vai dizer que o valor depende da avaliação no local.</p>` : ""}</div></section>
      ${T ? "" : `<section><details><summary>Ajustar tempo e produto</summary><p class="dica">Vazio: usamos a soma das peças.</p>${duas(rotulo("Tempo total", "", cx("orc.horas", "horas")), rotulo("Produto total", "", cx("orc.produto", "R$")))}</details></section>`}
      <p class="erro" id="erro" role="alert"></p>${T ? botao("corrigir", "", "Conferir", "principal") : botao("verPreco", "", "Ver preço e sobra", "principal")}</main>`;
  };
  function cartao(p, i, T) {
    const c = `orc.pecas.${i}.`, tap = p.tipo === "tapete", delicado = tap && p.material && p.material !== "sintetico";
    return `<div class="cartao"><div class="linha"><strong>${h(p.tipo === "livre" ? "Outra peça" : nomePeca(p))}</strong><button class="tenho" data-acao="tiraPeca" data-id="${i}" aria-label="Tirar ${h(nomePeca(p))}">Tirar</button></div>
      <div class="conta-qtd"><button data-acao="menos" data-id="${i}" aria-label="Diminuir quantidade">−</button><b>${p.qtd}</b><button data-acao="mais1" data-id="${i}" aria-label="Aumentar quantidade">+</button></div>
      ${T ? "" : `${p.tipo === "livre" ? rotulo("O que é?", "", cx(c + "nome", "", 'maxlength="60" placeholder="Ex.: cortina da sala"')) : ""}
      ${tap ? duas(rotulo("Largura", "", cx(c + "larg", "m")), rotulo("Comprimento", "", cx(c + "comp", "m"))) + `<p class="sub">Material</p><div class="fichas">${D.materiais.map(([m, t]) => ficha("material", `${i}.${m}`, t, p.material === m)).join("")}</div>` + (delicado ? `<p class="alerta">Peça delicada. Só aceite se tiver experiência com esse material.</p>` : "") : ""}
      ${rotulo(`Preço${tap ? " por m²" : p.qtd > 1 ? " de cada" : ""}`, "", cx(c + "preco", "R$"))}
      ${p.tipo === "livre" ? duas(rotulo("Tempo", "", cx(c + "horas", "horas")), rotulo("Produto", "", cx(c + "produto", "R$"))) : ""}`}</div>`;
  }

  telas.preco = () => `<div id="veredito"></div><main><section><div id="detalhe"></div></section>
    <section><h2>E se pedir desconto?</h2>${rotulo("Desconto", "Digite e veja quanto a sobra cai.", cx("orc.desconto", "R$"))}<div id="efeito"></div></section>${botao("ir", "proposta", "Montar a proposta", "principal")}<div id="mini" aria-hidden="true" hidden></div></main>`;
  partes.preco = () => {
    const o = orc(), r = calcular(o), aviso = passos(1) + `<div class="privado">${ICONE.cadeado}Só para você. Não mostre ao cliente</div>`;
    por("mini", r.custos ? `<p><span>${r.sobra < 0 ? "Falta" : "Sobra"}</span><b>${rs(Math.abs(r.sobra))}</b></p>` : "");
    if (!r.custos) { por("veredito", aviso + topo(rs(r.total), "Preencha Meus números para saber quanto sobra.")); por("detalhe", botao("ir", "numeros", "Preencher meus números")); por("efeito", ""); return; }
    const frase = { verde: "Este preço cobre tudo e deixa a sobra que você quer.", amarelo: "Cobre os custos, mas sobra menos do que você definiu.", vermelho: "Neste preço você paga para trabalhar." }[r.sinal];
    por("veredito", aviso + `<header class="topo ${r.sinal}"><h1 tabindex="-1"><span class="numero valor">${rs(r.total)}</span> ${r.sobra < 0 ? `Faltam ${rs(-r.sobra)}` : `Sobram ${rs(r.sobra)}`}</h1><p>${frase}</p></header>`);
    const k = r.custos;
    por("detalhe", `<table><caption>Seus custos</caption>${[["Produto", k.produto], ["Ida e volta", k.caminho], ["Gastos fixos", k.fixo], ["Ajudante", k.ajudante], [`Seu tempo, ${campo(C.cent(r.horas))} h`, k.tempo], ["Taxa do cartão", k.taxa]].filter(l => l[1]).map(l => `<tr><td>${l[0]}</td><td>${rs(l[1])}</td></tr>`).join("")}<tr class="soma"><td>Total dos custos</td><td>${rs(r.custo)}</td></tr></table>
      ${r.empata ? `<p class="nota">Abaixo de <strong>${rs(r.empata)}</strong> você tem prejuízo.</p>` : ""}
      ${[["horas", "tempo"], ["produto", "gasto com produto"]].map(([k, t]) => { const f = n(o[k]) === null ? o.pecas.filter(p => !z(p[k])).map(p => h(nomePeca(p))) : []; return f.length ? `<p class="alerta">Falta o ${t} de: ${[...new Set(f)].join(", ")}. A sobra real é menor. Volte na Avaliação e preencha “Ajustar tempo e produto”.</p>` : ""; }).join("")}
      ${z(o.km) && !r.deslocamento ? `<p class="alerta">O deslocamento não aparece no preço. Confira em Meus preços se você quer cobrar.</p>` : ""}`);
    const sem = calcular({ ...o, desconto: "" }); por("efeito", z(o.desconto) ? `<p class="dica">Sem desconto, sobrariam ${rs(sem.sobra)}.</p>` : "");
  };

  // ---- Proposta: mostra preço, nunca custo ----
  function conteudo(o) {
    const cfg = cfgDe(o), r = calcular(o), dia = new Date(o.data || Date.now()), fim = new Date(dia), dias = Math.min(365, Math.max(1, Math.floor(z(o.validade)) || 10)); fim.setDate(fim.getDate() + dias);
    const blocos = [["valores", "Valor", r.linhas.map(l => ({ nome: (l.qtd > 1 ? l.qtd + " × " : "") + l.nome + (l.tipo === "deslocamento" && o.bairro.trim() ? ` até ${o.bairro.trim()}` : ""), valor: l.valor < 0 ? "− " + rs(-l.valor) : rs(l.valor), motivo: l.motivo }))]];
    if (cfg.incluido.trim()) blocos.unshift(["texto", "O que está incluído", cfg.incluido.trim()]);
    blocos.push(["texto", "Combinado antes", (o.etiqueta === true ? "" : "Ainda não vi a etiqueta do tecido, então o valor depende da avaliação no local. ") + D.combinado]);
    if (cfg.cuidados.trim()) blocos.push(["texto", "Cuidados depois", cfg.cuidados.trim()]);
    return { titulo: o.cliente.trim() ? `Proposta para ${o.cliente.trim()}` : "Proposta", quem: [APP.E.nome.trim(), cfg.telefone.trim(), dia.toLocaleDateString("pt-BR")].filter(Boolean).join(" · "), blocos, total: rs(r.total), validade: `Válida até ${fim.toLocaleDateString("pt-BR")}` };
  }
  // Serve à proposta e aos documentos do Kit. Blocos: "texto", "valores" e "assinatura"
  const emTexto = p => [`*${p.titulo}*`, p.quem, ...p.blocos.map(([t, nome, x]) => t === "assinatura" ? `\n${x.nome}` : `\n*${nome}*\n` + (t === "texto" ? x : x.map(l => `${l.nome}: ${l.valor}${l.motivo ? `\n_${l.motivo}_` : ""}`).join("\n") + (p.total ? `\n*Total: ${p.total}*` : ""))), ...(p.validade ? [`\n${p.validade}`] : [])].join("\n");
  const papel = p => `<article class="papel"><header><h2>${h(p.titulo)}</h2><p>${h(p.quem)}</p></header>${p.blocos.map(([t, nome, x]) => t === "assinatura" ? `<div class="assina"><svg viewBox="0 0 600 200" aria-hidden="true"><path d="${x.traco}"/></svg><p>${h(x.nome)}</p></div>` : `<h3>${nome}</h3>` + (t === "texto" ? `<p class="corrido">${h(x)}</p>` : `<table>${x.map(l => `<tr><td>${h(l.nome)}${l.motivo ? `<br><small>${h(l.motivo)}</small>` : ""}</td><td>${l.valor}</td></tr>`).join("")}${p.total ? `<tr class="soma"><td>Total</td><td>${p.total}</td></tr>` : ""}</table>`)).join("")}${p.validade ? `<p class="dica" style="margin-top:16px">${p.validade}</p>` : ""}</article>`;
  telas.proposta = () => {
    const o = orc(), p = conteudo(o);
    return passos(2) + topo("Proposta pronta para enviar", "O cliente vê o preço e o motivo, nunca os seus custos.", botao("enviar", "", "Enviar imagem", "principal sol")) + `<main>
      ${papel(p)}
      ${APP.E.nome.trim() ? "" : `<p class="alerta">Falta o seu nome. Preencha em Meus preços, nos textos da proposta.</p>`}
      ${botao("copiarProposta", "", "Copiar em texto", "leve cheio")}
      <section><div data-h="validade">${o.situacao === "rascunho" ? rotulo("Validade em dias", "", cx("orc.validade", "", 'inputmode="numeric" maxlength="3"')) : ""}</div>
      <h2>Situação</h2><div class="fichas">${Object.entries(SITUACAO).map(([i, t]) => ficha("situacao", i, t, o.situacao === i)).join("")}</div>
      <div data-h="explica"><p class="dica">${o.situacao === "rascunho" ? "Ao marcar Enviada, os preços desta proposta ficam guardados." : "Esta proposta guarda os preços do dia do envio. Para mudar, volte para Rascunho."}</p></div></section>
      <div class="botoes">${botao("apagarOrc", "", "Apagar orçamento", "leve perigo")}</div></main>`;
  };
  // Desenha a proposta como imagem, sem depender de internet
  function desenhar(p) {
    const L = 1080, M = 72, cv = document.createElement("canvas"), x = cv.getContext("2d"), F = '"Instrument Sans","Segoe UI",Roboto,sans-serif', T = '"National Park","Trebuchet MS",sans-serif';
    const quebrar = (t, larg) => t.split("\n").flatMap(par => { const ls = [""]; for (let w of par.split(/\s+/)) { while (x.measureText(w).width > larg) { let k = w.length; while (k > 1 && x.measureText(w.slice(0, k)).width > larg) k--; ls.push(w.slice(0, k)); w = w.slice(k); } const j = ls.at(-1) ? ls.at(-1) + " " + w : w; if (x.measureText(j).width > larg) ls.push(w); else ls[ls.length - 1] = j; } return ls.filter((l, i) => l || i); });
    function passada(pinta) {
      let y = 0; const linha = (t, fonte, cor, alt, larg = L - 2 * M) => { x.font = `${fonte} ${/^700 (3[8-9]|[4-9])/.test(fonte) ? T : F}`; for (const l of quebrar(t, larg)) { y += alt; if (pinta) { x.fillStyle = cor; x.fillText(l, M, y); } } };
      if (pinta) { x.fillStyle = "#fff"; x.fillRect(0, 0, L, cv.height); x.fillStyle = "#0f4a4c"; x.fillRect(0, 0, L, pinta); x.fillStyle = "#ffe9a81a"; for (const i of [640, 830]) { x.beginPath(); x.moveTo(i + 90, 0); x.lineTo(i + 260, 0); x.lineTo(i + 170, pinta); x.lineTo(i, pinta); x.fill(); } x.fillStyle = "#d8f1ea"; x.fillRect(0, pinta - 18, L, 18); }
      y = 44; linha(p.titulo, "700 62px", "#fff", 70); y += 6; linha(p.quem, "400 32px", "#d3e2df", 46); y += 60; const cab = y;
      for (const [t, nome, v] of p.blocos) {
        if (t === "assinatura") { y += 40; if (pinta && v.traco) { x.save(); x.translate(M, y); x.scale(.9, .9); x.strokeStyle = "#10282b"; x.lineWidth = 5; x.lineCap = x.lineJoin = "round"; x.stroke(new Path2D(v.traco)); x.restore(); } y += 184; if (pinta) { x.fillStyle = "#718986"; x.fillRect(M, y, 540, 2); } linha(v.nome, "400 30px", "#4a6164", 44); continue; }
        y += 34; linha(nome, "700 38px", "#08665c", 48); y += 6;
        if (t === "texto") { linha(v, "400 33px", "#10282b", 46); continue; }
        for (const l of v) {
          const ini = y; linha(l.nome, "400 34px", "#10282b", 50, 660);
          if (pinta) { x.textAlign = "right"; x.font = `700 34px ${F}`; x.fillText(l.valor, L - M, ini + 50); x.textAlign = "left"; }
          if (l.motivo) linha(l.motivo, "400 28px", "#4a6164", 38, 660); y += 14; if (pinta) { x.fillStyle = "#d5dfdd"; x.fillRect(M, y, L - 2 * M, 2); }
        }
        if (!p.total) continue;
        y += 70; if (pinta) { x.fillStyle = "#10282b"; x.font = `700 52px ${T}`; x.fillText("Total", M, y); x.textAlign = "right"; x.fillText(p.total, L - M, y); x.textAlign = "left"; } y += 14;
      }
      if (p.validade) { y += 26; linha(p.validade, "400 32px", "#4a6164", 46); } return [y + 60, cab];
    }
    const [alt, cab] = passada(0); cv.width = L; cv.height = alt; passada(cab); return cv;
  }

  async function enviarImagem(p, arquivo, bt) {
    if (bt.disabled) return; bt.disabled = true; bt.textContent = "Preparando a imagem…";
    const pronto = () => { bt.disabled = false; bt.textContent = "Enviar imagem"; };
    try { await Promise.all(['700 40px "National Park"', '400 40px "Instrument Sans"', '700 40px "Instrument Sans"'].map(f => document.fonts.load(f))); } catch {}
    desenhar(p).toBlob(b => {
      pronto();
      if (!b) return avisar("Não consegui criar a imagem. Use Copiar em texto.");
      compartilhar(b, arquivo);
    }, "image/png");
  }
  async function compartilhar(b, arquivo) {
    const f = new File([b], arquivo, { type: "image/png" });
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === "AbortError") return; } }
    const a = document.createElement("a"), u = URL.createObjectURL(b); a.href = u; a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); avisar("Imagem salva nos downloads");
  }
  APP.documento = { conteudo, papel, emTexto, desenhar, enviar: enviarImagem };

  telas.treino = () => {
    if (treino?.visto) { const T = treino, c = D.casos[T.caso], r = T.visto, fim = T.caso === D.casos.length - 1;
      return topo(r.rever.length ? r.rever.length === 1 ? "Faltou um ponto" : `Faltaram ${r.rever.length} pontos` : "Você pegou tudo", c.licao) + `<main><p class="balao">${c.fala}</p>
        ${r.rever.length ? `<section><h2>Reveja</h2><ul class="lista curta">${r.rever.map(t => `<li>${t}</li>`).join("")}</ul></section>` : ""}
        ${r.certo.length ? `<section><h2>Você acertou</h2><ul class="lista curta">${r.certo.map(t => `<li>${t}</li>`).join("")}</ul></section>` : ""}
        ${r.perguntar.length ? `<p class="nota">Você marcou ${r.perguntar.map(i => ACR[i].nome.toLowerCase()).join(", ")}, mas o cliente não falou disso. Pergunte antes de cobrar.</p>` : ""}
        ${r.rever.length ? botao("refazer", "", "Tentar de novo", "principal") : ""}${fim ? botao("ir", "orcar", "Ir para meus orçamentos", r.rever.length ? "leve cheio" : "principal") : botao("caso", T.caso + 1, "Próximo pedido", r.rever.length ? "leve cheio" : "principal")}</main>`; }
    treino = null;
    return topo("Treine antes do primeiro cliente", "Três pedidos fictícios. O objetivo é não esquecer nada no preço.") + `<main><section><h2>Escolha um pedido</h2><div class="abas">${D.casos.map((c, i) => `<button class="aba" data-acao="caso" data-id="${i}"><span><strong>${i + 1}. ${c.nome}</strong><small>Quer limpar ${c.pecaTexto}</small></span></button>`).join("")}</div></section></main>`;
  };

  // ---- Ações ----
  const ir = acoes.ir;
  acoes.ir = (id, voltando, peloMenu) => {
    if (id === "orcar" || (id === "treino" && !treino?.visto)) treino = null;
    if (!["avaliar", "treino", "ajuda"].includes(id)) treino = null; // pedir ajuda não apaga o treino
    if (id === "orcar") APP.E.orcs = APP.E.orcs.filter(o => o.situacao !== "rascunho" || o.pecas.length || o.cliente.trim()); // descarta rascunho vazio
    if (id === "numeros" || id === "orcar") { const E = APP.E, m = E.cfg.num; for (const k of ["fixos", "servicos", "taxa"]) if (!m[k] && E[k]) m[k] = E[k]; } // aproveita a Conta da Parte 1
    ir(id, voltando, peloMenu);
  };
  const depois = () => { if (!treino) salvar(); mostrar(); };
  const mexer = f => (...a) => { const o = orc(); if (!treino && o.situacao !== "rascunho") return avisar("Proposta enviada. Volte para Rascunho para mudar."); f(o, ...a); depois(); };
  const semente = t => t === "livre" ? {} : { ...APP.E.cfg.pecas[t] };
  Object.assign(acoes, {
    novo() { const o = limparOrc({}); APP.E.orcs.push(o); APP.E.orc = o.id; acoes.ir("avaliar"); },
    abrir(id) { APP.E.orc = id; const o = orc(); acoes.ir(o.situacao === "rascunho" ? "avaliar" : "proposta"); },
    addPeca: mexer((o, t) => { const ja = t !== "livre" && t !== "tapete" && o.pecas.find(p => p.tipo === t); if (ja) ja.qtd = Math.min(99, ja.qtd + 1); else if (o.pecas.length < 30) o.pecas.push(limparOrc({ pecas: [{ tipo: t, ...semente(t) }] }).pecas[0]); avisar("Peça adicionada acima"); }),
    tiraPeca: mexer((o, i) => o.pecas.splice(+i, 1)),
    menos: mexer((o, i) => { const p = o.pecas[+i]; p.qtd = Math.max(1, p.qtd - 1); }),
    mais1: mexer((o, i) => { const p = o.pecas[+i]; p.qtd = Math.min(99, p.qtd + 1); }),
    material: mexer((o, id) => { const [i, m] = id.split("."); o.pecas[+i].material = m; }),
    acr: mexer((o, i) => { if (i in o.acr) delete o.acr[i]; else o.acr[i] = APP.E.cfg.acr[i].valor; }),
    etiqueta: mexer((o, v) => { o.etiqueta = v === "sim"; }),
    verPreco() { const e = problema(orc()); if (e) return por("erro", e); acoes.ir("preco"); },
    situacao(id) {
      const o = orc(); if (id !== "rascunho" && problema(o)) return avisar(problema(o));
      if (o.situacao === "rascunho" && id !== "rascunho") { o.cfg = limparCfg(APP.E.cfg); o.data = Date.now(); }
      if (id === "rascunho") { delete o.cfg; delete o.data; }
      o.situacao = id; depois();
    },
    apagarOrc() { if (confirm("Apagar este orçamento? Não dá para desfazer.")) { APP.E.orcs = APP.E.orcs.filter(o => o.id !== APP.E.orc); APP.E.orc = ""; acoes.ir("orcar"); } },
    copiarProposta() { copiarTexto(emTexto(conteudo(orc()))); },
    enviar() { enviarImagem(conteudo(orc()), "proposta.png", app.querySelector("[data-acao=enviar]")); },
    // Pedido de Foto Perfeito: a imagem vai separada da mensagem, porque o WhatsApp costuma perder o texto que vai junto
    async enviarExemplo() {
      try { const r = await fetch(APP.EXEMPLO); if (!r.ok) throw 0; await compartilhar(await r.blob(), "fotos-exemplo.png"); }
      catch { avisar("Não consegui abrir a imagem. Segure nela para salvar."); }
    },
    calcKm() {
      const l = n(document.getElementById("litro").value), f = n(document.getElementById("faz").value), m = z(document.getElementById("manut").value);
      if (!l || !f) return avisar("Preencha o preço do litro e os km por litro.");
      APP.E.cfg.num.km = campo(C.cent(l / f + m)); depois(); avisar("Custo por km preenchido");
    },
    sugerir(i) {
      const E = APP.E, p = E.cfg.pecas[i], m = numeros(E.cfg), tap = i === "tapete";
      if (!m) return avisar("Preencha Meus números primeiro.");
      if (n(p.horas) === null || n(p.produto) === null) return avisar("Preencha o tempo e o produto desta peça.");
      const v = C.sugerir({ produto: z(p.produto), horas: tempo({ ...p, tipo: i }), hora: m.hora, fixo: tap ? 0 : m.fixos / m.servicos, ajudante: tap ? 0 : m.ajudante, taxa: m.taxa, sobra: m.sobra });
      if (v === null) return avisar("Taxa e sobra juntas passam de 100%. Reveja Meus números.");
      p.preco = campo(v); salvar(); const c = app.querySelector(`[data-c="cfg.pecas.${i}.preco"]`); c.value = p.preco; partes.precos(); avisar("Calculado pelo seu custo, sem o deslocamento");
    },
    caso(i) { treino = { caso: +i, orc: limparOrc({}), visto: null }; APP.E.orc = ""; ir("avaliar"); },
    refazer() { acoes.caso(treino.caso); },
    corrigir() {
      const o = treino.orc; if (!o.pecas.length) return por("erro", "Escolha a peça que o cliente pediu.");
      treino.visto = C.corrigir(D.casos[treino.caso], { pecas: o.pecas, km: n(o.km), etiqueta: o.etiqueta, acrescimos: Object.keys(o.acr) }); ir("treino");
    }
  });
  app.addEventListener("input", ev => {
    const c = ev.target.dataset.c; if (!c) return;
    if (c.startsWith("orc.") && !treino && orc().situacao !== "rascunho") { ev.target.value = alvo(c)[0][alvo(c)[1]] ?? ""; return avisar("Proposta enviada. Volte para Rascunho para mudar."); }
    const [o, k] = alvo(c); o[k] = ev.target.value; if (!treino) salvar(); por("erro", ""); partes[APP.E.tela]?.();
  });
  app.addEventListener("change", ev => { if (ev.target.dataset.c === "orc.validade") mostrar(); });
  // Recarregar durante o treino volta para a lista de pedidos
  LIMPEZAS.push((x, e) => { treino = null; });
})();
