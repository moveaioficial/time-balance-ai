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
        "Perfil no Google configurado para a sua empresa estar no Maps",
        "Página única que explica o que você faz e leva ao WhatsApp",
        "Logo ajustado e paleta de cores definida",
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
      pagamento: "Pagamento único, sem mensalidade. Os posts dos 3 meses já estão no valor",
      ancora: "O mesmo valor que outras agências cobram só pelo diagnóstico. Aqui o valor inclui a execução.",
      prazo: "Entrega em até 20 dias",
      itens: [
        "Site de até 5 páginas pensado para virar conversa",
        "Perfil no Google ajustado para ter mais chance de aparecer na busca da região",
        "Identidade visual essencial: logo, cores e tipografia que deixam a sua empresa com cara de marca séria",
        "8 posts por mês durante 3 meses",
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
        "Site completo, pensado para ser achado no Google",
        "Identidade visual completa, com manual de marca",
        "Perfil no Google otimizado e acompanhado por 3 meses",
        "12 posts por mês durante 3 meses, com estratégia e relatório",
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
            itens: ["Quem chega pelo anúncio entende a oferta em segundos", "Um caminho só, até a conversa no WhatsApp", "Abre rápido no celular, onde o seu cliente está"] },
          { nome: "Site institucional", preco: "R$ 1.290", prazo: "Entrega em até 15 dias",
            dor: "Para quem perde clientes porque, quando pesquisam o seu nome, não encontram nada que passe confiança.",
            itens: ["Até 5 páginas que contam quem você é e por que confiar", "Serviços explicados do jeito que o cliente pergunta", "Formulário e WhatsApp em toda página"] },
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
            itens: ["4 posts pensados para vender", "Texto e legenda que levam o cliente a chamar no WhatsApp", "Com a cara da sua marca, não de modelo pronto"] },
          { nome: "Gestão mensal", preco: "R$ 690", sufixo: "/mês",
            dor: "Para quem sabe que o perfil parado espanta cliente, mas não tem tempo de postar.",
            itens: ["12 posts por mês, sem você precisar lembrar", "Calendário aprovado antes, sem surpresa", "Posts que mantêm a sua empresa na lembrança do cliente"] },
          { nome: "Gestão + estratégia", preco: "R$ 990", sufixo: "/mês",
            dor: "Já posta, mas as redes não trazem cliente? Aqui o conteúdo segue um plano.",
            itens: ["Plano de conteúdo ligado ao que você vende", "Reels e carrosséis pensados para atrair quem pode virar cliente", "Relatório do mês com o que funcionou e o próximo passo"] },
        ],
      },
      {
        id: "marca", nome: "Marca",
        niveis: [
          { nome: "Ajuste de logo", preco: "R$ 590",
            dor: "Sua logo está datada ou amadora? A gente moderniza sem perder o que seus clientes já reconhecem.",
            itens: ["Logo redesenhado, mantendo o que já é seu", "Funciona da fachada ao ícone do Instagram", "Arquivos certos para gráfica e para o digital"] },
          { nome: "Identidade essencial", preco: "R$ 890",
            dor: "Para quem está começando ou sente que a empresa parece menor do que é.",
            itens: ["Uma marca com personalidade, pensada para o seu público", "Cartão, redes e materiais com a mesma cara", "Guia rápido para qualquer pessoa aplicar certo"] },
          { nome: "Identidade completa com manual", preco: "R$ 1.690",
            dor: "Para quem quer ser lembrado, com uma marca que passa mais confiança.",
            itens: ["Posicionamento: o que a sua marca diz e para quem", "Manual completo, do uniforme à fachada", "Peças de apresentação para vender melhor"] },
        ],
      },
      {
        id: "google", nome: "Google",
        niveis: [
          { nome: "Configuração do perfil", preco: "R$ 190",
            dor: "Para quem nem aparece no mapa quando procuram o que você vende.",
            itens: ["Sua empresa no Maps com endereço, horário e telefone certos", "Fotos que fazem parar no seu perfil", "Botões de rota, ligação e WhatsApp funcionando"] },
          { nome: "Perfil otimizado", preco: "R$ 390",
            dor: "Para quem é procurado no bairro, mas aparece abaixo do concorrente no mapa.",
            itens: ["Perfil ajustado para ter mais chance de aparecer nas buscas da região", "Um jeito simples de pedir avaliação aos clientes", "Modelos de resposta para avaliação boa e ruim"] },
          { nome: "Gestão mensal do perfil", preco: "R$ 250", sufixo: "/mês",
            dor: "Para quem já está no mapa e quer continuar na frente sem pensar nisso.",
            itens: ["Novidades e fotos novas no perfil todo mês", "Toda avaliação respondida, inclusive a ruim", "Relatório de quantos te acharam, ligaram e pediram rota"] },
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
