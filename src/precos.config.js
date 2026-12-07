// PREÇOS DO SITE: edite tudo aqui. A seção #precos do index.html é montada a partir deste arquivo por src/precos.js.
// Valores SIMULADOS (04/12/2026), revistos para baixo a pedido do Rafa: entrada acessível para pequena empresa; nenhum pacote passa de 3 meses, ainda não validados pelos sócios.

export const WHATSAPP = "5511966235414";

export const precos = {
  titulo: "Escolha como a sua empresa vai ser encontrada",
  // alternativas de título: "Do primeiro clique à conversa: escolha o seu ponto de partida" · "Quanto custa a sua empresa aparecer do jeito certo"
  subtitulo: "Três pacotes prontos, com preço de partida. O valor final sai depois de uma conversa rápida sobre o seu negócio.",

  pacotes: [
    {
      id: "start",
      nome: "Move Start",
      frase: "Para quem quer começar a aparecer",
      preco: "R$ 890",
      pagamento: "Pagamento único, sem mensalidade",
      prazo: "Entrega em até 10 dias",
      itens: [
        "Sua empresa no Google e no Maps com endereço, horário, fotos e botões de rota e WhatsApp funcionando",
        "Página de apresentação que diz em segundos o que você faz, onde atende e leva direto para a conversa",
        "Logo revisado e paleta de cores própria, para a sua empresa ser reconhecida no celular, na fachada e no cartão",
      ],
      suporte: "Suporte por WhatsApp por 30 dias após a entrega",
    },
    {
      id: "presenca",
      nome: "Move Presença",
      destaque: true,
      selo: "Recomendado",
      frase: "Para quem quer ser escolhido",
      preco: "R$ 2.490",
      pagamento: "Pagamento único, sem mensalidade. Os 3 meses de posts já estão no valor",
      ancora: "O mesmo valor que outras agências cobram só pelo diagnóstico. Aqui o valor inclui a execução.",
      prazo: "Entrega em até 20 dias",
      itens: [
        "Site de até 5 páginas, rápido no celular, com cada serviço explicado do jeito que o cliente pergunta e WhatsApp em toda página",
        "Perfil no Google completo e trabalhado para a sua empresa ter mais chance de aparecer quando procuram na sua região",
        "Identidade visual que passa confiança antes da primeira conversa: logo, cores, tipografia e um guia para tudo sair com a mesma cara",
        "8 publicações por mês, sendo 3 Reels, e stories 2 vezes por semana, durante 3 meses",
        "Calendário do mês aprovado por você antes de qualquer post ir ao ar",
      ],
      suporte: "Suporte por WhatsApp por 90 dias, com ajustes inclusos",
    },
    {
      id: "completo",
      nome: "Move Completo",
      frase: "Para quem quer crescer sem se preocupar",
      preco: "R$ 4.490",
      pagamento: "Pagamento único, sem mensalidade. Os 3 meses de acompanhamento já estão no valor",
      prazo: "Entrega em até 30 dias, com 3 meses de acompanhamento",
      itens: [
        "Site completo com blog, pensado para ser achado no Google por quem ainda não conhece a sua empresa",
        "Marca completa com posicionamento e manual de uso, do uniforme à fachada, para a empresa parecer do tamanho que ela quer ter",
        "Perfil no Google acompanhado por 3 meses: novidades, fotos novas e toda avaliação respondida",
        "12 publicações por mês, sendo 4 Reels, e stories 3 vezes por semana, durante 3 meses",
        "Planejamento das datas comerciais e relatório mensal com o que funcionou e o próximo passo",
      ],
      suporte: "Suporte prioritário por 3 meses, com resposta em até 4 horas úteis",
    },
  ],

  regraPacotes: "Nenhum pacote passa de 3 meses. O valor fechado vai por escrito antes de começar, e você tem 3 dias de teste.",

  foraDosPacotes: {
    titulo: "O que fica de fora dos pacotes:",
    texto: "verba e gestão de anúncios pagos, e automações. Os pacotes arrumam a presença da sua empresa com começo, meio e fim. Depois do suporte, você decide se renova.",
  },

  avulsos: {
    titulo: "Precisa de só uma coisa?",
    abas: [
      {
        id: "site", nome: "Site",
        niveis: [
          { nome: "Página de divulgação (landing page)", preco: "R$ 690", prazo: "Entrega em até 7 dias",
            dor: "Para quem anuncia ou divulga e precisa transformar visita em pedido no WhatsApp.",
            itens: ["Quem chega pelo anúncio ou pelo Instagram entende a oferta em segundos", "Texto escrito para levar a pessoa até a conversa no WhatsApp, sem distração no caminho", "Abre rápido no celular, onde está quase todo o seu cliente", "Endereço, horário e mapa para quem quer ir até você"] },
          { nome: "Site institucional", preco: "R$ 1.290", prazo: "Entrega em até 15 dias",
            dor: "Para quem perde clientes porque, quando pesquisam o seu nome, não encontram nada que passe confiança.",
            itens: ["Até 5 páginas que contam quem você é, o que faz e por que dá para confiar", "Cada serviço explicado do jeito que o cliente pergunta, sem termo técnico", "WhatsApp e formulário em toda página, a um toque de distância", "Pronto para o Google entender o que você faz e onde atende"] },
          { nome: "Site completo com blog", preco: "R$ 1.990", prazo: "Entrega em até 30 dias",
            dor: "Para quem quer ser achado por quem ainda não conhece a empresa: o cliente pergunta no Google, e a resposta é o seu site.",
            itens: ["Até 8 páginas, mais blog com 4 textos iniciais escritos para as perguntas do seu cliente", "Botão do WhatsApp em todas as páginas", "2 rodadas de revisão", "Para dentista, advogado, estética e veterinária, textos dentro das regras do conselho"] },
        ],
      },
      {
        id: "redes", nome: "Redes sociais",
        niveis: [
          { nome: "Pacote de posts", preco: "R$ 290", prazo: "Entrega em até 7 dias",
            dor: "Para quem tem uma data, um lançamento ou uma promoção e precisa de posts pensados para vender.",
            itens: ["4 posts pensados para vender: artes e legendas que chamam para o WhatsApp", "Com a cara da sua marca, não de modelo pronto da internet", "Ideal para data comercial, lançamento ou promoção"] },
          { nome: "Gestão mensal", preco: "R$ 690", sufixo: "/mês",
            dor: "Para quem sabe que o perfil parado espanta cliente, mas não tem tempo de postar.",
            itens: ["12 publicações por mês, sendo 2 Reels, sem você precisar lembrar", "Calendário aprovado por você antes, sem surpresa no perfil", "Legendas prontas e postagem feita pela Move", "Perfil com padrão visual, que mostra que a empresa está viva"] },
          { nome: "Gestão + estratégia", preco: "R$ 990", sufixo: "/mês",
            dor: "Já posta, mas as redes não trazem cliente? Aqui o conteúdo segue um plano.",
            itens: ["Plano de conteúdo ligado ao que você mais quer vender no mês", "12 publicações por mês, sendo 4 Reels, e stories toda semana", "Datas comerciais planejadas com antecedência", "Relatório do mês com o que funcionou e o próximo passo"] },
        ],
      },
      {
        id: "marca", nome: "Marca",
        niveis: [
          { nome: "Ajuste de logo", preco: "R$ 590",
            dor: "Sua logo está datada ou amadora? A gente moderniza sem perder o que seus clientes já reconhecem.",
            itens: ["Seu logo redesenhado, mantendo o que o cliente já reconhece", "Nítido em qualquer tamanho, da fachada ao ícone do Instagram", "Versões para fundo claro e escuro", "Arquivos certos para a gráfica e para o digital"] },
          { nome: "Identidade essencial", preco: "R$ 890",
            dor: "Para quem está começando ou sente que a empresa parece menor do que é.",
            itens: ["Uma marca com personalidade, pensada para o público que você quer atrair", "Logo, cores e tipografia que fazem a empresa parecer do tamanho certo", "Cartão, redes e materiais com a mesma cara", "Guia rápido para qualquer pessoa aplicar a marca sem errar"] },
          { nome: "Identidade completa com manual", preco: "R$ 1.690",
            dor: "Para quem quer ser lembrado, com uma marca que passa mais confiança.",
            itens: ["Posicionamento: o que a sua marca diz, para quem e por que ela é a escolha certa", "Manual completo, do uniforme à fachada, do post ao cardápio", "Peças de apresentação para vender melhor em reunião e no WhatsApp", "Uma marca pronta para crescer, sem precisar refazer daqui a um ano"] },
        ],
      },
      {
        id: "google", nome: "Google",
        niveis: [
          { nome: "Configuração do perfil", preco: "R$ 190",
            dor: "Para quem nem aparece no mapa quando procuram o que você vende.",
            itens: ["Sua empresa no Maps com endereço, horário e telefone certos", "Categoria certa para aparecer quando procuram o que você vende", "Fotos que fazem a pessoa parar no seu perfil", "Botões de rota, ligação e WhatsApp funcionando"] },
          { nome: "Perfil otimizado", preco: "R$ 390",
            dor: "Para quem é procurado no bairro, mas aparece abaixo do concorrente no mapa.",
            itens: ["Perfil completo e trabalhado para ter mais chance de aparecer nas buscas da região", "Descrição, serviços e fotos organizados do jeito que o cliente procura", "Um jeito simples de pedir avaliação aos seus clientes", "Modelos de resposta para avaliação boa e ruim"] },
          { nome: "Gestão mensal do perfil", preco: "R$ 250", sufixo: "/mês",
            dor: "Para quem já está no mapa e quer continuar na frente sem pensar nisso.",
            itens: ["Novidades e fotos novas no perfil todo mês", "Toda avaliação respondida, inclusive a ruim", "Horários sempre certos, até em feriado", "Relatório de quantos te acharam, ligaram e pediram rota"] },
        ],
      },
    ],
    sobConsulta: "SaaS, sistemas e projetos sob medida: sob consulta",
  },

  isca: {
    titulo: "Não sabe qual escolher?",
    texto: "A gente faz uma análise gratuita de como a sua empresa aparece hoje no Google e nas redes e diz por onde começar.",
  },
};
