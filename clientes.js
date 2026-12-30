// Primeiros Clientes (order bump): 20 mensagens e 10 ideias de antes e depois.
// {nome} e {cidade} entram sozinhos; [colchetes] a pessoa completa. Limites: sem promessa, sem experiência inventada, sem ensinar técnica.
(function () {
  const grupos = [
    ["Conhecidos e família", "Mande para uma pessoa de cada vez. Mensagem com o nome dela parece conversa, não propaganda.", [
      ["Contar a novidade", "Para quem fala com você sempre.", "Oi, [nome da pessoa]! Tudo bem? Tenho uma novidade: comecei a trabalhar com higienização de sofá, colchão e cadeira aqui em {cidade}. Se aí na sua casa tiver algum precisando, me manda uma foto que eu te passo o valor. {nome}"],
      ["Pedir ajuda para divulgar", "Para quem conhece muita gente.", "Oi, [nome da pessoa]! Estou começando com higienização de estofados e queria uma ajuda sua: você conhece alguém com sofá ou colchão precisando de limpeza? Se conhecer, pode passar meu contato. Agradeço muito! {nome}"],
      ["Quem tem criança ou animal", "Só para quem você sabe que tem.", "Oi, [nome da pessoa]! Lembrei de você porque sei que o sofá aí é bem usado, com [as crianças / o cachorro / o gato]. Comecei a fazer higienização de estofados. Quer que eu veja uma foto e te diga quanto fica, sem compromisso? {nome}"],
      ["Quem vai receber visita", "Antes de festa, feriado ou aniversário.", "Oi, [nome da pessoa]! Vai receber gente em casa em [data ou ocasião]? Estou fazendo higienização de sofá e cadeira aqui em {cidade} e ainda tenho horário em [dia]. Se quiser, me manda uma foto que eu te passo o valor. {nome}"],
      ["Voltar a falar com alguém", "Para quem você não vê há um tempo.", "Oi, [nome da pessoa]! Aqui é {nome}, de [de onde vocês se conhecem]. Quanto tempo! Agora trabalho com higienização de sofá, colchão e cadeira em {cidade}. Se um dia precisar, é só me chamar. E você, como está?"]
    ]],
    ["Grupos do bairro", "Veja antes se o grupo permite anúncio. Uma mensagem por semana basta.", [
      ["Se apresentar", "Para a primeira vez no grupo.", "Oi, pessoal! Sou {nome}, aqui do bairro [bairro]. Comecei a trabalhar com higienização de sofá, colchão, poltrona e cadeira. Vou até a sua casa. Quem quiser saber o valor, me manda uma foto no particular. Agradeço o espaço!"],
      ["Mostrar um trabalho", "Mande junto com uma foto sua de antes e depois.", "Oi, pessoal! Este é um [sofá de 3 lugares] que limpei em [bairro], antes e depois. A foto não tem filtro, e o dono autorizou mostrar. Quem tiver um estofado precisando, me chama no particular com uma foto. {nome}"],
      ["Avisar dia no bairro", "Para juntar serviços perto e gastar menos com a ida.", "Oi, pessoal! Vou atender em [bairro] na [dia da semana] e ainda tenho [2] horários. Faço higienização de sofá, colchão e cadeira. Quem quiser aproveitar, me chama no particular com uma foto que eu passo o valor. {nome}"],
      ["Responder quem procura", "Quando alguém pergunta no grupo.", "Oi, [nome da pessoa]! Eu faço esse serviço aqui em {cidade}. Me chama no particular com uma foto do estofado e o seu bairro, que eu te passo o valor e os horários. {nome}"]
    ]],
    ["Condomínios", "Fale primeiro com a administração. Não deixe aviso nem bata em porta sem autorização.", [
      ["Falar com o síndico", "Para pedir autorização.", "Olá! Meu nome é {nome} e trabalho com higienização de estofados em {cidade}. Gostaria de saber se posso deixar um aviso no mural ou no grupo dos moradores do [nome do condomínio]. Sigo as regras e os horários do prédio. Com quem eu falo sobre isso?"],
      ["Falar com a portaria", "Para saber as regras antes de ir.", "Olá! Aqui é {nome}. Vou fazer uma higienização de estofado no apartamento [número], no dia [data], às [hora]. Preciso avisar alguém, deixar documento ou usar o elevador de serviço?"],
      ["Aviso para os moradores", "Só depois de autorizado.", "Olá, moradores do [nome do condomínio]! Faço higienização de sofá, colchão e cadeira. Vou estar no prédio em [data], e quem quiser aproveitar o mesmo dia pode me mandar uma foto do estofado e o número do apartamento. Eu passo o valor antes. {nome}"],
      ["Vizinhos de quem você atendeu", "Peça antes ao cliente para dizer que esteve lá.", "Olá! Sou {nome}. Estive no [nome do condomínio] esta semana fazendo a higienização de um estofado e volto na [dia da semana]. Se você também tiver um sofá, colchão ou cadeira precisando, me manda uma foto que eu passo o valor."]
    ]],
    ["Parcerias", "Procure quem já entra na casa das pessoas. Combine tudo por escrito, mesmo que seja no WhatsApp.", [
      ["Tapeceiro", "Ele reforma, você limpa.", "Olá, [nome]! Meu nome é {nome} e faço higienização de estofados em {cidade}. Quando aparecer um cliente que só precisa de limpeza, posso atender. E quando eu encontrar um sofá que precisa de reforma, indico o seu trabalho. Podemos conversar?"],
      ["Diarista ou empresa de limpeza", "Vê o sofá do cliente toda semana.", "Olá, [nome]! Sou {nome} e trabalho com higienização de sofá, colchão e cadeira. Se algum cliente seu perguntar por esse serviço, posso atender com cuidado e no horário combinado. Quer que eu te mande fotos do meu trabalho?"],
      ["Loja de móveis usados", "O móvel limpo é mais fácil de mostrar.", "Olá! Meu nome é {nome} e faço higienização de estofados em {cidade}. Vocês costumam limpar os sofás e as cadeiras antes de colocar à venda? Posso passar um valor por peça, sem compromisso. Com quem eu falo?"],
      ["Corretor ou anfitrião de temporada", "Cuida de imóvel mobiliado.", "Olá, [nome]! Sou {nome} e faço higienização de estofados em {cidade}. Atendo imóveis mobiliados entre uma locação e outra, com horário combinado. Posso te mandar o valor de um sofá e um colchão para você ter como referência?"]
    ]],
    ["Pedir indicação", "Só para quem já foi atendido e gostou. Espere a pessoa responder se ficou satisfeita.", [
      ["Logo depois do elogio", "No dia em que a pessoa gostou.", "Que bom que você gostou, [nome da pessoa]! Estou começando, e indicação ajuda muito. Se lembrar de alguém com sofá ou colchão precisando, pode passar o meu contato? {nome}"],
      ["Mensagem para a pessoa encaminhar", "Facilite: ela só precisa reenviar.", "Oi! Esta é a pessoa que limpou o meu estofado aqui em casa: {nome}, de {cidade}. Atende em casa e passa o valor por foto. O contato é [seu número]."],
      ["Algumas semanas depois", "Para quem ainda não indicou.", "Oi, [nome da pessoa]! Aqui é {nome}, da higienização do [sofá]. Ele continua bem? Vou atender perto de você em [dia]. Se algum vizinho ou parente quiser aproveitar, é só me mandar uma foto."]
    ]]
  ];
  const ideias = [
    ["Mesmo lugar, mesma luz", "Foto", ["Apoie o celular num ponto fixo e marque onde ele ficou.", "Fotografe antes de começar.", "No fim, fotografe do mesmo ponto, com a mesma luz."], "Antes e depois, no mesmo lugar e sem filtro. Higienização de estofados em {cidade}."],
    ["Metade e metade", "Foto", ["Faça só no seu próprio sofá, nunca no do cliente.", "Limpe primeiro um dos lados.", "Fotografe com os dois lados aparecendo.", "Depois termine a peça inteira."], "Este é o meu sofá: um lado já limpo, o outro ainda não. Qual é qual?"],
    ["A água que sai", "Vídeo", ["Mostre o assento antes, por 2 segundos.", "Filme o reservatório com a água usada.", "Termine no assento limpo."], "Isso estava dentro do estofado. Você imaginava?"],
    ["A passada da extratora", "Vídeo", ["Deixe o celular parado, perto do tecido.", "Filme uma passada inteira, sem cortar.", "Mantenha o som da máquina."], "Uma passada, sem corte."],
    ["Só uma almofada", "Foto", ["Limpe uma almofada.", "Coloque ao lado de outra ainda não limpa.", "Fotografe as duas de cima."], "Mesmo sofá, mesma idade. Só uma foi limpa."],
    ["O serviço em 15 segundos", "Vídeo", ["Grave a chegada do material, o trabalho e o resultado.", "Use pedaços de 3 segundos.", "Comece pelo resultado, para prender a atenção."], "Do começo ao fim, na casa do cliente. Atendo em {cidade}."],
    ["O detalhe que ninguém olha", "Foto", ["Escolha um canto: braço, costura ou encosto.", "Fotografe de perto, antes e depois.", "Mostre também a peça inteira."], "Você já olhou de perto o braço do seu sofá?"],
    ["A cadeira de jantar", "Foto", ["Enfileire as cadeiras.", "Limpe a metade delas.", "Fotografe a fila inteira."], "Cadeira de jantar também precisa. Limpei só metade para você comparar."],
    ["O seu próprio sofá", "Vídeo", ["Mostre o seu estofado antes.", "Conte que está começando e que treinou nele.", "Mostre o resultado."], "Comecei pelo meu. Agora atendo em {cidade}."],
    ["A opinião de quem contratou", "Vídeo", ["Peça autorização para gravar.", "Pergunte só: como ficou?", "Mostre o estofado, não a casa. Use a fala como ela veio."], "Quem contratou conta como ficou."]
  ];
  globalThis.CLIENTES = { grupos, ideias };
  if (typeof APP === "undefined") return; // testes.js só confere os textos

  const { telas, partes, acoes, copiarTexto, avisar, preencher, realce } = APP;
  const modelo = id => { const [q, a, b] = id.split("-"); return q === "m" ? grupos[a][2][b][2] : ideias[a][3]; }, achar = id => preencher(modelo(id));
  const balao = id => `<p class="balao" data-cli="${id}">${realce(modelo(id))}</p>`, copiar = (id, nome) => `<button class="leve" data-acao="copiarCliente" data-id="${id}">${nome}</button>`;
  const base = telas.cliente, refaz = partes.cliente;
  telas.cliente = () => {
    const tela = base(); let novo = "";
    if (APP.comprou("mensagens20")) novo += `<section><h2>Para conseguir serviço</h2><p class="dica">Escolha com quem vai falar. Complete o que estiver entre [colchetes] antes de enviar.</p>${grupos.map(([g, dica, l], a) => `<details><summary>${g} <b>${l.length}</b></summary><ul class="lista modelos"><li><p class="dica">${dica}</p></li>${l.map(([t, quando], b) => `<li><h3>${t}</h3><p class="dica">${quando}</p>${balao(`m-${a}-${b}`)}${copiar(`m-${a}-${b}`, "Copiar mensagem")}</li>`).join("")}</ul></details>`).join("")}</section>`;
    if (APP.comprou("ideias")) novo += `<section><h2>Ideias de antes e depois</h2><p class="dica">Dá para fazer com o celular. Na casa do cliente, peça autorização e não mostre pessoas, documentos nem o endereço.</p>${ideias.map(([t, tipo, passos], a) => `<details><summary>${t} <b>${tipo}</b></summary><ol class="roteiro">${passos.map(p => `<li>${p}</li>`).join("")}</ol><h3>Legenda</h3>${balao(`i-${a}`)}${copiar(`i-${a}`, "Copiar legenda")}</details>`).join("")}</section>`;
    // Só no teste: sem isto, quem abre o endereço comum acha que existem apenas as mensagens básicas
    if (!novo && VERSOES.teste) novo = `<section><h2>Primeiros Clientes</h2><p class="dica">Só para teste. Quem compra o complemento vê aqui mais 20 mensagens e 10 ideias de antes e depois.</p><div class="botoes"><button class="leve" data-acao="simular" data-id="clientes">Ver como quem comprou</button></div></section>`;
    return tela.replace('<div id="mensagens">', () => novo + '<div id="mensagens">');
  };
  // Ao digitar nome ou cidade, troca só o texto dos balões: as listas abertas continuam abertas
  partes.cliente = () => { refaz(); APP.app.querySelectorAll("[data-cli]").forEach(e => { const t = achar(e.dataset.cli); if (e.textContent !== t) e.innerHTML = realce(modelo(e.dataset.cli)); }); };
  acoes.copiarCliente = async id => { const t = achar(id); if (await copiarTexto(t) && t.includes("[")) avisar("Copiado. Complete o que está entre colchetes"); };
})();
