// Preços e textos da lista. Atualize aqui, sem mexer nas telas. Fontes em ../lista-de-compra.md
globalThis.DADOS = {
  consulta: "30/12/2026",
  revisado: false, // só vira true depois da revisão do higienizador
  reservaPadrao: 0.10,
  maquinas: {
    alugar: { nome: "Testar alugando", sentido: "Você atende com uma máquina alugada, antes de comprar a sua.", item: "Diária da extratora", preco: 120, faixa: [85, 200],
      porque: "Você testa o serviço antes de comprar a máquina." },
    enxuto: { nome: "Começar enxuto", sentido: "Você compra uma máquina de entrada e só o básico para atender.", item: "Extratora de entrada", preco: 1150, faixa: [1055, 1172],
      porque: "É ela que puxa a água e a sujeira. Algumas lojas cobram bem mais: compare." },
    profissional: { nome: "Começar profissional", sentido: "O mesmo básico, com uma máquina mais cara.", item: "Extratora profissional", preco: 3200, faixa: [2940, 4590],
      porque: "Mais cara. Compare peças e assistência na sua cidade." }
  },
  basico: [
    { id: "pulverizador", nome: "Pulverizador de 5 litros", preco: 115, faixa: [105, 130], porque: "Espalha o produto por igual." },
    { id: "escovas", nome: "Escovas para estofado", preco: 45, faixa: [33, 45], porque: "Soltam a sujeira. As desse preço usam parafusadeira." },
    { id: "produto", nome: "Produto próprio para estofado, 5 litros", preco: 80, faixa: [67, 84], porque: "Siga a diluição do rótulo." },
    { id: "extensao", nome: "Extensão de 10 m, 2,5 mm², 20 A", preco: 130, faixa: [50, 163], porque: "Confira se ela suporta a potência da sua máquina." },
    { id: "miudezas", curto: "Panos, luvas e lona", nome: "Panos, luvas, lona, borrifador e neutralizador", preco: 150, faixa: null, porque: "Protegem você e a casa do cliente." }
  ],
  esperar: [
    ["Soprador de ar", "Ajuda na secagem, mas não é obrigatório para começar."],
    ["Parafusadeira", "Se ainda não tem, veja antes se uma escova manual resolve."],
    ["Bactericida", "Depende do que cada cliente pede."]
  ],
  naoAgora: [
    ["Segunda máquina", "Só quando faltar horário para atender."],
    ["Impermeabilizante", "É outro serviço. Aprenda este primeiro."]
  ],
  plano: [
    ["Decidir", ["Fechar o kit e a conta aqui na ferramenta", "Ver 3 preços de higienização na sua cidade", "Escolher com quem aprender a técnica"]],
    ["Preparar", ["Conseguir só o que falta no kit", "Estudar etiquetas, tecidos e testes de segurança", "Arrumar o perfil do WhatsApp"]],
    ["Treinar", ["Limpar os seus próprios estofados", "Fotografar antes e depois", "Anotar tempo e produto usados", "Repetir com alguém da família e pedir autorização para usar as fotos"]],
    ["Oferecer", ["Mandar a mensagem para 20 conhecidos", "Responder quem pediu preço", "Fazer o primeiro serviço", "Pedir a avaliação"]]
  ],
  // Todas usam {nome} e {cidade}: a pessoa preenche e vê mudar. O terceiro texto, quando existe, é para quem já atende
  mensagens: [
    ["Avisar conhecidos", "Oi, tudo bem? Aqui é {nome}. Comecei a trabalhar com limpeza de sofá, colchão e cadeira aqui em {cidade}. Se tiver algum aí precisando, me manda uma foto que eu te falo quanto fica 😊",
      "Oi, tudo bem? Aqui é {nome}. Tenho horário essa semana pra limpeza de sofá e colchão aqui em {cidade}. Tá precisando ou conhece alguém? Me manda uma foto que eu te falo quanto fica 😊"],
    ["Pedir as fotos", "Oi! Aqui é {nome}, da limpeza de sofá em {cidade}. Pra eu te passar o valor certinho, me manda uma foto dele inteiro, uma de perto das manchas e me fala seu bairro? Se achar a etiqueta do tecido, manda também."],
    ["Depois do serviço", "Oi! Aqui é {nome}. E aí, gostou de como ficou? Se puder, me escreve uma frase contando, que ajuda muito quem ainda não me conhece aqui em {cidade}. E posso mostrar as fotos do antes e depois? Não aparece nada da sua casa."]
  ],
  usada: ["Ver a máquina ligada", "Testar a sucção com água", "Procurar vazamento", "Conferir a voltagem", "Pedir nota ou comprovante", "Perguntar por peças e assistência na sua cidade"],
  sair: ["Endereço e onde estacionar", "Tomada e voltagem", "Todo o kit no carro ou na mochila", "Valor combinado por mensagem", "Fotos do estofado antes de começar"],
  pecas: [
    ["sofa2", "Sofá de 2 lugares"], ["sofa3", "Sofá de 3 lugares"], ["sofa4", "Sofá de 4 lugares"], ["retratil", "Sofá retrátil ou de canto"],
    ["poltrona", "Poltrona"], ["cadeira", "Cadeira"], ["solteiro", "Colchão de solteiro"], ["casal", "Colchão de casal"],
    ["queen", "Colchão queen"], ["king", "Colchão king"], ["tapete", "Tapete"]
  ],
  acrescimos: [
    ["mancha", "Mancha", "Pede produto e tempo a mais."], ["odor", "Odor", "Pede uma etapa extra."], ["pelo", "Pelo de animal", "Pede mais tempo de remoção."],
    ["delicado", "Tecido delicado", "Pede mais cuidado e tempo."], ["pesada", "Sujeira pesada", "Pede produto e tempo a mais."],
    ["urgencia", "Urgência", "Atendimento fora da agenda normal."], ["acesso", "Escada ou acesso difícil", "Pede mais tempo para levar o equipamento."]
  ],
  materiais: [["sintetico", "Sintético"], ["la", "Lã"], ["seda", "Seda"], ["mao", "Feito à mão"], ["semEtiqueta", "Sem etiqueta"]],
  combinado: "Algumas manchas antigas podem clarear sem sair por completo. O valor pode mudar se o estado no local for diferente das fotos, e eu aviso antes de começar.",
  casos: [
    { nome: "Lúcia", fala: "Oi! Quero limpar meu sofá de 2 lugares. Não tem mancha, é só a limpeza mesmo. Moro a 3 km de você. Te mandei a foto da etiqueta.",
      peca: "sofa2", qtd: 1, pecaTexto: "um sofá de 2 lugares", km: 6, etiqueta: true, acrescimos: [], licao: "Mesmo no serviço simples, a volta também custa." },
    { nome: "Carlos", fala: "Meu sofá é de 3 lugares. Derrubaram café nele e está com um cheiro forte. Fico a 8 km. A etiqueta já caiu faz tempo.",
      peca: "sofa3", qtd: 1, pecaTexto: "um sofá de 3 lugares", km: 16, etiqueta: false,
      acrescimos: [{ id: "mancha", nome: "Mancha", dica: "ele falou do café" }, { id: "odor", nome: "Odor", dica: "ele falou do cheiro forte" }], licao: "Mancha e odor dão mais trabalho. Se não entram no preço, saem do seu bolso." },
    { nome: "Marina", fala: "São 6 cadeiras de jantar, sem mancha. Moro no 3º andar, sem elevador, a 20 km. Não sei onde fica a etiqueta.",
      peca: "cadeira", qtd: 6, pecaTexto: "6 cadeiras", km: 40, etiqueta: false,
      acrescimos: [{ id: "acesso", nome: "Escada ou acesso difícil", dica: "são três andares carregando a máquina" }], licao: "Peça pequena longe de casa é onde a ida e volta mais come a sobra." }
  ]
};
