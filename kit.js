// Kit Profissionalização (upsell): retorno, pós-serviço, recibo, garantia e tabela de preços.
// {chaves} entram sozinhas a partir do orçamento; [colchetes] a pessoa completa.
// Recibo segue o art. 320 do Código Civil; garantia, o art. 50 do CDC. Fontes e pontos a revisar em ../versoes-por-compra.md
(function () {
  const retorno = [
    ["Perguntar se chegou", "Um ou dois dias depois de mandar o valor.", "Oi, {cliente}! Conseguiu ver o valor que te mandei da limpeza? Se ficou alguma dúvida, me fala que eu te explico."],
    ["Oferecer um horário", "Só se o horário existir mesmo.", "Oi, {cliente}! Tô organizando minha agenda e tenho horário [na quinta de manhã]. Quer que eu separe pra você?"],
    ["Achou caro", "Antes de dar desconto, ofereça fazer menos.", "Entendi, {cliente}. Se quiser gastar menos agora, posso fazer só [o sofá] e deixar o resto pra depois. Aí fica [R$ 000]. O que acha?"],
    ["Vai falar com alguém", "Quando a pessoa diz que vai pensar ou conversar em casa.", "Claro, {cliente}, conversa com calma! O valor que te passei vale até {validade}. Posso te chamar [na sexta] pra saber?"],
    ["Última mensagem", "Depois desta, pare de chamar.", "Oi, {cliente}! Não quero te encher, então não vou mais te chamar sobre a limpeza 😊 Se ainda quiser fazer, é só me falar por aqui. Abraço!"]
  ];
  const pos = [
    ["Cuidados depois da limpeza", "No dia do serviço, antes de ir embora.", "Prontinho, {cliente}! Pra cuidar bem do que a gente fez hoje: {cuidados}\n\nQualquer dúvida, me chama."],
    ["Saber se está tudo certo", "No dia seguinte.", "Oi, {cliente}! Aqui é {nome}. Tá tudo certo por aí depois da limpeza? Se notar alguma coisa diferente, me manda uma foto."],
    ["Responder uma reclamação", "Peça a foto antes de prometer algo.", "Poxa, {cliente}, que bom que você me avisou. Me manda uma foto de onde não ficou bom? Vou olhar e já te falo como a gente resolve."],
    ["Lembrete para refazer", "Quando já passou um bom tempo.", "Oi, {cliente}! Aqui é {nome}, que fez a limpeza aí em {mes}. Como tá tudo? Se achar que já tá na hora de fazer de novo, me chama que a gente vê um dia."],
    ["Marcar antes de uma data", "Festa, feriado ou visita.", "Oi, {cliente}! Aqui é {nome}. Tô montando minha agenda de [dezembro]. Quer deixar a limpeza marcada antes [das festas]?"]
  ];
  const GARANTIA = {
    cobre: "Se alguma parte do que foi combinado ficar sem fazer ou ficar mal feita, volto e refaço essa parte sem cobrar.",
    nao: "Mancha, desgaste ou defeito que já existia e foi avisado antes do serviço. Sujeira ou derramamento que aconteceu depois.",
    fazer: "Me avisar dentro do prazo, mandar uma foto e seguir os cuidados combinados.",
    lei: "Esta garantia é um extra. Ela não substitui nem diminui os direitos que o Código de Defesa do Consumidor já dá a você."
  };
  // Valor por extenso, como se usa em recibo. Vai até 999.999,99
  const UN = "zero um dois três quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split(" "), DEZ = ",,vinte,trinta,quarenta,cinquenta,sessenta,setenta,oitenta,noventa".split(","), CEM = ",cento,duzentos,trezentos,quatrocentos,quinhentos,seiscentos,setecentos,oitocentos,novecentos".split(",");
  const ate999 = n => n === 100 ? "cem" : [n > 99 && CEM[Math.floor(n / 100)], n % 100 && (n % 100 < 20 ? UN[n % 100] : DEZ[Math.floor(n % 100 / 10)] + (n % 10 ? " e " + UN[n % 10] : ""))].filter(Boolean).join(" e ");
  function extenso(v) {
    const c = Math.round(v * 100), r = Math.floor(c / 100), x = c % 100, mil = Math.floor(r / 1000), u = r % 1000;
    if (!(c > 0) || r > 999999) return "";
    const reais = [mil && (mil === 1 ? "mil" : ate999(mil) + " mil"), u && ate999(u)].filter(Boolean).join(mil && u && (u < 100 || u % 100 === 0) ? " e " : " ");
    return [r && `${reais} ${r === 1 ? "real" : "reais"}`, x && `${ate999(x)} ${x === 1 ? "centavo" : "centavos"}`].filter(Boolean).join(" e ");
  }
  const DATA = /^(\d{4})-(\d\d)-(\d\d)$/, iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const somar = (data, dias) => { const m = DATA.exec(data); return m ? iso(new Date(+m[1], m[2] - 1, +m[3] + dias)) : ""; }, br = data => { const m = DATA.exec(data); return m ? `${m[3]}/${m[2]}/${m[1]}` : ""; };
  // Quem foi atendido há mais de X meses e ainda não recebeu o lembrete
  function lembrar(servicos, meses, feitos, agora = Date.now()) { if (!(meses >= 1)) return []; const d = new Date(agora); d.setMonth(d.getMonth() - Math.floor(meses)); return servicos.filter(s => s.data <= d.getTime() && !feitos.includes(s.data)).sort((a, b) => a.data - b.data); }
  // Traço do SVG. No documento, a assinatura encolhe para caber em 600 x 200, encostada na linha, sem deformar
  const caminho = l => l.map(r => { let d = ""; for (let i = 0; i < r.length; i += 2) d += `${i ? "L" : "M"}${r[i]} ${r[i + 1]}`; return r.length === 2 ? d + "l1 1" : d; }).join("");
  function encaixar(l) {
    const p = [[], []]; l.forEach(r => r.forEach((v, i) => p[i % 2].push(v))); if (!p[0].length) return [];
    const x = Math.min(...p[0]), fim = Math.max(...p[1]), s = Math.min(1, 580 / (Math.max(...p[0]) - x || 1), 180 / (fim - Math.min(...p[1]) || 1));
    return l.map(r => r.map((v, i) => Math.round(i % 2 ? 190 - (fim - v) * s : 10 + (v - x) * s)));
  }
  globalThis.KIT = { encaixar, retorno, pos, GARANTIA, extenso, somar, br, iso, lembrar };
  if (typeof APP === "undefined") return; // testes.js só confere textos e contas

  const { D, C, app, h, rs, topo, rotulo, telas, partes, acoes, por, avisar, salvar, mostrar, copiarTexto, TELAS, LIMPEZAS, VOLTAS, PODE, atende, orcamentos: O, documento } = APP;
  const DOCS = ["recibo", "garantia", "tabela"], PAGO = ["Pix", "dinheiro", "cartão", "transferência"], CAMPOS = ["cliente", "docCliente", "servico", "valor", "data", "pago"];
  const K = () => APP.E.kp, orcDe = () => APP.E.orcs.find(o => o.id === K().de), tem = p => APP.comprou(p);
  TELAS.push(...DOCS);
  PODE.push(id => DOCS.includes(id) && !tem(id) ? "orcar" : id);
  for (const d of ["recibo", "garantia"]) VOLTAS[d] = () => orcDe() && K().de === APP.E.orc ? ["proposta", "Proposta"] : ["orcar", "Orçamentos"];
  VOLTAS.tabela = () => ["orcar", "Orçamentos"];
  LIMPEZAS.push((x, e) => {
    const t = (v, m) => typeof v === "string" ? v.slice(0, m) : undefined, k = x?.kp || {}, ids = ["avulso", ...e.orcs.map(o => o.id)];
    e.kp = { de: ids.includes(k.de) ? k.de : "avulso", docs: {}, gar: {}, meuDoc: t(k.meuDoc, 20) || "", obs: t(k.obs, 300) || "", meses: t(k.meses, 3) ?? "6", fora: D.pecas.map(p => p[0]).filter(i => Array.isArray(k.fora) && k.fora.includes(i)),
      lembrados: Array.isArray(k.lembrados) ? k.lembrados.filter(Number.isFinite).slice(-1000) : [], assina: [] };
    for (const i of ids) if (k.docs && Object.hasOwn(k.docs, i)) { const d = {}; for (const c of CAMPOS) { const v = t(k.docs[i]?.[c], 200); if (v !== undefined) d[c] = v; } e.kp.docs[i] = d; }
    for (const c of ["prazo", "cobre", "nao", "fazer"]) { const v = t(k.gar?.[c], 400); if (v !== undefined) e.kp.gar[c] = v; }
    if (Array.isArray(k.assina)) e.kp.assina = k.assina.slice(0, 40).filter(Array.isArray).map(r => r.filter(Number.isFinite).slice(0, 1200)).filter(r => r.length > 1 && r.length % 2 === 0);
    if (DOCS.includes(e.tela) && !tem(e.tela)) e.tela = "orcar";
  });

  // ---- Dados do documento: vale o que a pessoa digitou; o resto vem do orçamento ----
  const pecasDe = o => O.calcular(o).linhas.filter(l => !l.tipo || l.tipo === "peca").map(l => (l.qtd > 1 ? l.qtd + " × " : "") + l.nome).join(", ");
  function base(o) {
    if (!o) return { data: iso(new Date()) };
    const s = APP.E.servicos_feitos.find(s => s.orc === o.id), v = s ? s.recebido : O.calcular(o).total;
    return { cliente: o.cliente.trim(), servico: `Limpeza de estofado: ${pecasDe(o)}`, valor: APP.campo(v), data: iso(s ? new Date(s.data) : new Date()) };
  }
  const doc = () => ({ ...Object.fromEntries(CAMPOS.map(c => [c, ""])), ...base(orcDe()), ...K().docs[K().de] });
  const gar = () => ({ prazo: "", cobre: GARANTIA.cobre, nao: GARANTIA.nao, fazer: GARANTIA.fazer, ...K().gar });
  const ou = (v, t) => v.trim() || `[${t}]`, eu = () => ou(APP.E.nome, "seu nome"), tel = () => APP.E.cfg.telefone.trim(), quem = (...l) => l.filter(Boolean).join(" · ");
  const assinatura = () => ["assinatura", "", { nome: eu(), traco: caminho(encaixar(K().assina)) }];
  const CONTEUDO = {
    recibo() {
      const d = doc(), v = C.ler(d.valor);
      return { titulo: "Recibo", quem: quem(eu(), K().meuDoc.trim(), tel()), blocos: [
        ["texto", v > 0 ? rs(v) : "[valor]", `Recebi de ${ou(d.cliente, "nome do cliente")}${d.docCliente.trim() ? `, CPF ou CNPJ ${d.docCliente.trim()},` : ""} o valor de ${v > 0 ? `${rs(v)} (${extenso(v)})` : "[valor]"}${d.pago ? `, por ${d.pago}` : ""}.`],
        ["texto", "Referente a", ou(d.servico, "serviço feito")], ["texto", "Data e lugar do pagamento", `${br(d.data) || "[data]"}, ${ou(APP.E.cidade, "sua cidade")}`], assinatura()] };
    },
    garantia() {
      const d = doc(), g = gar(), n = Math.floor(C.ler(g.prazo) || 0);
      return { titulo: "Garantia do serviço", quem: quem(eu(), K().meuDoc.trim(), tel()), blocos: [
        ["texto", "Serviço", `${ou(d.servico, "serviço feito")}\nCliente: ${ou(d.cliente, "nome do cliente")}\nFeito em: ${br(d.data) || "[data]"}`],
        ["texto", "Prazo", n ? `${n} ${n === 1 ? "dia" : "dias"}, até ${br(somar(d.data, n)) || "[data]"}` : "[prazo em dias]"], ["texto", "O que a garantia cobre", ou(g.cobre, "o que cobre")], ...(g.nao.trim() ? [["texto", "O que ela não cobre", g.nao.trim()]] : []),
        ...(g.fazer.trim() ? [["texto", "O que cabe ao cliente", g.fazer.trim()]] : []), ["texto", "Como usar", `Fale comigo pelo telefone ou WhatsApp ${tel() || "[seu telefone]"}. O atendimento é no mesmo endereço em que o serviço foi feito.`], ["texto", "Seus direitos", GARANTIA.lei], assinatura()] };
    },
    tabela() {
      const c = APP.E.cfg, p = v => C.ler(v) ?? 0, l = comPreco().filter(([i]) => !K().fora.includes(i)).map(([i, t]) => ({ nome: i === "tapete" ? "Tapete, por m²" : t, valor: rs(p(c.pecas[i].preco)), motivo: "" }));
      const regras = [p(c.regra.minimo) && `Atendimento mínimo: ${rs(p(c.regra.minimo))}.`, p(c.regra.kmPreco) && `Deslocamento: ${p(c.regra.kmGratis) ? `sem custo até ${c.regra.kmGratis} km, contando ida e volta. Depois, ` : ""}${rs(p(c.regra.kmPreco))} por km.`, "Mancha, pelo de animal e tecido delicado podem mudar o valor. Me manda uma foto que eu confirmo antes.", K().obs.trim()].filter(Boolean).join("\n");
      return { titulo: "Tabela de preços", quem: quem(eu(), tel(), APP.E.cidade.trim()), blocos: [["valores", "Valores a partir de", l], ["texto", "Bom saber", regras]], validade: `Preços de ${new Date().toLocaleDateString("pt-BR")}` };
    }
  };
  const comPreco = () => D.pecas.filter(([i]) => C.ler(APP.E.cfg.pecas[i].preco) > 0);
  // O que não pode faltar antes de mandar: [campo na tela, aviso]
  function falta(t) {
    const d = doc(), E = APP.E, g = gar();
    if (t === "tabela") return !E.nome.trim() ? ["nome", "Preencha o seu nome."] : comPreco().every(([i]) => K().fora.includes(i)) ? ["", "Escolha pelo menos uma peça."] : null;
    return (!d.cliente.trim() && ["doc.cliente", "Preencha o nome do cliente."]) || (!d.servico.trim() && ["doc.servico", "Descreva o serviço."]) || (!br(d.data) && ["doc.data", "Preencha a data."])
      || (t === "recibo" && (!(C.ler(d.valor) > 0) && ["doc.valor", "Preencha o valor recebido."] || !extenso(C.ler(d.valor)) && ["doc.valor", "Confira o valor recebido."] || !E.cidade.trim() && ["cidade", "Preencha a cidade."]))
      || (t === "garantia" && (!(C.ler(g.prazo) >= 1 && C.ler(g.prazo) <= 3650) && ["gar.prazo", "Escolha o prazo em dias."] || !g.cobre.trim() && ["gar.cobre", "Diga o que a garantia cobre."] || !tel() && ["cfg.telefone", "Preencha o seu telefone."]))
      || (!E.nome.trim() && ["nome", "Preencha o seu nome."]) || null;
  }

  // ---- Telas ----
  const ler = c => { const [a, b] = c.split("."); return a === "doc" ? doc()[b] : a === "gar" ? gar()[b] : K()[a]; };
  const cx = (c, extra = 'maxlength="60"', antes = "") => `<span class="entrada">${antes ? `<span>${antes}</span>` : ""}<input name="${c}" data-k="${c}" value="${h(ler(c))}" ${extra} autocomplete="off"></span>`;
  const area = c => `<textarea class="area" name="${c}" data-k="${c}" rows="3" maxlength="400">${h(ler(c))}</textarea>`;
  const meu = (c, v, attr, extra) => `<span class="entrada"><input name="${c}" ${attr}="${c}" value="${h(v)}" ${extra}></span>`;
  const bt = (acao, id, t, cl = "leve") => `<button class="${cl}" data-acao="${acao}" ${id ? `data-id="${id}"` : ""}>${t}</button>`;
  const enviar = bt("enviarDoc", "", "Enviar imagem", "principal sol");
  const deMim = (cidade, documento) => `<section><h2>Quem faz o serviço</h2><p class="dica">Preencha uma vez. Vale para todos os documentos.</p>${rotulo("Seu nome", "", meu("nome", APP.E.nome, "data-campo", 'maxlength="40" autocomplete="name"'))}${rotulo("Seu telefone", "", meu("cfg.telefone", APP.E.cfg.telefone, "data-c", 'type="tel" maxlength="30" autocomplete="tel"'))}
    ${cidade ? rotulo("Sua cidade", "", meu("cidade", APP.E.cidade, "data-campo", 'maxlength="40" autocomplete="off"')) : ""}${documento ? rotulo("Seu CPF ou CNPJ", "Opcional.", cx("meuDoc", 'maxlength="20"')) + `<details><summary>Sua assinatura <b id="assinou"></b></summary><p class="dica">Assine com o dedo. Fica guardada só neste aparelho. Sem ela, o documento sai com a linha para assinar à mão.</p><div class="quadro" role="img" aria-label="Espaço para assinar com o dedo"><svg viewBox="0 0 600 400" aria-hidden="true"><path></path></svg></div><div class="botoes">${bt("limparAssina", "", "Apagar assinatura")}</div></details>` : ""}</section>`;
  const fim = `<h2 class="previa">Como o cliente recebe</h2><div id="papel"></div>${bt("copiarDoc", "", "Copiar em texto", "leve cheio")}`;
  const outro = () => orcDe() ? "" : `<div class="botoes">${bt("outroCliente", "", "Limpar para outro cliente")}</div>`;
  telas.recibo = () => { const d = doc(); return topo("Recibo", orcDe() ? "Os dados vieram do orçamento. Confira antes de mandar." : "Preencha e mande para quem pagou.", enviar) + `<main>
    <section><h2>O pagamento</h2>${rotulo("Quem pagou", "", cx("doc.cliente"))}${rotulo("CPF ou CNPJ de quem pagou", "Opcional. Só se a pessoa pedir.", cx("doc.docCliente", 'maxlength="20"'))}${rotulo("Valor recebido", "", cx("doc.valor", 'inputmode="decimal"', "R$"))}${rotulo("Data do pagamento", "", cx("doc.data", 'type="date"'))}
    <p class="sub">Como a pessoa pagou?</p><div class="fichas">${PAGO.map(p => `<button class="ficha" data-acao="pago" data-id="${p}" aria-pressed="${d.pago === p}">${p[0].toUpperCase() + p.slice(1)}</button>`).join("")}</div>${rotulo("Serviço", "", area("doc.servico"))}${outro()}</section>
    ${deMim(true, true)}${fim}<p class="dica">O recibo prova que a pessoa pagou. Ele não substitui a nota fiscal quando ela é obrigatória, por exemplo, para MEI que atende empresa. Na dúvida, fale com um contador.</p></main>`; };
  telas.garantia = () => topo("Garantia do serviço", "Entregue junto com o serviço, já preenchida.", enviar) + `<main>
    <section><h2>O serviço</h2>${rotulo("Cliente", "", cx("doc.cliente"))}${rotulo("Data do serviço", "", cx("doc.data", 'type="date"'))}${rotulo("Serviço", "", area("doc.servico"))}${outro()}</section>
    <section><h2>Sua garantia</h2><p class="dica">Só prometa o que você vai cumprir. Estes textos ficam guardados para os próximos clientes.</p>${rotulo("Prazo em dias", "Você escolhe. É um extra: o direito que a lei dá ao cliente continua valendo.", cx("gar.prazo", 'inputmode="numeric" maxlength="4"'))}${rotulo("O que ela cobre", "", area("gar.cobre"))}${rotulo("O que ela não cobre", "Avise antes do serviço o que já estava com problema.", area("gar.nao"))}${rotulo("O que cabe ao cliente", "", area("gar.fazer"))}</section>
    ${deMim(false, true)}${fim}<p class="dica">Dar esta garantia é opcional. Se você der, a lei pede que seja por escrito. Se causar um dano, você continua responsável, mesmo que o texto diga outra coisa.</p></main>`;
  telas.tabela = () => { const l = comPreco(); return topo("Tabela de preços", "Os valores vêm de Meus preços. Mudou lá, muda aqui.", l.length ? enviar : "") + `<main>
    <section><h2>O que mostrar</h2>${l.length ? `<p class="dica">Toque para tirar ou colocar uma peça.</p><div class="fichas">${l.map(([i, t]) => `<button class="ficha" data-acao="naTabela" data-id="${i}" aria-pressed="${!K().fora.includes(i)}">${t}</button>`).join("")}</div>${rotulo("Recado no fim", "Opcional.", `<textarea class="area" name="obs" data-k="obs" rows="2" maxlength="300" placeholder="Ex.: atendo de segunda a sábado">${h(K().obs)}</textarea>`)}` : `<p class="dica">Você ainda não colocou nenhum preço.</p>`}<div class="botoes">${bt("ir", "precos", l.length ? "Mudar preços" : "Preencher meus preços")}</div></section>
    ${l.length ? deMim(true, false) + fim : ""}</main>`; };
  // Dentro do quadro o dedo só desenha. O CSS touch-action sozinho não basta em todo aparelho; e o
  // aviso ao navegador fica só no quadro, porque no app inteiro deixaria a rolagem lenta.
  const segurar = ev => { if (ev.cancelable) ev.preventDefault(); };
  function assinar() {
    const q = app.querySelector(".quadro"); if (q) q.firstChild.firstChild.setAttribute("d", caminho(K().assina));
    if (q && !q.presa) { q.presa = true; for (const t of ["touchstart", "touchmove"]) q.addEventListener(t, segurar, { passive: false }); }
    por("assinou", K().assina.length ? "✓ Pronta" : "Falta");
  }
  for (const t of DOCS) partes[t] = () => { por("papel", documento.papel(CONTEUDO[t]())); assinar(); };

  // ---- Mensagens ----
  const LISTA = { r: retorno, p: pos };
  const mesDe = t => new Date(t).toLocaleDateString("pt-BR", { month: "long" });
  function contexto(o) {
    const s = o && APP.E.servicos_feitos.find(s => s.orc === o.id), cui = APP.E.cfg.cuidados.trim();
    return { cliente: o?.cliente.trim() || "[nome da pessoa]", nome: eu(), cidade: ou(APP.E.cidade, "sua cidade"), validade: o ? documento.conteudo(o).validade.replace(/\D*/, "") : "[dia]", mes: s ? mesDe(s.data) : "[mês]", cuidados: cui || "[seus cuidados, como o tempo para secar]" };
  }
  // "r-0" é mensagem da lista; na proposta aberta, entra com os dados daquele cliente
  const daVez = () => APP.E.tela === "proposta" ? O.atual() : null;
  const montar = (id, o = daVez(), tela) => { const [q, i] = id.split("-"), x = contexto(o), t = LISTA[q][i][2]; return (tela ? h(t) : t).replace(/\{(\w+)\}/g, (_, k) => tela ? `<mark>${h(x[k])}</mark>` : x[k]); };
  const lista = q => LISTA[q].map(([t, quando], i) => `<details><summary>${t}</summary><p class="dica">${quando}</p><p class="balao corrido" data-kit="${q}-${i}">${montar(`${q}-${i}`, undefined, true)}</p><div class="botoes">${bt("copiarKit", `${q}-${i}`, "Copiar mensagem")}</div></details>`).join("");
  const teste = () => VERSOES.teste && !tem("retorno") ? `<section><h2>Kit Profissionalização</h2><p class="dica">Só para teste. Quem compra o kit vê aqui retorno, pós-serviço, recibo, garantia e tabela de preços.</p><div class="botoes">${bt("simular", "profissional", "Ver como quem comprou")}</div></section>` : "";
  const antes = (html, marca, novo) => { const i = html.lastIndexOf(marca); return i < 0 ? html : html.slice(0, i) + novo + html.slice(i); };

  const cliente = telas.cliente, refaz = partes.cliente;
  telas.cliente = () => antes(cliente(), '<div id="mensagens">', (tem("retorno") ? `<section><h2>Mandou o valor e a pessoa sumiu</h2><p class="dica">Espere um ou dois dias entre uma mensagem e outra. Abrindo a proposta em Orçar, o nome do cliente já entra sozinho.</p>${lista("r")}</section>` : "")
    + (tem("posservico") ? `<section><h2>Cuidar de quem você já atendeu</h2><p class="dica">Os cuidados vêm de Meus preços, em “Cuidados depois do serviço”.</p>${lista("p")}</section>` : ""));
  partes.cliente = () => { refaz(); app.querySelectorAll("[data-kit]").forEach(e => { e.innerHTML = montar(e.dataset.kit, undefined, true); }); };

  const abas = (de, l) => `<div class="abas">${l.map(([id, t, p]) => `<button class="aba" data-acao="documento" data-id="${id}.${de}"><span><strong>${t}</strong><small>${p}</small></span></button>`).join("")}</div>`;
  const proposta = telas.proposta;
  telas.proposta = () => {
    const o = O.atual(), s = o.situacao; let novo = "";
    if (s === "enviada" && tem("retorno")) novo = `<section><h2>Sem resposta?</h2><p class="dica">Mensagens já com o nome do cliente.</p>${lista("r")}</section>`;
    if ((s === "fechada" || s === "feita") && tem("recibo")) novo = `<section><h2>Documentos</h2>${abas(o.id, [["garantia", "Garantia do serviço", "Entregue junto com o serviço"], ["recibo", "Recibo", "Depois que a pessoa pagar"]])}</section>`;
    if (s === "feita" && tem("posservico")) novo += `<section><h2>Depois do serviço</h2><p class="dica">Mensagens já com o nome do cliente.</p>${lista("p")}</section>`;
    // Nunca vazio: se a página encurtasse, o botão tocado sairia do lugar
    if (!novo && tem("retorno")) novo = `<section><h2>Próximo passo</h2><p class="dica">${{ rascunho: "Mande a proposta e marque Enviada. Aqui aparecem as mensagens para quem não responder.", fechada: "Faça o serviço e marque Serviço feito. Aqui aparecem as mensagens para depois da limpeza.", perdida: "Pergunte o motivo e anote. Se foi o preço, na próxima ofereça fazer menos antes de dar desconto." }[s]}</p></section>`;
    return antes(proposta(), '<div class="botoes"><button class="leve perigo"', `<div data-h="kit">${novo}</div>`);
  };
  const orcar = telas.orcar;
  telas.orcar = () => antes(orcar(), "</main>", tem("recibo") ? `<section><h2>Documentos</h2><p class="dica">Para um cliente que já tem orçamento, abra o orçamento: os dados entram sozinhos.</p>${abas("avulso", [["tabela", "Tabela de preços", "Para mandar a quem pergunta"], ["recibo", "Recibo", "Sem orçamento salvo"], ["garantia", "Garantia do serviço", "Sem orçamento salvo"]])}</section>` : teste());

  // ---- Lembrete para refazer, no Início de quem já atende ----
  const trabalho = telas.trabalho, meio = partes.trabalho;
  telas.trabalho = () => antes(trabalho(), "<section><h2>Suas metas", tem("posservico") && APP.E.servicos_feitos.length ? `<section><h2>Hora de lembrar</h2><div id="refazer"></div>${rotulo("Avisar depois de quantos meses?", "Você escolhe. Vazio, não avisamos.", cx("meses", 'inputmode="numeric" maxlength="3"'))}</section>` : "");
  partes.trabalho = () => {
    meio(); if (!document.getElementById("refazer")) return; const l = lembrar(APP.E.servicos_feitos, C.ler(K().meses), K().lembrados);
    por("refazer", l.length ? `<ul class="lista">${l.slice(0, 5).map(s => `<li><strong>${h(s.nome.trim() || "Serviço")}</strong><p class="dica">Feito em ${new Date(s.data).toLocaleDateString("pt-BR")}</p><div class="botoes">${bt("copiarLembrete", String(s.data), "Copiar lembrete")}${bt("lembrei", String(s.data), "Já falei")}</div></li>`).join("")}</ul>${l.length > 5 ? `<p class="dica">E mais ${l.length - 5}. Aparecem conforme você avança.</p>` : ""}` : `<p class="dica">Ninguém para lembrar agora. Quando chegar a hora, o cliente aparece aqui com a mensagem pronta.</p>`);
  };

  // ---- Ações ----
  const copiar = async t => { if (await copiarTexto(t) && t.includes("[")) avisar("Copiado. Complete o que está entre colchetes"); };
  // Leva até o campo que falta, em vez de só reclamar
  function conferir() {
    const f = falta(APP.E.tela); if (!f) return true; avisar(f[1]);
    const c = f[0] && app.querySelector(`main [name="${f[0]}"]`); if (c) { c.focus({ preventScroll: true }); c.scrollIntoView({ block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); } return false;
  }
  const guardar = (c, v) => { const [a, b] = c.split("."), k = K(); if (a === "doc") (k.docs[k.de] ??= {})[b] = v; else if (a === "gar") k.gar[b] = v; else k[a] = v; salvar(); };
  Object.assign(acoes, {
    documento(x) { const [t, de] = x.split("."); if (t !== "tabela") K().de = de; acoes.ir(t); },
    pago(p) { guardar("doc.pago", doc().pago === p ? "" : p); mostrar(); },
    naTabela(i) { const k = K(); k.fora = k.fora.includes(i) ? k.fora.filter(x => x !== i) : [...k.fora, i]; salvar(); mostrar(); },
    outroCliente() { delete K().docs.avulso; salvar(); mostrar(); avisar("Pronto para outro cliente"); },
    limparAssina() { K().assina = []; salvar(); partes[APP.E.tela](); },
    enviarDoc() { const t = APP.E.tela; if (conferir()) documento.enviar(CONTEUDO[t](), `${t}.png`, app.querySelector("[data-acao=enviarDoc]")); },
    copiarDoc() { if (conferir()) copiarTexto(documento.emTexto(CONTEUDO[APP.E.tela]())); },
    copiarKit(id) { return copiar(montar(id)); },
    copiarLembrete(d) { const s = APP.E.servicos_feitos.find(s => s.data === +d), o = APP.E.orcs.find(o => o.id === s.orc); return copiar(montar("p-3", o || null).replace("[mês]", mesDe(s.data))); },
    lembrei(d) { K().lembrados.push(+d); salvar(); partes.trabalho(); }
  });
  const apagarOrc = acoes.apagarOrc;
  acoes.apagarOrc = () => { const id = APP.E.orc; apagarOrc(); if (!APP.E.orcs.some(o => o.id === id)) { delete K().docs[id]; if (K().de === id) K().de = "avulso"; salvar(); } };
  app.addEventListener("input", ev => { const c = ev.target.dataset.k; if (!c) return; guardar(c, ev.target.value); partes[APP.E.tela]?.(); });

  // Assinar com o dedo: guarda os pontos do traço, não uma foto
  let risco = null, dedo = null; // um dedo por vez: a palma ou um segundo dedo não entram no traço
  const ponto = ev => { const q = ev.target.closest(".quadro").getBoundingClientRect(), n = (v, m) => Math.round(Math.min(m, Math.max(0, v))); risco.push(n((ev.clientX - q.left) / q.width * 600, 600), n((ev.clientY - q.top) / q.height * 400, 400)); app.querySelector(".quadro path").setAttribute("d", caminho(K().assina)); };
  app.addEventListener("pointerdown", ev => { const q = ev.target.closest(".quadro"); if (!q || risco || K().assina.length >= 40) return; q.setPointerCapture(ev.pointerId); dedo = ev.pointerId; risco = []; K().assina.push(risco); ponto(ev); });
  app.addEventListener("pointermove", ev => { if (risco && ev.pointerId === dedo && ev.target.closest(".quadro") && risco.length < 1200) ponto(ev); });
  for (const t of ["pointerup", "pointercancel"]) app.addEventListener(t, ev => { if (!risco || ev.pointerId !== dedo) return; risco = null; salvar(); partes[APP.E.tela]?.(); });
})();
