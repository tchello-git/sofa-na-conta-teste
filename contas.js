// Contas puras, sem tela. Testadas em testes.js
(function () {
  const cent = v => Math.round((v + Number.EPSILON) * 100) / 100;

  // "1.500", "1500,50", "R$ 1.500,00" e "20.5" viram número; vazio ou inválido vira null
  function ler(txt) {
    let t = String(txt ?? "").replace(/[R$\s]/g, "");
    if (!t) return null;
    if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
    const n = Number(t);
    return Number.isFinite(n) && n <= 9999999 ? cent(n) : null;
  }

  // Lista e total de cada caminho, já sem o que a pessoa tem
  function caminhos(dados, { dinheiro, reserva, tem = [], precos = {} }) {
    const livre = cent(Math.max(0, dinheiro - reserva));
    const preco = (id, padrao) => precos[id] ?? padrao;
    const basico = dados.basico.map(i => ({ ...i, preco: preco(i.id, i.preco), tem: tem.includes(i.id) }));
    const outros = cent(basico.filter(i => !i.tem).reduce((s, i) => s + i.preco, 0));
    const monta = (id, maquina) => {
      const total = cent(outros + (maquina.tem ? 0 : maquina.preco));
      return { id, nome: maquina.nome, maquina, itens: basico, outros, total, livre,
        cabe: total <= livre, falta: cent(Math.max(0, total - livre)), folga: cent(Math.max(0, livre - total)) };
    };
    if (tem.includes("extratora"))
      return [monta("tenho", { nome: "Completar o que falta", item: "Extratora", preco: 0, tem: true, porque: "Você já tem." })];
    return ["alugar", "enxuto", "profissional"].map(id =>
      monta(id, { ...dados.maquinas[id], preco: preco(id, dados.maquinas[id].preco), tem: false }));
  }

  // Maior caminho que cabe; null quando nenhum cabe
  function recomendado(lista) {
    return [...lista].reverse().find(c => c.cabe) || null;
  }

  // Quantos serviços pagam a compra. No aluguel, a diária é dividida pelos clientes do dia.
  function conta({ compra, preco, produto, deslocamento, taxa, fixos = 0, servicos = null, diaria = 0, clientesDia = 1 }) {
    const diariaParte = diaria / Math.max(1, clientesDia);
    const sobra = cent(preco - produto - deslocamento - preco * taxa / 100 - diariaParte);
    const fecha = sobra > 0;
    const mes = n => cent(n * sobra - fixos);
    return { sobra, fecha, diariaParte: cent(diariaParte),
      paga: fecha ? Math.ceil(cent(compra) / sobra - 1e-9) : null,
      pesoDeslocamento: preco > 0 ? deslocamento / preco : 0,
      cenarios: servicos === null ? null : { metade: mes(Math.floor(servicos / 2)), informado: mes(servicos), nenhum: mes(0) } };
  }

  // Preço que cobre os custos e ainda deixa a sobra desejada. taxa e sobra em %.
  function sugerir({ produto, horas, hora, fixo = 0, ajudante = 0, taxa, sobra }) {
    const resto = 1 - (taxa + sobra) / 100;
    return resto > 0 ? cent((produto + fixo + ajudante + horas * hora) / resto) : null;
  }

  // Orçamento completo. pecas: { nome, qtd, m2?, minimo?, preco, horas, produto } por unidade (ou por m²)
  function orcamento({ pecas, acrescimos = [], km = 0, regra = {}, num = null, desconto = 0, horas = null, produto = null }) {
    const linhas = pecas.map(p => {
      const unidade = p.m2 != null ? Math.max(p.minimo || 0, cent(p.m2 * p.preco)) : p.preco;
      return { tipo: "peca", nome: p.nome, qtd: p.qtd, valor: cent(unidade * p.qtd) };
    });
    for (const a of acrescimos) if (a.valor > 0) linhas.push({ tipo: "acrescimo", nome: a.nome, motivo: a.motivo, valor: a.valor });
    const deslocamento = cent(Math.max(0, km - (regra.kmGratis || 0)) * (regra.kmPreco || 0));
    if (deslocamento) linhas.push({ tipo: "deslocamento", nome: "Deslocamento", valor: deslocamento });
    let total = cent(linhas.reduce((s, l) => s + l.valor, 0));
    if (pecas.length && total < (regra.minimo || 0)) { linhas.push({ tipo: "minimo", nome: "Complemento do valor mínimo", valor: cent(regra.minimo - total) }); total = regra.minimo; }
    const desc = Math.min(Math.max(0, desconto), total);
    if (desc) { linhas.push({ tipo: "desconto", nome: "Desconto", valor: -desc }); total = cent(total - desc); }
    const soma = k => cent(pecas.reduce((s, p) => s + p[k] * p.qtd * (p.m2 ?? 1), 0));
    const r = { linhas, total, deslocamento, horas: horas ?? soma("horas"), produto: produto ?? soma("produto") };
    if (!num) return r;
    const custos = { produto: r.produto, caminho: cent(km * num.km), fixo: cent(num.fixos / num.servicos), ajudante: num.ajudante || 0, tempo: cent(r.horas * num.hora), taxa: cent(total * num.taxa / 100) };
    const custo = cent(Object.values(custos).reduce((s, v) => s + v, 0)), sobra = cent(total - custo);
    return { ...r, custos, custo, sobra, empata: num.taxa < 100 ? Math.ceil((custo - custos.taxa) / (1 - num.taxa / 100) * 100 - 1e-6) / 100 : null,
      sinal: sobra < 0 ? "vermelho" : total > 0 && sobra / total * 100 + 1e-9 >= num.sobra ? "verde" : "amarelo" };
  }

  // Compara o que a pessoa marcou com o que o cliente do treino disse
  function corrigir(caso, resposta) {
    const certo = [], rever = [], perguntar = [];
    const item = (ok, sim, nao) => ok ? certo.push(sim) : rever.push(nao);
    const p = resposta.pecas;
    item(p.length === 1 && p[0].tipo === caso.peca && p[0].qtd === caso.qtd, "Peça e quantidade", `Peça e quantidade: era ${caso.pecaTexto}`);
    item(resposta.km === caso.km, "Ida e volta", `Ida e volta: ${caso.km / 2} km para ir e ${caso.km / 2} km para voltar são ${caso.km} km`);
    for (const a of caso.acrescimos) item(resposta.acrescimos.includes(a.id), a.nome, `${a.nome}: ${a.dica}`);
    for (const a of resposta.acrescimos) if (!caso.acrescimos.some(x => x.id === a)) perguntar.push(a);
    item(resposta.etiqueta === caso.etiqueta, "Etiqueta do tecido", caso.etiqueta ? "Etiqueta: o cliente mandou a foto" : "Etiqueta: você ainda não viu. O valor depende da avaliação no local");
    return { certo, rever, perguntar };
  }

  // Quem já atende: primeiro o que sobra paga o kit; depois vale a meta do mês
  function trabalho({ servicos, kit = 0, meta = 0, fixos = 0, agora = Date.now() }) {
    const hoje = new Date(agora), mes = k => { const a = new Date(hoje.getFullYear(), hoje.getMonth() + k, 1).getTime(), b = new Date(hoje.getFullYear(), hoje.getMonth() + k + 1, 1).getTime(); return somar(servicos.filter(s => s.data >= a && s.data < b)); };
    const somar = l => { const recebido = cent(l.reduce((t, s) => t + s.recebido, 0)), gasto = cent(l.reduce((t, s) => t + s.gasto, 0)); return { n: l.length, recebido, gasto, sobra: cent(recebido - gasto) }; };
    const tudo = somar(servicos), este = mes(0), falta = cent(Math.max(0, kit - Math.max(0, tudo.sobra))), alvo = kit > 0 && falta > 0 ? "kit" : meta > 0 ? "meta" : null;
    const livre = cent(este.sobra - fixos), feito = Math.max(0, alvo === "kit" ? tudo.sobra : livre), total = alvo === "kit" ? kit : meta;
    return { tudo, este, livre, passado: mes(-1), falta, pago: kit > 0 && falta === 0, alvo, parte: alvo ? Math.min(1, feito / total) : 0, faltaMeta: cent(Math.max(0, meta - feito)), mais: falta && tudo.sobra > 0 ? Math.ceil(falta / (tudo.sobra / tudo.n) - 1e-9) : null };
  }

  // O sofá limpa sempre da esquerda para a direita, pelo total feito, mesmo que a pessoa marque uma semana lá na frente
  const almofadas = (feito, tudo, n) => Array.from({ length: n }, (_, i) => Math.min(1, Math.max(0, (tudo ? feito / tudo : 0) * n - i)));
  globalThis.CONTAS = { almofadas, trabalho, cent, ler, caminhos, recomendado, conta, sugerir, orcamento, corrigir };
})();
