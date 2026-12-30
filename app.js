(function () {
  const D = DADOS, C = CONTAS, CHAVE = "sofa-na-conta"; // nome antigo do app: não trocar, é onde estão os dados de quem já usa
  const app = document.getElementById("app"), avisoEl = document.getElementById("aviso");
  const vazio = () => ({ v: 1, pronto: false, fase: "comecar", tela: "inicio", dinheiro: "", reserva: "", tem: [], ida: "", precos: {}, caminho: "",
    preco: "", produto: "", desloc: "", taxa: "4", fixos: "", servicos: "", clientes: "2", nome: "", cidade: "", kit: "", meta: "", feitos: {}, sairEm: 0 });

  const TEXTOS = ["dinheiro", "reserva", "preco", "produto", "desloc", "taxa", "fixos", "servicos", "clientes", "nome", "cidade", "kit", "meta"];
  const TELAS = ["inicio", "lista", "conta", "plano", "cliente", "mais"];
  const LIMPEZAS = []; // a Parte 2 acrescenta as suas
  const IDS = ["extratora", ...D.basico.map(i => i.id)], PRECOS = [...Object.keys(D.maquinas), ...D.basico.map(i => i.id)];
  // Aceita só o que conhece: vale para o que está salvo e para cópia importada
  function limpar(x) {
    const e = vazio(); if (!x || typeof x !== "object") x = {};
    for (const k of TEXTOS) if (typeof x[k] === "string") e[k] = x[k].slice(0, 60);
    e.pronto = x.pronto === true; e.fase = e.pronto && x.fase === "atender" ? "atender" : "comecar";
    e.tela = e.pronto && TELAS.includes(x.tela) ? x.tela : "inicio";
    if (Array.isArray(x.tem)) e.tem = IDS.filter(i => x.tem.includes(i));
    if (["proprio", "app", "onibus"].includes(x.ida)) e.ida = x.ida;
    if (["alugar", "enxuto", "profissional"].includes(x.caminho)) e.caminho = x.caminho;
    for (const k of PRECOS) if (typeof x.precos?.[k] === "string") e.precos[k] = x.precos[k].slice(0, 20);
    for (const k of Object.keys(x.feitos || {})) if (/^(plano\d-\d|usada\d|sair\d)$/.test(k) && x.feitos[k] === true) e.feitos[k] = true;
    e.sairEm = Number.isFinite(x.sairEm) ? x.sairEm : 0;
    if (e.pronto && e.fase === "comecar" && !(C.ler(e.dinheiro) > 0)) { e.pronto = false; e.tela = "inicio"; }
    LIMPEZAS.forEach(f => f(x, e));
    return e;
  }
  let E;
  function desmarcar(grupo) { for (const k in E.feitos) if (k.startsWith(grupo)) delete E.feitos[k]; }
  // A conferência de saída vale para um serviço: passadas 18 horas da última marca, começa de novo
  function vencerSaida() { if (Date.now() - E.sairEm > 18 * 36e5) desmarcar("sair"); }
  function carregar() { try { E = limpar(JSON.parse(localStorage.getItem(CHAVE))); } catch { E = limpar({}); } }
  let avisouFalha = false;
  function salvar() {
    try { localStorage.setItem(CHAVE, JSON.stringify(E)); }
    catch { if (!avisouFalha) { avisouFalha = true; avisar("Este navegador não está salvando. Saia do modo anônimo."); } }
  }

  const h = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const rs = n => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: Number.isInteger(n) ? 0 : 2 }).replace("-", "−");
  const campo = n => n.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
  let tempo; function avisar(t) { avisoEl.textContent = t; avisoEl.classList.add("ver"); clearTimeout(tempo); tempo = setTimeout(() => avisoEl.classList.remove("ver"), 2600); }

  const dinheiro = () => C.ler(E.dinheiro) || 0;
  const reserva = () => C.ler(E.reserva) ?? C.cent(dinheiro() * D.reservaPadrao);
  function situacao() {
    const precos = {}; for (const k in E.precos) { const n = C.ler(E.precos[k]); if (n !== null) precos[k] = n; }
    const montar = tem => C.caminhos(D, { dinheiro: dinheiro(), reserva: reserva(), tem, precos }), todos = montar(E.tem), rec = C.recomendado(todos);
    const tres = montar(E.tem.filter(i => i !== "extratora")), dono = montar([...new Set([...E.tem, "extratora"])]);
    return { todos, rec, atual: todos.find(c => c.id === E.caminho) || rec || todos[0], variantes: [...tres, ...dono], recDe: c => c.id === "tenho" ? C.recomendado(dono) : C.recomendado(tres) };
  }

  const entrada = (k, antes, extra = "") => `<span class="entrada">${antes === "R$" ? "<span>R$</span>" : ""}<input name="${k}" data-campo="${k}" value="${h(E[k])}" ${extra} autocomplete="off">${antes && antes !== "R$" ? `<span>${antes}</span>` : ""}</span>`;
  const num = (k, antes, extra) => entrada(k, antes, `inputmode="decimal" ${extra || ""}`);
  const rotulo = (t, dica, corpo) => `<label class="campo">${t}${dica ? `<span class="dica">${dica}</span>` : ""}${corpo}</label>`;
  const ficha = (acao, id, t, on) => `<button class="ficha" data-acao="${acao}" data-id="${id}" aria-pressed="${on}">${t}</button>`;
  const marcas = (pre, itens) => itens.map((t, i) => `<label class="marca"><input type="checkbox" data-feito="${pre}${i}" ${E.feitos[pre + i] ? "checked" : ""}><span>${t}</span></label>`).join("");
  const topo = (t, p, resto = "") => `<header class="topo"><h1 tabindex="-1">${t}</h1>${p ? `<p>${p}</p>` : ""}${resto}</header>`;
  // Textos que se revezam no mesmo lugar: todos ficam empilhados e só um aparece, então a altura nunca muda
  const pilha = (itens, atual, f) => `<div class="pilha">${itens.map(c => c.id === atual.id ? `<div>${f(c, "h1 tabindex=\"-1\"", "h1")}</div>` : `<div class="fantasma" aria-hidden="true">${f(c, "b class=\"h1\"", "b")}</div>`).join("")}</div>`;
  const traco = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONE = {
    lista: traco('<path d="M9 6h11M9 12h11M9 18h11M4 6l1 1 1.5-2M4 12l1 1 1.5-2M4 18l1 1 1.5-2"/>'),
    conta: traco('<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 12h.01M15 12h.01M9 16h.01M15 16h.01"/>'),
    plano: traco('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M9 15l2 2 4-4"/>'),
    orcar: traco('<path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h4"/>'),
    mais: traco('<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.5"/>'),
    ajuda: traco('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.700 2.200c-.8.4-1.200.9-1.200 1.800M12 17h.01"/>'),
    volta: traco('<path d="M15 5l-7 7 7 7"/>'),
    trabalho: traco('<path d="M5 11V8a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v3M3 13a2 2 0 0 1 4 0v2h10v-2a2 2 0 0 1 4 0v5H3zM6 18v2M18 18v2"/>'),
    precos: traco('<circle cx="12" cy="12" r="9"/><path d="M15 9c-.6-1-1.700-1.500-3-1.500-1.700 0-3 .8-3 2.200 0 3 6 1.600 6 4.600 0 1.400-1.300 2.200-3 2.200-1.300 0-2.400-.5-3-1.500M12 6v12"/>'),
    cliente: traco('<path d="M4 5h16v11H10l-4 4v-4H4zM8 9h8M8 12h5"/>'),
    cadeado: traco('<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>')
  };
  const LOGO = `<span class="logo" translate="no"><svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#fff"/><path d="M8 15v-3a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v3" fill="none" stroke="#0f4a4c" stroke-width="2.4"/><path d="M5 17a2.6 2.6 0 0 1 5 0v2h12v-2a2.6 2.6 0 0 1 5 0v6H5z" fill="#0f4a4c"/><path d="M13 7h6v12h-6z" fill="#ffd34d"/></svg><span>De Sofá em Sofá</span></span>`;
  const CURTO = { alugar: "Alugar", enxuto: "Enxuto", profissional: "Profissional", tenho: "Completar" };
  // O medidor é um sofá: cada almofada é uma opção (ou semana) e fica limpa conforme o valor avança
  const LIMPO = {}; let quadro = 0, garante = 0;
  const calmo = matchMedia("(prefers-reduced-motion: reduce)");
  const sofa = (tipo, almofadas, valor) => `<div class="sofa" data-tipo="${tipo}" data-valor="${[].concat(valor).join(",")}" style="--n:${almofadas.length}" aria-hidden="true"><div class="assentos">${almofadas.map(() => `<div class="almofada"><span><i></i></span><span><i></i></span></div>`).join("")}${tipo === "dinheiro" ? "<u></u>" : ""}</div></div>
      <div class="pontos" aria-hidden="true">${almofadas.map(a => `<span class="${a.classe || ""}">${a.nome}<b>${a.valor}</b></span>`).join("")}</div>`;
  function trilha(todos, livre, atual) {
    const l = todos.filter(c => c.total).sort((a, b) => a.total - b.total); let v = 0, antes = 0;
    for (const c of l) { if (livre >= c.total) { v++; antes = c.total; } else { v += Math.max(0, livre - antes) / (c.total - antes); break; } }
    return l.length ? sofa("dinheiro", l.map(c => ({ nome: CURTO[c.id], valor: rs(c.total), classe: `${c.cabe && livre ? "cabe" : ""} ${c.id === atual ? "atual" : ""}` })), v) : sofa("dinheiro", [{ nome: "Kit completo", valor: "&nbsp;", classe: "cabe" }], 1);
  }
  function pintar(el, v) {
    const n = el.querySelectorAll(".almofada"), dinheiro = el.dataset.tipo === "dinheiro";
    n.forEach((a, k) => { const f = Math.min(1, Math.max(0, dinheiro ? v[0] - k : v[k])); a.querySelectorAll("i").forEach(i => { i.style.transform = `translateX(${f * 100 - 100}%)`; i.style.visibility = f ? "" : "hidden"; }); });
    const cheio = Math.min(1, dinheiro ? v[0] / n.length : v.reduce((a, b) => a + b, 0) / n.length); // nunca passa do fim: a barra fora da tela alargava a página
    el.classList.toggle("comeca", cheio > 0); el.classList.toggle("limpo", cheio >= 1);
    const bico = el.querySelector("u"); if (bico) { bico.style.transform = `translateX(${cheio * bico.parentNode.offsetWidth}px)`; bico.style.opacity = cheio > 0 ? 1 : 0; }
  }
  let pronta = false; // no Voltar do aparelho a tela já aparece pronta, sem animar
  // Limpa aos poucos. Se o valor muda no meio, continua de onde está.
  function limparSofa() {
    const el = app.querySelector(".sofa"); cancelAnimationFrame(quadro); clearTimeout(garante); if (!el) return;
    const tipo = el.dataset.tipo, ate = el.dataset.valor.split(",").map(Number), de = (LIMPO[tipo]?.length === ate.length ? LIMPO[tipo] : ate.map(() => 0)).map(v => Math.min(v, el.querySelectorAll(".almofada").length));
    const fim = () => { cancelAnimationFrame(quadro); LIMPO[tipo] = ate; pintar(el, ate); };
    if (calmo.matches || pronta || de.every((v, i) => v === ate[i])) return fim();
    const dura = 650 + 250 * Math.min(2, Math.max(...ate.map((v, i) => Math.abs(v - de[i])))), t0 = performance.now(); pintar(el, de);
    quadro = requestAnimationFrame(function passo(t) {
      const x = Math.min(1, Math.max(0, (t - t0) / dura)), e = x < .5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2, v = ate.map((a, i) => de[i] + (a - de[i]) * e);
      LIMPO[tipo] = v; pintar(el, v); if (x < 1) quadro = requestAnimationFrame(passo); else fim();
    });
    garante = setTimeout(fim, dura + 200);
  }

  const telas = {
    inicio: () => topo("Quanto você tem para começar?", "Veja o kit que cabe no seu bolso e quantos serviços pagam o investimento.",
      `<span class="entrada grande"><span>R$</span><input id="dinheiro" name="dinheiro" data-campo="dinheiro" value="${h(E.dinheiro)}" inputmode="decimal" autocomplete="off" placeholder="0" aria-label="Dinheiro disponível para começar" aria-describedby="erro"></span><p class="erro" id="erro" role="alert"></p>
      <div class="fichas tres">${["1.000", "2.000", "5.000"].map(v => `<button class="ficha" data-acao="valor" data-id="${v}">R$ ${v}</button>`).join("")}</div><div id="previa"></div><button class="principal sol" data-acao="montar">Montar meu kit</button><p class="micro">Sem cadastro. O que você digita fica só neste aparelho.</p>`) + `<main>
      <section><h2>Já comprou alguma coisa?</h2><p class="dica">Opcional. Toque no que você já tem e nós descontamos.</p>
      <div class="fichas">${ficha("tem", "extratora", "Extratora", E.tem.includes("extratora"))}${D.basico.map(i => ficha("tem", i.id, i.curto || i.nome.split(/,| de 5/)[0], E.tem.includes(i.id))).join("")}</div></section>
      <section><details id="guardar" ${E.reserva.trim() ? "open" : ""}><summary>Reserva para imprevistos <b id="quanto"></b></summary>
      ${rotulo("Quanto quer guardar?", "Vazio, separamos 10%. Não conte o dinheiro de contas, aluguel ou comida.", num("reserva", "R$"))}</details></section>
      <button class="leve cheio" data-acao="montar">Montar meu kit</button>
      <section><h2>Já atende clientes?</h2><p class="dica">Pule esta parte e vá direto para serviços, orçamentos e preços.</p><div class="botoes"><button class="leve" data-acao="fase" data-id="atender">Já tenho clientes</button></div></section></main>`,

    lista: () => { const { atual: c } = situacao(), m = c.maquina; return `<div id="resumo"></div><main>
      <section><h2>Por onde começar</h2><div class="modos" id="abas"></div><div id="modo"></div></section>
      <section><h2>Seu kit para o primeiro serviço</h2><p class="dica">Marque o que você já tem. Abra um item para ver a faixa de preço e colocar o valor que encontrou.</p><ul class="kit">
      ${itemLista(m.tem ? { id: "extratora", nome: "Extratora", porque: "Puxa a água e a sujeira.", tem: true } : { id: c.id, nome: m.item, porque: m.porque, preco: m.preco, faixa: m.faixa }, "extratora")}
      ${c.itens.map(i => itemLista(i)).join("")}</ul><div id="total"></div></section>
      <section><h2>Não precisa agora</h2><p class="dica">O primeiro serviço sai sem nada disto.</p>
      <details><summary>Pode esperar</summary><ul class="lista curta">${D.esperar.map(simples).join("")}</ul></details>
      <details><summary>Não compre ainda</summary><ul class="lista curta">${D.naoAgora.map(simples).join("")}</ul></details></section>
      <button class="principal" data-acao="ir" data-id="conta">Ver em quantos serviços se paga</button></main>`; },

    conta: () => { const { atual: c } = situacao(), al = c.id === "alugar"; return `<div id="placar"></div><main>
      <section><h2>Em cada serviço</h2>
      ${rotulo("Preço que você pretende cobrar", "Não sabe? Veja 3 preços na sua cidade e use o do meio.", num("preco", "R$"))}
      ${rotulo("Gasto com produto", "Se ainda não sabe, faça uma estimativa.", num("produto", "R$"))}
      <p class="sub">Como você vai até o cliente?</p><div class="fichas" style="margin-top:8px">${[["proprio", "Carro ou moto"], ["app", "Carro por aplicativo"], ["onibus", "Ônibus ou a pé"]].map(([i, t]) => ficha("ida", i, t, E.ida === i)).join("")}</div>
      <div data-h="ida">${rotulo("Gasto de ida e volta", { app: "Some as duas corridas.", onibus: "Some as passagens. Pense no peso da máquina." }[E.ida] || "Combustível e estacionamento.", num("desloc", "R$"))}</div>
      ${al ? rotulo("Clientes no mesmo dia", "A diária é dividida entre eles.", num("clientes", "")) : ""}
      ${rotulo("Taxa do cartão", "Confira a da sua maquininha. No Pix, pode ser zero.", num("taxa", "%"))}</section>
      <div id="divisao"></div>
      <section><h2>No seu mês</h2><p class="dica">Opcional. Mostra o que muda quando entram menos clientes.</p>
      <div class="duas">${rotulo("Serviços", "", num("servicos", ""))}${rotulo("Gastos fixos", "", num("fixos", "R$"))}</div><p class="dica">Gastos fixos: celular, anúncio, MEI e outros.</p><div id="cenarios"></div></section>
      <p class="dica" style="margin-top:32px">Estimativa com os números que você digitou, não promessa de ganho. Seu tempo de trabalho ainda não entra aqui.</p>
      <button class="principal" data-acao="ir" data-id="plano">Ir para o plano de 30 dias</button><div id="mini" aria-hidden="true" hidden></div></main>`; },

    plano: () => { const aberta = D.plano.findIndex(([, l], i) => l.some((_, j) => !E.feitos[`plano${i}-${j}`])); return `<div id="andamento"></div><main>
      <section>${D.plano.map(([t, l], i) => `<details ${i === aberta ? "open" : ""}><summary>Semana ${i + 1}: ${t} <b id="sem${i}"></b></summary><div class="marcas">${marcas(`plano${i}-`, l)}${i === 2 ? `<button class="leve cheio" data-acao="ir" data-id="treino">Treinar com 3 pedidos</button>` : i === 3 ? `<button class="leve cheio" data-acao="ir" data-id="cliente">Ver mensagens prontas</button>` : ""}</div></details>`).join("")}</section>
      <section><h2>Fez o primeiro serviço?</h2><p class="dica">Registre quanto entrou. A ferramenta muda para a fase de quem já atende e mostra quanto do kit já se pagou.</p><button class="principal" data-acao="registrar">Registrar meu primeiro serviço</button></section>
      <p class="nota"><strong>Na dúvida sobre o tecido, não aceite o serviço.</strong> Estragar um sofá custa mais do que perder um cliente.</p>
      <p class="dica" style="margin-top:18px">Esta ferramenta não ensina a técnica. Aprenda com um curso ou profissional antes de atender.</p></main>`; },

    cliente: () => topo(atende() ? "Mensagens prontas" : "Seu primeiro cliente", "Mensagens para copiar e mandar no WhatsApp.") + `<main>
      <section><h2>Quem envia</h2><p class="dica">Preencha uma vez. O nome e a cidade entram sozinhos nas mensagens.</p>${rotulo("Seu nome", "", entrada("nome", "", 'maxlength="40" autocomplete="given-name"'))}${rotulo("Sua cidade", "", entrada("cidade", "", 'maxlength="40"'))}<p class="balao" id="amostra" role="status"></p></section>
      <div id="mensagens"></div>
      ${atende() ? "" : `<p class="nota">Se perguntarem, diga que está começando. Não invente experiência.</p>`}</main>`,

    mais: () => (vencerSaida(), "") + topo("Conferências e ajustes", "Para comprar usada, sair de casa e guardar seus dados.") + `<main>
      <section><h2>Vai comprar usada?</h2><p class="dica">Confira tudo antes de pagar.</p><div class="marcas">${marcas("usada", D.usada)}</div><button class="tenho" data-acao="desmarcar" data-id="usada">Desmarcar para ver outra máquina</button></section>
      <section><h2>Antes de sair de casa</h2><p class="dica">Desmarca sozinha quando você registra o serviço ou no dia seguinte.</p><div class="marcas">${marcas("sair", D.sair)}</div><button class="tenho" data-acao="desmarcar" data-id="sair">Desmarcar agora</button></section>
      ${atende() ? "" : `<section><h2>Mensagens prontas</h2><p class="dica">Para avisar conhecidos, pedir fotos e pedir avaliação.</p><div class="botoes"><button class="leve" data-acao="ir" data-id="cliente">Abrir mensagens</button></div></section>`}
      <section><h2>Sua fase</h2><p class="dica">${atende() ? "Você está na fase de quem já atende. O kit, a conta e o plano continuam guardados." : "Você está começando. Quando fizer o primeiro serviço, registre no Plano. Se já atende, mude agora."}</p><div class="botoes"><button class="leve" data-acao="fase" data-id="${atende() ? "comecar" : "atender"}">${atende() ? "Voltar para kit, conta e plano" : "Já tenho clientes"}</button></div></section>
      <section><h2>Meus dados</h2><p class="dica">Ficam só neste aparelho. Guarde uma cópia antes de trocar de celular ou limpar o navegador.</p>
      <div class="botoes">${atende() ? "" : `<button class="leve" data-acao="ir" data-id="inicio">Mudar o valor que tenho</button>`}<button class="leve" data-acao="exportar">Guardar cópia</button><button class="leve" data-acao="importar">Abrir cópia</button><button class="leve perigo" data-acao="apagar">Apagar tudo</button></div>
      <input type="file" id="arquivo" accept=".json,application/json" hidden></section></main>`
  };

  const simples = ([t, p]) => `<li><strong>${t}</strong><p class="dica">${p}</p></li>`;
  function itemLista(i, idTem = i.id) {
    return `<li data-h="li-${idTem}" class="${i.tem ? "tenho-item" : ""}"><input type="checkbox" class="check" data-acao="tem" data-id="${idTem}" ${i.tem ? "checked" : ""} aria-label="Já tenho ${h(i.nome)}">
      ${i.tem ? `<div class="nome"><span><strong>${i.nome}</strong><small>${i.porque}</small></span><b>Já tenho</b></div>`
      : `<details><summary><span><strong>${i.nome}</strong><small>${i.porque}</small></span><b id="vale-${i.id}"></b></summary>
        ${rotulo("Quanto você encontrou?", `${i.faixa ? `Vimos de ${rs(i.faixa[0])} a ${rs(i.faixa[1])}` : "O valor é uma estimativa nossa"}, sem frete, em ${D.consulta}.`, `<span class="entrada"><span>R$</span><input inputmode="decimal" autocomplete="off" name="preco-${i.id}" data-preco="${i.id}" value="${h(E.precos[i.id] ?? campo(i.preco))}"></span>`)}</details>`}</li>`;
  }

  // Partes que mudam enquanto a pessoa digita, sem tirar o foco do campo
  addEventListener("resize", () => { const el = app.querySelector(".sofa"); if (el && LIMPO[el.dataset.tipo]) pintar(el, LIMPO[el.dataset.tipo]); });
  const partes = {
    inicio() {
      const { todos, rec } = situacao(), d = dinheiro();
      por("quanto", d ? rs(reserva()) : "");
      const frase = !d ? "Digite um valor e veja até onde ele chega." : reserva() >= d ? "A reserva precisa ser menor que o dinheiro disponível." : rec ? { alugar: "Já dá para testar alugando a máquina.", enxuto: "Já dá para comprar o básico enxuto.", profissional: "Já dá para começar com máquina profissional.", tenho: rec.total ? "Já dá para completar o que falta." : "Você já tem o básico." }[rec.id] : `Faltam ${rs(todos[0].falta)} para a primeira opção.`;
      por("previa", trilha(todos, todos[0].livre, d && rec?.id) + `<p class="legenda" role="status">${frase}</p>`);
    },
    plano() {
      const n = D.plano.map(([, l], i) => l.filter((_, j) => E.feitos[`plano${i}-${j}`]).length), tudo = D.plano.reduce((s, [, l]) => s + l.length, 0), feito = n.reduce((a, b) => a + b, 0);
      n.forEach((v, i) => por("sem" + i, `${v} de ${D.plano[i][1].length}`));
      por("andamento", topo(feito === tudo ? "Plano completo" : "Seu plano de 30 dias", "Uma semana por vez, do kit ao primeiro serviço.", sofa("plano", n.map((v, i) => ({ nome: `Semana ${i + 1}`, valor: `${v}/${D.plano[i][1].length}`, classe: v === D.plano[i][1].length ? "cabe" : "" })), C.almofadas(feito, tudo, n.length)) + `<p class="legenda">${feito} de ${tudo} tarefas feitas</p>`));
    },
    lista() {
      const { todos, atual: c, variantes, recDe } = situacao();
      const titulo = c => c.cabe ? { alugar: "Dá para testar alugando", enxuto: "Dá para começar enxuto", profissional: "Dá para começar profissional", tenho: c.total ? "Dá para completar o que falta" : "Você já tem o básico" }[c.id] : `Faltam ${rs(c.falta)}`;
      const texto = c => { const rec = recDe(c); return c.cabe ? (c.folga > 0 ? `Sobram ${rs(c.folga)}, além da reserva de ${rs(reserva())}. Guarde até ter serviço.` : "Cabe certinho, sem mexer na reserva.")
        : (rec ? `Para “${c.nome}”. Hoje cabe “${rec.nome}”.` : "Use o que já tem, atenda com alguém experiente ou junte mais. Não se endivide para começar."); };
      por("resumo", `<header class="topo">${pilha(variantes, c, (v, abre, fecha) => `<${abre}>${titulo(v)}</${fecha}><p>${texto(v)}</p>`)}${trilha(todos, c.livre, c.id)}<div class="legenda linha"><span>Você pode usar ${rs(c.livre)}</span><button class="tenho" data-acao="ir" data-id="inicio">Mudar valor</button></div></header>`);
      const ids = c.maquina.tem ? c.itens : [{ id: c.id, preco: c.maquina.preco }, ...c.itens]; ids.forEach(i => por("vale-" + i.id, rs(i.preco)));
      por("abas", c.id === "tenho" ? `<span>Você já tem a máquina</span>` : todos.map(o => `<button data-acao="caminho" data-id="${o.id}" aria-pressed="${o.id === c.id}">${CURTO[o.id]}</button>`).join(""));
      por("modo", pilha(variantes, c, v => `<p class="modo">${v.id === "tenho" ? "Falta só completar o básico. Para comparar as três opções, desmarque a extratora." : v.maquina.sentido} <strong class="${v.cabe ? "sim" : "nao"}">${v.cabe ? (v.id !== "tenho" && v.id === recDe(v)?.id ? "É o indicado para o seu valor." : "Cabe no seu dinheiro.") : `Faltam ${rs(v.falta)}.`}</strong></p>`));
      por("total", `<p class="custo"><span>${c.total ? "Para completar o kit" : "Seu kit está completo"}</span><b>${rs(c.total)}</b></p>`);
    },
    conta() {
      const { atual: c } = situacao(), al = c.id === "alugar", v = {};
      for (const k of ["preco", "produto", "desloc", "taxa", "fixos", "servicos", "clientes"]) v[k] = C.ler(E[k]);
      const falta = [["preco", "o preço"], ["produto", "o gasto com produto"], ["desloc", "a ida e volta"], ["taxa", "a taxa"]].filter(([k]) => v[k] === null || (k === "preco" && !v[k]));
      if (al && !(v.clientes >= 1)) falta.push(["clientes", "os clientes no dia"]);
      const compra = al ? c.outros : c.total;
      if (falta.length) { por("placar", topo(compra ? `Quantos serviços pagam ${rs(compra)}?` : "Quanto sobra em cada serviço?", `Falta preencher ${falta.map(f => f[1]).join(", ").replace(/, ([^,]*)$/, " e $1")}.`)); por("cenarios", ""); por("divisao", ""); por("mini", ""); return; }
      const r = C.conta({ compra, preco: v.preco, produto: v.produto, deslocamento: v.desloc, taxa: v.taxa, fixos: v.fixos || 0, servicos: v.servicos === null ? null : Math.floor(v.servicos), diaria: al ? c.maquina.preco : 0, clientesDia: Math.floor(v.clientes || 1) });
      por("mini", !r.fecha ? `<p><span>A conta não fecha</span><b>${rs(r.sobra)}</b></p>` : compra ? `<p><span>${r.paga === 1 ? "Serviço que paga" : "Serviços que pagam"} a compra</span><b>${r.paga}</b></p>` : `<p><span>Sobra por serviço</span><b>${rs(r.sobra)}</b></p>`);
      // Cada parte do preço tem o tamanho que ela leva
      const fatias = [["Produto", v.produto, "#4d6266"], ["Ida e volta", v.desloc, "#c2571f"], ["Taxa do cartão", C.cent(v.preco * v.taxa / 100), "#8fa5a3"], ["Parte da diária", r.diariaParte, "#7a5b9c"], ["Sobra para você", r.sobra, "#0f8a7b"]].filter(f => f[1] > 0);
      por("divisao", `<section><h2>Para onde vai o seu preço</h2><div class="divide" aria-hidden="true">${fatias.map(f => `<i style="--c:${f[2]};flex:${f[1]} 0 0"></i>`).join("")}</div><table>${fatias.map(f => `<tr><td><span class="cor" style="--c:${f[2]}">${f[0]}</span></td><td>${rs(f[1])}</td></tr>`).join("")}</table></section>`);
      const pesa = r.pesoDeslocamento > .2 ? `<p class="alerta">A ida e volta leva ${Math.round(r.pesoDeslocamento * 100)}% do seu preço. Atenda mais perto, junte clientes no mesmo dia ou cobre o deslocamento.</p>` : "";
      if (!r.fecha) por("placar", topo("Com esses números, a conta não fecha", `${r.sobra < 0 ? `Faltam ${rs(-r.sobra)} em cada serviço` : "Não sobra nada em cada serviço"}. Reveja o preço ou os gastos antes de comprar.`) + pesa);
      else if (!compra) por("placar", topo(`Cada serviço deixa ${rs(r.sobra)}`, "Você já tem o básico. Não há compra para pagar.") + pesa);
      else por("placar", (`<header class="topo"><h1 tabindex="-1"><span class="numero">${r.paga}</span> ${r.paga === 1 ? "serviço paga" : "serviços pagam"} ${al ? "os itens que você vai comprar" : "a sua compra"}</h1><p>Sobram ${rs(r.sobra)} por serviço para pagar ${rs(compra)}.${al ? ` Já descontados ${rs(r.diariaParte)} da diária.` : ""}</p></header>`) + pesa);
      const n = Math.floor(v.servicos || 0);
      por("cenarios", r.cenarios && n > 0 && r.fecha ? `<table><tr><td>Com ${n} no mês</td><td>${rs(r.cenarios.informado)}</td></tr>${n > 1 ? `<tr><td>Com ${Math.floor(n / 2)}, a metade</td><td>${rs(r.cenarios.metade)}</td></tr>` : ""}<tr><td>Mês sem nenhum</td><td>${rs(r.cenarios.nenhum)}</td></tr></table><p class="dica">Sobra do mês, antes de pagar a compra.</p>` : "");
    },
    cliente() {
      por("amostra", realce("Vai sair assim: “Oi! Aqui é {nome}, da limpeza de sofá em {cidade}.”")); // junto dos campos: com o teclado aberto, as mensagens ficam fora da tela
      por("mensagens", D.mensagens.map(([t], i) => `<section><h2>${t}</h2><p class="balao">${realce(modelo(i))}</p><button class="leve" data-acao="copiar" data-id="${i}">Copiar mensagem</button>${i === 1 ? exemplo() : ""}</section>`).join(""));
    }
  };
  // Endereço com a versão: imagem nova não fica presa no celular
  const EXEMPLO = "fotos-exemplo.png?v=" + (document.querySelector('meta[name="versao"]')?.content || "");
  const exemplo = () => `<h3 class="exemplo">Imagem de exemplo</h3><p class="dica">Mande junto com a mensagem. O cliente vê quais fotos tirar.</p><img class="foto-exemplo" src="${EXEMPLO}" width="1080" height="1350" decoding="sync" alt="Como tirar as fotos: 1, o estofado inteiro, de frente. 2, a mancha bem de perto. 3, a etiqueta do tecido."><button class="leve" data-acao="enviarExemplo">Enviar imagem</button>`;
  const DADO = { nome: "[seu nome]", cidade: "[sua cidade]" }, dado = k => E[k].trim() || DADO[k];
  const preencher = t => t.replace(/\{(nome|cidade)\}/g, (_, k) => dado(k)), modelo = i => atende() && D.mensagens[i][2] || D.mensagens[i][1], mensagem = i => preencher(modelo(i));
  // Na tela, nome e cidade aparecem marcados, para a pessoa ver onde entraram
  const realce = t => h(t).replace(/\{(nome|cidade)\}/g, (_, k) => `<mark>${h(dado(k))}</mark>`);
  // Nada pode empurrar a tela de repente: o que muda abaixo do dedo cresce aos poucos;
  // o que muda acima é compensado na rolagem, para o ponto tocado não sair do lugar.
  let montando = false;
  const dedo = () => { const a = document.activeElement; return a && a !== document.body && a.matches("input,textarea") && app.contains(a) ? a : toque && performance.now() - toque.t < 1000 && app.contains(toque.el) ? toque.el : null; };
  function crescer(el, de, ate) { if (calmo.matches || Math.abs(de - ate) < 1) return; el.getAnimations().forEach(a => a.id === "altura" && a.cancel()); el.animate([{ height: de + "px", overflow: "hidden" }, { height: ate + "px", overflow: "hidden" }], { id: "altura", duration: 300, easing: "cubic-bezier(.4,0,.2,1)" }); }
  function por(id, html) {
    const el = document.getElementById(id); if (!el) return;
    const bloco = !montando && el.matches("div,p"), ref = bloco && dedo(), antes = ref && ref.getBoundingClientRect().top, de = bloco && el.offsetHeight; if (bloco) el.getAnimations().forEach(a => a.id === "altura" && a.cancel());
    el.innerHTML = html; if (html.includes('class="sofa"')) limparSofa(); if (!bloco) return;
    const acima = ref && !el.contains(ref) && el.compareDocumentPosition(ref) & Node.DOCUMENT_POSITION_FOLLOWING, pulo = ref ? ref.getBoundingClientRect().top - antes : 0;
    if (acima && scrollY + pulo >= 0) { if (Math.abs(pulo) >= 1) scrollBy(0, pulo); } else crescer(el, de, el.offsetHeight);
  }

  const atende = () => E.fase === "atender";
  const MENUS = { atender: [["trabalho", "Início"], ["orcar", "Orçar"], ["precos", "Preços"], ["cliente", "Mensagens"], ["mais", "Mais"]], comecar: [["lista", "Kit"], ["conta", "Conta"], ["plano", "Plano"], ["orcar", "Orçar"], ["mais", "Mais"]] };
  const DENTRO = { numeros: "orcar", avaliar: "orcar", preco: "orcar", proposta: "orcar", treino: "orcar", recibo: "orcar", garantia: "orcar", tabela: "orcar", ajuda: "mais" };
  const aba = t => MENUS[E.fase].some(m => m[0] === t) ? t : t === "servico" ? (atende() ? "trabalho" : "plano") : { cliente: "plano", precos: "orcar" }[t] || DENTRO[t] || t;
  const VOLTAS = { cliente: () => atende() ? null : ["plano", "Plano"] }, TITULOS = { inicio: "Começar", lista: "Kit de trabalho", conta: "Conta", plano: "Plano de 30 dias", cliente: "Mensagens", mais: "Mais", orcar: "Orçamentos", numeros: "Meus números", precos: "Meus preços", avaliar: "Avaliação", preco: "Preço e sobra", proposta: "Proposta", treino: "Treino", trabalho: "Meu trabalho", servico: "Registrar serviço", recibo: "Recibo", garantia: "Garantia do serviço", tabela: "Tabela de preços" };
  // A barrinha com o resultado só aparece quando o resultado sai da tela
  const olho = "IntersectionObserver" in window ? new IntersectionObserver(([x]) => { const m = document.getElementById("mini"); if (m) m.hidden = x.isIntersecting || !m.innerHTML; }, { rootMargin: "-120px 0px 0px" }) : null;
  // Resposta ao toque: começa quando o dedo encosta e continua se a tela for refeita
  const APERTA = "button,summary,.marca,.check,.menu a"; let toque = null;
  function tocar(el, ja = 0) { if (toque?.x) { el.style.setProperty("--tx", toque.x); el.style.setProperty("--ty", toque.y); } el.classList.remove("toque"); void el.offsetWidth; el.style.setProperty("--ja", `-${ja}ms`); el.classList.add("toque"); setTimeout(() => el.classList.remove("toque"), 620 - ja); }
  app.addEventListener("pointerdown", ev => {
    const el = ev.target.closest(APERTA); toque = null; if (!el || el.disabled) return;
    const { acao, id } = el.dataset, q = el.getBoundingClientRect(); toque = { el, x: `${(ev.clientX - q.left) / q.width * 100}%`, y: `${(ev.clientY - q.top) / q.height * 100}%`, t: performance.now(), tela: E.tela, menu: !!el.closest(".menu"), sel: acao ? `${el.closest(".menu") ? ".menu " : el.closest("main") ? "main " : ".painel "}[data-acao="${acao}"]${id ? `[data-id="${CSS.escape(id)}"]` : ""}` : "" }; tocar(el);
  });
  app.addEventListener("pointercancel", () => { toque?.el.classList.remove("toque"); toque = null; }); // o dedo só estava rolando a tela
  app.addEventListener("touchstart", () => {}, { passive: true }); // o Safari só aplica :active com isto
  // Só na mesma tela ou no menu: noutra tela, um botão de mesmo destino acenderia sozinho, como um segundo clique
  function continuarToque() { const ja = toque ? Math.round(performance.now() - toque.t) : 999, el = ja < 400 && toque.sel && (toque.menu || toque.tela === E.tela) && app.querySelector(toque.sel); if (el) tocar(el, ja); }

  // Troca de tela: a extratora atravessa e "limpa" a tela antiga, revelando a nova
  const SAI = "cubic-bezier(.23,1,.32,1)"; let saindo = null;
  function retrato() {
    saindo?.remove(); saindo = null; if (calmo.matches || !app.querySelector("main")) return null;
    const d = document.createElement("div"), y = scrollY, nav = app.querySelector("nav"), lado = nav && nav.offsetHeight > innerHeight / 2 ? nav.offsetWidth : 0;
    d.className = "saindo" + (E.pronto ? " com-nav" : ""); d.inert = true; d.setAttribute("aria-hidden", "true"); d.style.left = lado + "px"; d.style.width = app.clientWidth - lado + "px";
    d.innerHTML = '<div class="folha"><div class="corte"><div class="foto"></div></div><b></b></div>'; const foto = d.querySelector(".foto"); foto.style.setProperty("--y", y + "px");
    for (const s of [".painel", "main"]) { const o = app.querySelector(s), c = o.cloneNode(true), de = o.querySelectorAll("input,textarea"); c.querySelectorAll("input,textarea").forEach((i, k) => { if (i.type === "file") return; i.value = de[k].value; i.checked = de[k].checked; }); c.querySelector("#mini")?.remove(); // o efeito do botão tocado segue de onde estava; do zero, parecia clique duplo
      c.querySelectorAll(".toque").forEach(i => i.style.setProperty("--ja", `-${toque ? Math.round(performance.now() - toque.t) : 620}ms`));
      c.removeAttribute("id"); c.querySelectorAll("[id]").forEach(i => i.removeAttribute("id")); foto.append(c); }
    return d;
  }
  function trocar(d, volta) {
    if (!d) return; document.body.append(d); saindo = d;
    // Só transform, e a linha é filha da folha: as duas andam juntas mesmo em celular lento.
    // A foto anda o mesmo tanto ao contrário, para a tela antiga parecer parada enquanto é recolhida.
    d.classList.toggle("recuo", volta); const x = (d.offsetWidth + 16) * (volta ? 1 : -1), t = { duration: 520, easing: "cubic-bezier(.6,0,.2,1)", fill: "both" };
    d.querySelector(".folha").animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${x}px,0,0)` }], t);
    d.querySelector(".foto").animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${-x}px,0,0)` }], t);
    descer(app.querySelectorAll("main>*,main>div>section"), 140, 18);
    setTimeout(() => { d.remove(); if (saindo === d) saindo = null; }, 560);
  }
  // Linhas descem e aparecem uma depois da outra
  function descer(els, espera = 0, de = -12) { [...els].slice(0, 12).forEach((e, i) => e.animate([{ opacity: 0, transform: `translateY(${de}px)` }, { opacity: 1, transform: "none" }], { duration: 300, delay: espera + i * 60, easing: SAI, fill: "backwards" })); }
  // Abrir e fechar listas: a altura cresce aos poucos. Tocar de novo no meio inverte de onde está.
  app.addEventListener("click", ev => {
    const s = ev.target.closest("summary"); if (!s || calmo.matches || ev.target.closest("[data-acao]")) return; ev.preventDefault();
    const d = s.parentNode, abre = !d.open || d.classList.contains("fechando"), de = d.offsetHeight; d.anda?.cancel(); clearTimeout(d.fim);
    d.open = false; const fechada = d.offsetHeight; d.open = true; d.classList.toggle("fechando", !abre); const ate = abre ? d.offsetHeight : fechada, dura = Math.min(560, 340 + Math.abs(ate - de) * .5);
    d.style.overflow = "hidden"; d.anda = d.animate([{ height: de + "px" }, { height: ate + "px" }], { duration: dura, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
    if (abre) descer([...d.children].slice(1).flatMap(c => c.matches("ul,.marcas") ? [...c.children] : [c]), 120);
    d.fim = setTimeout(() => { d.open = abre; d.classList.remove("fechando"); d.style.overflow = ""; d.anda.cancel(); }, dura);
  });
  const lugar = t => MENUS[E.fase].findIndex(m => m[0] === aba(t));

  // Posição e listas abertas de cada tela, para quem volta continuar de onde estava
  const MEMO = {}, chave = t => t + (["avaliar", "preco", "proposta"].includes(t) ? E.orc || "" : ["recibo", "garantia"].includes(t) ? E.kp.de : ""), nomeDe = d => [...d.querySelector("summary").childNodes].filter(n => n.nodeName !== "B").map(n => n.textContent).join("").trim();
  const listas = () => Object.fromEntries([...app.querySelectorAll("main details")].map(d => [nomeDe(d), d.open && !d.classList.contains("fechando")]));
  const lembrar = () => { if (app.querySelector("main")) MEMO[chave(E.tela)] = { y: scrollY, listas: listas() }; };
  // modo: "topo" (tela nova), "volta" (retoma a posição), "pop" (Voltar do aparelho) ou vazio (mesma tela, sem sair do lugar)
  function mostrar(modo) {
    const f = document.activeElement?.dataset, alvo = d => d?.acao ? `[data-acao="${d.acao}"]${d.id ? `[data-id="${CSS.escape(d.id)}"]` : ""}` : "", volta = modo ? "" : alvo(f);
    const seletor = modo ? "" : volta || toque?.sel, ref = seletor && app.querySelector(seletor)?.getBoundingClientRect().top, alturas = {}, y0 = scrollY;
    const abertas = modo ? modo !== "topo" && MEMO[chave(E.tela)]?.listas : app.querySelector("main") && listas();
    if (!modo) app.querySelectorAll("[data-h]").forEach(e => { alturas[e.dataset.h] = e.offsetHeight; });
    const [painel, resto] = telas[E.tela]().split("<main>"), v = VOLTAS[E.tela]?.(); montando = true;
    app.className = E.pronto ? "com-menu" : "sem-menu";
    app.innerHTML = `<button class="pular" data-acao="pular">Ir para o conteúdo</button><div class="painel"><div class="barra">${v ? `<button class="volta" data-acao="ir" data-id="${v[0]}">${ICONE.volta}${v[1]}</button>` : LOGO}${E.tela === "ajuda" ? "" : `<button class="volta ajudar" data-acao="ajuda">${ICONE.ajuda}Como usar</button>`}</div>${painel}${D.revisado ? "" : `<p class="revisao">Versão de teste, sem revisão profissional</p>`}</div><main id="conteudo" tabindex="-1">${resto}`
      + (E.pronto ? `<nav aria-label="Menu">${LOGO}<div class="menu">${MENUS[E.fase].map(([i, t]) => `<a href="#${i}" data-acao="ir" data-id="${i}" ${aba(E.tela) === i ? 'aria-current="page"' : ""}>${ICONE[i]}${t}</a>`).join("")}</div></nav>` : "");
    document.title = `${TITULOS[E.tela]} | De Sofá em Sofá`;
    if (abertas) app.querySelectorAll("main details").forEach(d => { const n = nomeDe(d); if (n in abertas) d.open = abertas[n]; });
    partes[E.tela]?.(); montando = false;
    olho?.disconnect(); if (olho && document.getElementById("mini")) olho.observe(app.querySelector(".painel"));
    if (modo) {
      // No "pop" quem devolve a posição é o navegador. Rolar aqui faz o Safari congelar a tela por segundos.
      if (modo !== "pop") scrollTo(0, modo === "volta" ? MEMO[chave(E.tela)]?.y || 0 : 0);
      app.querySelector("h1")?.focus({ preventScroll: true });
    } else {
      if (volta) app.querySelector(volta)?.focus({ preventScroll: true });
      const n = seletor && app.querySelector(seletor), corpo = app.querySelector("main"); scrollTo(0, y0);
      const pulo = n && ref !== undefined ? n.getBoundingClientRect().top - ref : y0 - scrollY;
      // Perto do fim, se a página encurta, o navegador puxa a tela. O piso guarda só o espaço que falta para o ponto tocado ficar parado
      corpo.style.minHeight = Math.ceil(scrollY + pulo + innerHeight - (document.documentElement.scrollHeight - corpo.offsetHeight)) + "px";
      if (Math.abs(pulo) >= 1) scrollBy(0, pulo);
      app.querySelectorAll("[data-h]").forEach(e => { const de = alturas[e.dataset.h]; if (de !== undefined && (!n || e.contains(n) || !(e.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING))) crescer(e, de, e.offsetHeight); });
    }
    continuarToque();
  }

  async function copiarTexto(t) {
      try { await navigator.clipboard.writeText(t); }
      catch { const a = document.createElement("textarea"); a.value = t; document.body.append(a); a.select(); const ok = document.execCommand("copy"); a.remove(); if (!ok) return avisar("Não consegui copiar. Segure o texto para selecionar."); }
      avisar("Texto copiado"); return true;
    }
  const acoes = {
    fase(f) { E.fase = f; if (f === "atender") E.pronto = true; else if (!(C.ler(E.dinheiro) > 0)) { E.pronto = false; return acoes.ir("inicio"); } acoes.ir(f === "atender" ? "trabalho" : "lista"); },
    ir(id, voltando, peloMenu) {
      const antes = E.tela; if (peloMenu && antes === id) return scrollTo({ top: 0, behavior: calmo.matches ? "auto" : "smooth" });
      const recua = VOLTAS[antes]?.()?.[0] === id, foto = antes !== id && !voltando ? retrato() : null, volta = recua || lugar(id) < lugar(antes);
      if (!voltando) lembrar(); E.tela = id; salvar();
      // O endereço muda antes de rolar: é nesta hora que o navegador guarda a posição da tela que ficou para trás
      if (!voltando && location.hash !== "#" + id) history.pushState(null, "", "#" + id);
      mostrar(voltando ? "pop" : recua || peloMenu ? "volta" : "topo"); trocar(foto, volta);
    },
    pular() { document.getElementById("conteudo").focus(); },
    tem(id) { E.tem = E.tem.includes(id) ? E.tem.filter(x => x !== id) : [...E.tem, id]; salvar(); mostrar(); },
    valor(id) { E.dinheiro = id; app.querySelector("#dinheiro").value = id; app.querySelector("#dinheiro").removeAttribute("aria-invalid"); por("erro", ""); salvar(); partes.inicio(); },
    ida(id) { E.ida = id; salvar(); mostrar(); },
    caminho(id) { E.caminho = id; salvar(); mostrar(); },
    montar() {
      const d = C.ler(E.dinheiro), r = C.ler(E.reserva);
      const erro = !(d > 0) ? "Digite quanto você tem. Exemplo: 2.000" : E.reserva.trim() && r === null ? "Confira a reserva. Exemplo: 200" : r !== null && r >= d ? "A reserva precisa ser menor que o dinheiro disponível." : "";
      if (erro) { por("erro", erro); const i = app.querySelector("#dinheiro"); i.setAttribute("aria-invalid", "true"); i.focus(); i.scrollIntoView({ block: "center" }); return; }
      E.pronto = true; E.caminho = ""; acoes.ir("lista");
    },
    desmarcar(grupo) { desmarcar(grupo); salvar(); mostrar(); avisar("Lista pronta para usar de novo"); },
    async copiar(i) { const t = mensagem(+i); if (await copiarTexto(t) && t.includes("[")) avisar("Copiado. Complete o que está entre colchetes"); },
    exportar() {
      const a = document.createElement("a"), u = URL.createObjectURL(new Blob([JSON.stringify(E)], { type: "application/json" }));
      a.href = u; a.download = "de-sofa-em-sofa-copia.json"; a.click(); setTimeout(() => URL.revokeObjectURL(u), 1000); avisar("Cópia guardada nos downloads");
    },
    importar() { document.getElementById("arquivo").click(); },
    apagar() { if (confirm("Apagar tudo deste aparelho? Não dá para desfazer.")) { E = limpar({}); acoes.ir("inicio"); } }
  };
  app.addEventListener("click", ev => { const b = ev.target.closest("[data-acao]"); if (!b) return;
    if (b.tagName === "A") { if (ev.ctrlKey || ev.metaKey || ev.shiftKey) return; ev.preventDefault(); }
    if (b.closest(".menu")) acoes.ir(b.dataset.id, false, true); else acoes[b.dataset.acao](b.dataset.id); });
  // O botão Voltar do celular volta uma tela, em vez de fechar a ferramenta
  const PODE = []; // a Parte 2 diz quais telas dependem de um orçamento aberto
  const permitida = id => !E.pronto || !TELAS.includes(id) ? (E.pronto ? (atende() ? "trabalho" : "lista") : "inicio") : PODE.reduce((t, f) => f(t), id);
  // Quem volta rápido pega a ida ainda animando: encerra tudo antes, para o Safari liberar a tela logo
  addEventListener("popstate", () => { const id = permitida(location.hash.slice(1)); saindo?.remove(); saindo = null; app.getAnimations({ subtree: true }).forEach(a => a.cancel()); pronta = true; try { acoes.ir(id, true); } finally { pronta = false; } if (location.hash !== "#" + id) history.replaceState(null, "", "#" + id); });
  app.addEventListener("input", ev => {
    const { campo: k, preco: p } = ev.target.dataset;
    if (k) { E[k] = ev.target.value; if (E.tela === "inicio") { por("erro", ""); app.querySelector("#dinheiro").removeAttribute("aria-invalid"); } } else if (p) E.precos[p] = ev.target.value; else return;
    salvar(); partes[E.tela]?.();
  });
  document.addEventListener("visibilitychange", () => { if (!document.hidden && E?.tela === "mais" && Date.now() - E.sairEm > 18 * 36e5) mostrar(); });
  // Ao sair de um campo de dinheiro, mostra 2.000 em vez de 2000
  app.addEventListener("focusout", ev => {
    const i = ev.target; if (i.tagName !== "INPUT" || i.previousElementSibling?.textContent !== "R$") return;
    const v = C.ler(i.value), t = v === null ? "" : campo(v);
    if (t && t !== i.value) { i.value = t; i.dispatchEvent(new Event("input", { bubbles: true })); }
  });
  app.addEventListener("change", async ev => {
    const f = ev.target.dataset.feito;
    if (f) { if (ev.target.checked) E.feitos[f] = true; else delete E.feitos[f]; if (f.startsWith("sair")) E.sairEm = Date.now(); salvar(); if (E.tela === "plano") partes.plano(); if (f === "plano3-2" && ev.target.checked) avisar("Agora registre o serviço, logo abaixo"); }
    if (ev.target.id === "arquivo" && ev.target.files[0]) {
      try {
        const x = JSON.parse(await ev.target.files[0].text()); if (x?.v !== 1) throw 0;
        if (confirm("Trocar os dados deste aparelho pelos da cópia?")) { E = limpar(x); acoes.ir(E.tela); avisar("Cópia aberta"); }
      } catch { avisar("Esse arquivo não é uma cópia deste app."); }
      ev.target.value = "";
    }
  });
  globalThis.APP = { EXEMPLO, D, C, app, h, rs, campo, topo, marcas, rotulo, telas, partes, acoes, por, avisar, salvar, mostrar, copiarTexto, preencher, realce, TELAS, LIMPEZAS, VOLTAS, TITULOS, ICONE, PODE, atende, situacao, sofa, desmarcar, get E() { return E; } };
  // Todos os arquivos chegaram? Sem um deles, abrir e salvar apagaria a parte dele. Arquivo novo entra aqui
  APP.inteiro = () => !!(APP.orcamentos && telas.trabalho && APP.comprou && globalThis.CLIENTES && globalThis.KIT && globalThis.AJUDA && partes.recibo);
  document.addEventListener("DOMContentLoaded", () => { if (globalThis.SEM_INTERNET || !APP.inteiro()) return; carregar(); if (E.pronto && location.hash) E.tela = permitida(location.hash.slice(1)); mostrar("topo"); history.replaceState(null, "", "#" + E.tela); });
})();
