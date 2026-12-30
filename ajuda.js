// Como usar: o passo a passo fica dentro do app, porque é com ele aberto que a pessoa trava.
// O texto entre “aspas” é o nome exato de um botão ou título do app: testes.js acusa se algum mudar.
(function () {
  // [id, título, fases, telas em que é a ajuda do momento, parte da compra ou "", passos, tela de destino, botão]
  const TAREFAS = [
    ["kit", "Montar meu kit", "comecar", ["inicio", "lista"], "", ["Digite quanto você tem e toque em “Montar meu kit”.", "Marque o círculo do que você já tem. O valor sai da conta na hora.", "Abra um item para ver a faixa de preço e trocar pelo valor que você encontrou.", "Toque em “Alugar”, “Enxuto” ou “Profissional” para comparar.", "Mudou o dinheiro? Toque em “Mudar valor”."], "lista", "Ir para o Kit"],
    ["conta", "Saber quantos serviços pagam o kit", "comecar", ["conta"], "", ["Coloque o preço que você pretende cobrar.", "Preencha o gasto com produto, a ida e volta e a taxa do cartão. Se não gasta nada, digite 0.", "O número grande no topo é quantos serviços pagam a compra.", "Mude um valor por vez para ver o que pesa mais."], "conta", "Ir para a Conta"],
    ["plano", "Seguir o plano até o primeiro serviço", "comecar", ["plano", "treino", "servico"], "", ["Abra a semana em que você está e marque o que já fez. O sofá vai ficando limpo.", "Antes do primeiro cliente, use “Treinar com 3 pedidos”.", "Fez o serviço? Toque em “Registrar meu primeiro serviço”.", "O menu muda para a fase de quem já atende. Nada do que você fez se perde."], "plano", "Ir para o Plano"],
    ["base", "Preparar meus preços", "comecar atender", ["numeros", "precos"], "", ["Em Orçar, abra “1. Meus números” e coloque os seus gastos. Só você vê.", "Depois, abra “2. Meus preços”. Comece pelas 3 peças que você mais atende.", "Não sabe quanto cobrar? Preencha tempo e produto e toque em “Calcular pelo meu custo”.", "No fim da tela, escreva seu nome, seu telefone e o que está incluído. Isso sai na proposta."], "orcar", "Ir para Orçar"],
    ["orcamento", "Fazer um orçamento", "comecar atender", ["orcar", "avaliar", "preco"], "", ["Em Orçar, toque em “Novo orçamento”. Se os preços ainda não estão prontos, use “Pular e orçar agora”.", "Escreva o nome do cliente, toque nas peças e marque o que dá mais trabalho.", "Coloque a distância e toque em “Ver preço e sobra”.", "Veja quanto sobra para você. Essa tela não é para o cliente.", "Toque em “Montar a proposta”."], "orcar", "Ir para Orçar"],
    ["proposta", "Mandar a proposta no WhatsApp", "comecar atender", ["proposta"], "", ["Na proposta, confira como o cliente vai receber.", "Toque em “Enviar imagem” e escolha o WhatsApp. Se preferir texto, use “Copiar em texto”.", "Em “Situação”, marque “Enviada”. Os preços daquele dia ficam guardados.", "Quando o cliente responder, volte e marque “Fechada” ou “Não fechou”."], "orcar", "Ver meus orçamentos"],
    ["mensagens", "Usar as mensagens prontas", "comecar atender", ["cliente"], "", ["Abra Mensagens e escreva seu nome e sua cidade. É só uma vez.", "Escolha a mensagem e toque em “Copiar mensagem”.", "Cole na conversa do WhatsApp.", "Antes de enviar, troque o que estiver entre [colchetes]."], "cliente", "Ir para Mensagens"],
    ["retorno", "Falar com quem não respondeu", "comecar atender", [], "retorno", ["Abra a proposta e marque “Enviada”.", "Role até “Sem resposta?”. As mensagens já vêm com o nome do cliente.", "Copie uma por vez e espere um ou dois dias entre elas."], "orcar", "Ver meus orçamentos"],
    ["servico", "Registrar um serviço feito", "atender", ["trabalho", "servico"], "", ["Na proposta, marque “Serviço feito”. Os valores vêm preenchidos.", "Foi sem proposta? No Início, toque em “Registrar serviço”.", "Confira quanto entrou e quanto você gastou e toque em “Salvar serviço”.", "O Início mostra quanto sobrou no mês e quanto do kit já se pagou."], "trabalho", "Ir para o Início"],
    ["documentos", "Fazer recibo e garantia", "comecar atender", ["recibo", "garantia"], "recibo", ["Na proposta, marque “Fechada”. Em “Documentos”, os dados do cliente já entram sozinhos.", "Sem orçamento salvo? Em Orçar, procure “Documentos” no fim da tela.", "Abra “Sua assinatura” e assine com o dedo. Fica guardada para os próximos.", "Confira tudo e toque em “Enviar imagem”."], "orcar", "Ir para Orçar"],
    ["tabela", "Mandar minha tabela de preços", "comecar atender", ["tabela"], "tabela", ["Preencha “Meus preços” primeiro. A tabela sai de lá.", "Em Orçar, no fim da tela, abra “Tabela de preços”.", "Toque nas peças que não quer mostrar.", "Toque em “Enviar imagem”."], "tabela", "Abrir a tabela"],
    ["refazer", "Lembrar o cliente de limpar de novo", "atender", [], "posservico", ["Registre cada serviço feito. O app guarda a data.", "No Início, em “Hora de lembrar”, escolha depois de quantos meses quer o aviso.", "Quando chegar a hora, o cliente aparece ali. Toque em “Copiar lembrete” e mande.", "Depois, toque em “Já falei” para ele sair da lista."], "trabalho", "Ir para o Início"],
    ["dados", "Não perder o que preenchi", "comecar atender", ["mais"], "", ["Abra sempre pelo mesmo navegador. Os dados ficam só nele, neste aparelho.", "Não use aba anônima. Ela apaga tudo ao fechar.", "Em Mais, toque em “Guardar cópia” de vez em quando.", "Trocou de celular? Abra o link da sua compra no novo, vá em Mais e toque em “Abrir cópia”."], "mais", "Ir para Mais"]
  ];
  // O próximo passo sai do que a pessoa já preencheu: [título, por que fazer, tela, feito]
  const PASSOS = {
    comecar: [["Monte o seu kit", "O que comprar com o dinheiro que você tem", "lista", "kit"], ["Preencha a Conta", "Quantos serviços pagam a compra", "conta", "conta"], ["Comece o Plano", "Marque a primeira tarefa que você fez", "plano", "plano"], ["Preencha Meus números", "Quanto custa você sair de casa", "numeros", "numeros"], ["Coloque seus preços", "Basta uma peça para começar", "precos", "precos"], ["Faça um orçamento", "Pode ser de mentira, só para conhecer", "orcar", "orcamento"], ["Registre o primeiro serviço", "No Plano, quando você fizer", "plano", "servico"]],
    atender: [["Preencha Meus números", "Quanto custa você sair de casa", "numeros", "numeros"], ["Coloque seus preços", "Basta uma peça para começar", "precos", "precos"], ["Escreva seu nome e telefone", "No fim de Meus preços. Saem na proposta", "precos", "nome"], ["Faça um orçamento", "Pode ser de mentira, só para conhecer", "orcar", "orcamento"], ["Mande uma proposta", "Abra o orçamento e envie a imagem", "orcar", "proposta"], ["Registre um serviço", "Para ver quanto sobra no mês", "trabalho", "servico"]]
  };
  const proximo = (fase, feito) => PASSOS[fase].find(p => !feito[p[3]]) || null;
  const tarefas = (fase, comprou) => TAREFAS.filter(t => t[2].split(" ").includes(fase) && (!t[4] || comprou(t[4])));
  globalThis.AJUDA = { TAREFAS, PASSOS, proximo, tarefas };
  if (typeof APP === "undefined") return; // testes.js só confere textos e regras

  const { C, telas, acoes, topo, TELAS, VOLTAS, TITULOS, orcamentos: O } = APP;
  let de = ""; // tela de onde a pessoa pediu ajuda
  const casa = () => !APP.E.pronto ? "inicio" : APP.atende() ? "trabalho" : "lista";
  TELAS.push("ajuda"); TITULOS.ajuda = "Como usar";
  VOLTAS.ajuda = () => [de || casa(), "Voltar"];
  acoes.ajuda = () => { de = APP.E.tela; acoes.ir("ajuda"); };
  function feitos() {
    const E = APP.E, tem = v => C.ler(v) !== null;
    return { kit: E.pronto, conta: C.ler(E.preco) > 0 && tem(E.produto) && tem(E.desloc) && tem(E.taxa), plano: Object.keys(E.feitos).some(k => k.startsWith("plano")), numeros: !!O.numeros(E.cfg), precos: Object.values(E.cfg.pecas).some(p => C.ler(p.preco) > 0),
      nome: !!(E.nome.trim() && E.cfg.telefone.trim()), orcamento: E.orcs.length > 0, proposta: E.orcs.some(o => o.situacao !== "rascunho"), servico: E.servicos_feitos.length > 0 };
  }
  const ir = (id, t, cl = "leve") => `<button class="${cl}" data-acao="ir" data-id="${id}">${t}</button>`;
  // Antes de montar o kit não existe menu: explica só o caminho
  const chegada = () => topo("Como usar", "São três partes, nesta ordem.", ir("inicio", "Começar", "principal sol")) + `<main><section><ol class="caminho">
    <li><strong>Começar</strong><p class="dica">Diga quanto você tem. O app mostra o que comprar primeiro e quantos serviços pagam o investimento.</p></li>
    <li><strong>Orçar</strong><p class="dica">Coloque seus custos e preços. O app calcula quanto sobra e monta a proposta para o cliente.</p></li>
    <li><strong>Atender</strong><p class="dica">Registre cada serviço e veja quanto do kit já se pagou.</p></li></ol></section>
    <section><h2>Já atende clientes?</h2><p class="dica">Pule a primeira parte. Dá para voltar a ela depois, em Mais.</p><div class="botoes"><button class="leve" data-acao="fase" data-id="atender">Já tenho clientes</button></div></section>
    <p class="dica" style="margin-top:32px">Em qualquer tela, toque em “Como usar”, no alto, para ver o passo a passo dela.</p></main>`;
  telas.ajuda = () => {
    const E = APP.E; if (!E.pronto) return chegada();
    const f = feitos(), p = proximo(E.fase, f), l = tarefas(E.fase, APP.comprou), aqui = l.find(t => t[3].includes(de)), linha = (t, abre) => `<details ${abre ? "open" : ""}><summary>${t[1]}</summary><ol class="roteiro">${t[5].map(x => `<li>${x}</li>`).join("")}</ol><div class="botoes">${ir(t[6], t[7])}</div></details>`;
    return topo("Como usar", p ? `Seu próximo passo: ${p[0][0].toLowerCase() + p[0].slice(1)}.` : "Você já passou por tudo. Escolha abaixo o que quer rever.", p ? ir(p[2], "Fazer agora", "principal sol") : "") + `<main>
      ${aqui ? `<section><h2>Na tela em que você estava</h2>${linha(aqui, true)}</section>` : ""}
      <section><h2>${aqui ? "Outras tarefas" : "O que você quer fazer?"}</h2>${l.filter(t => t !== aqui).map(t => linha(t)).join("")}</section>
      <section><h2>Primeiros passos</h2><p class="dica">Marca sozinho conforme você usa.</p><div class="abas">${PASSOS[E.fase].map(([t, porque, tela, k]) => `<button class="aba" data-acao="ir" data-id="${tela}"><span><strong>${t}</strong><small>${porque}</small></span><span class="estado">${f[k] ? "✓ Feito" : ""}</span></button>`).join("")}</div></section></main>`;
  };
})();
