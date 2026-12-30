// O que cada compra abre. Um site só: a compra libera partes dele. Regras testadas em testes.js; explicação em ../versoes-por-compra.md
(function () {
  const teste = true; // mostra o seletor de versões em "Mais". Virar false antes de vender
  const produtos = {
    principal: { nome: "Sofá na Conta", partes: [] }, // tudo o que não está em "partes" já vem no principal
    clientes: { nome: "Primeiros Clientes", partes: ["mensagens20", "ideias"] },
    profissional: { nome: "Kit Profissionalização", partes: ["retorno", "posservico", "recibo", "garantia", "tabela"] },
    textos: { nome: "Textos essenciais", partes: ["retorno", "posservico"] }
  };
  // "pronta" só vira true quando o conteúdo existir no app. Até lá, a parte aparece só no modo de teste.
  const partes = {
    mensagens20: { nome: "20 mensagens para conseguir os primeiros serviços", pronta: false },
    ideias: { nome: "10 ideias de antes e depois", pronta: false },
    retorno: { nome: "Retorno para orçamento sem resposta", pronta: false },
    posservico: { nome: "Cuidados e lembrete para refazer", pronta: false },
    recibo: { nome: "Recibo do serviço", pronta: false },
    garantia: { nome: "Termo de garantia do serviço", pronta: false },
    tabela: { nome: "Tabela de preços para mandar ao cliente", pronta: false }
  };
  const extras = Object.keys(produtos).filter(p => p !== "principal");
  // Aceita só produtos que existem. O kit já contém os textos essenciais, então os dois juntos viram só o kit.
  function arrumar(lista) {
    const l = extras.filter(p => Array.isArray(lista) && lista.includes(p));
    return l.includes("profissional") ? l.filter(p => p !== "textos") : l;
  }
  const abertas = compras => Object.keys(partes).filter(p => arrumar(compras).some(c => produtos[c].partes.includes(p)));
  const tem = (compras, parte) => abertas(compras).includes(parte) && (partes[parte].pronta || teste);
  // Lê "?compra=clientes,profissional", o endereço de entrega de cada produto
  const doEndereco = busca => arrumar((new URLSearchParams(busca).get("compra") || "").split(","));
  globalThis.VERSOES = { teste, produtos, partes, extras, arrumar, abertas, tem, doEndereco };
})();
