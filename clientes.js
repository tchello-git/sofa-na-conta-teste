// Primeiros Clientes (order bump): 20 mensagens e 10 ideias de antes e depois.
// {nome} e {cidade} entram sozinhos; [colchetes] a pessoa completa. Limites: sem promessa, sem experiência inventada, sem ensinar técnica.
(function () {
  const grupos = [
    ["Conhecidos e família", "Mande para uma pessoa de cada vez. Mensagem com o nome dela parece conversa, não propaganda.", [
      ["Contar a novidade", "Para quem fala com você sempre.", "Oi, [nome da pessoa]! Tudo bem? Deixa eu te contar: comecei a trabalhar com limpeza de sofá, colchão e cadeira 😊 Se tiver algum aí precisando, me manda uma foto que eu te falo quanto fica."],
      ["Pedir ajuda para divulgar", "Para quem conhece muita gente.", "Oi, [nome da pessoa]! Preciso de uma ajudinha sua. Comecei a fazer limpeza de sofá e colchão aqui em {cidade}. Você lembra de alguém que tá precisando? Se lembrar, pode passar meu número."],
      ["Quem tem criança ou animal", "Só para quem você sabe que tem.", "Oi, [nome da pessoa]! Lembrei de você. Com [as crianças / o cachorro / o gato] em casa, o sofá deve sofrer, né? 😅 Comecei a fazer limpeza de estofado. Quer me mandar uma foto pra eu ver quanto ficaria?"],
      ["Quem vai receber visita", "Antes de festa, feriado ou aniversário.", "Oi, [nome da pessoa]! Vai ter gente aí em casa [no Natal / no aniversário]? Tô fazendo limpeza de sofá e cadeira e tenho horário [na quinta]. Se quiser dar um jeito no sofá antes, me chama."],
      ["Voltar a falar com alguém", "Para quem você não vê há um tempo.", "Oi, [nome da pessoa], quanto tempo! Aqui é {nome}, [do trabalho / da escola / da rua tal]. Como você tá? Agora eu trabalho com limpeza de sofá e colchão aqui em {cidade}. Se um dia precisar, me chama!"]
    ]],
    ["Grupos do bairro", "Veja antes se o grupo permite anúncio. Uma mensagem por semana basta.", [
      ["Se apresentar", "Para a primeira vez no grupo.", "Oi, gente! Sou {nome}, moro aqui no [bairro]. Comecei a trabalhar com limpeza de sofá, colchão e cadeira, e vou até a casa de vocês. Quem quiser saber o preço, me chama no privado com uma foto 😊"],
      ["Mostrar um trabalho", "Mande junto com uma foto sua de antes e depois.", "Gente, olha a diferença desse [sofá]! Fiz aqui no [bairro] essa semana. A foto não tem filtro, e a pessoa deixou eu mostrar. Se alguém tiver um precisando, me chama no privado."],
      ["Avisar dia no bairro", "Para juntar serviços perto e gastar menos com a ida.", "Oi, gente! [Na quinta] vou estar aqui no [bairro] fazendo limpeza de sofá e ainda tenho [2] horários. Alguém quer aproveitar? É só me chamar no privado com uma foto. {nome}"],
      ["Responder quem procura", "Quando alguém pergunta no grupo.", "Oi, [nome da pessoa]! Eu faço 😊 Me chama no privado com uma foto e me fala seu bairro, que eu já te passo o valor."]
    ]],
    ["Condomínios", "Fale primeiro com a administração. Não deixe aviso nem bata em porta sem autorização.", [
      ["Falar com o síndico", "Para pedir autorização.", "Oi, tudo bem? Meu nome é {nome}, trabalho com limpeza de sofá e colchão aqui em {cidade}. Eu queria deixar um aviso pros moradores do [nome do condomínio]. Pode? Se não for com você, sabe me dizer com quem eu falo?"],
      ["Falar com a portaria", "Para saber as regras antes de ir.", "Oi, tudo bem? Aqui é {nome}. Vou fazer a limpeza de um sofá no apartamento [número], [quinta às 14h]. Preciso levar documento ou subir pelo elevador de serviço?"],
      ["Aviso para os moradores", "Só depois de autorizado.", "Oi, gente! Sou {nome} e faço limpeza de sofá, colchão e cadeira. Vou estar aqui no prédio [na quinta]. Quem quiser aproveitar, me manda uma foto e o número do apartamento, que eu falo o valor antes."],
      ["Vizinhos de quem você atendeu", "Só se o cliente deixar você contar que esteve lá.", "Oi, tudo bem? Aqui é {nome}. Essa semana limpei um sofá aí no [nome do condomínio] e volto [na quinta]. Se você também tiver um precisando, me manda uma foto que eu te falo quanto fica."]
    ]],
    ["Parcerias", "Procure quem já entra na casa das pessoas. Combine tudo por escrito, mesmo que seja no WhatsApp.", [
      ["Tapeceiro", "Ele reforma, você limpa.", "Oi, [nome]! Tudo bem? Aqui é {nome}, trabalho com limpeza de estofado em {cidade}. Pensei numa coisa: às vezes aparece aí um sofá que só precisa de limpeza, e eu vejo sofá que só reforma resolve. Topa a gente se indicar?"],
      ["Diarista ou empresa de limpeza", "Vê o sofá do cliente toda semana.", "Oi, [nome]! Aqui é {nome}. Eu faço limpeza de sofá e colchão aqui em {cidade}. Seus clientes costumam perguntar por isso? Se perguntarem, pode passar meu número. Quer que eu te mande umas fotos do meu trabalho?"],
      ["Loja de móveis usados", "O móvel limpo é mais fácil de mostrar.", "Oi, tudo bem? Aqui é {nome}, faço limpeza de sofá e cadeira em {cidade}. Vocês limpam os móveis antes de vender? Se quiserem, passo um valor por peça. Com quem eu falo sobre isso?"],
      ["Corretor ou anfitrião de temporada", "Cuida de imóvel mobiliado.", "Oi, [nome]! Aqui é {nome}, faço limpeza de sofá e colchão em {cidade}. Quando sai um inquilino ou hóspede, você tem alguém pra isso? Se quiser, te passo o valor de um sofá e de um colchão pra você já ter aí."]
    ]],
    ["Pedir indicação", "Só para quem já foi atendido e gostou. Espere a pessoa responder se ficou satisfeita.", [
      ["Logo depois do elogio", "No dia em que a pessoa gostou.", "Que bom que você gostou, [nome da pessoa]! 😊 Tô começando agora, então indicação me ajuda demais. Se lembrar de alguém precisando, passa meu número?"],
      ["Mensagem para a pessoa encaminhar", "Peça para ajustar do jeito dela, se quiser.", "Oi! Lembra que te falei do meu sofá? Quem limpou foi {nome}, aqui de {cidade}. Vai na sua casa e passa o preço por foto. O número é [seu número]."],
      ["Algumas semanas depois", "Para quem ainda não indicou.", "Oi, [nome da pessoa]! Aqui é {nome}, que limpou seu [sofá]. Tá tudo certo com ele? [Na quinta] vou estar aí perto. Se algum vizinho ou parente quiser aproveitar, me avisa."]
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
