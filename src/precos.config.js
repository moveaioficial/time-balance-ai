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
        "Sua empresa encontrada no Google e no Maps, com perfil pronto para receber clientes",
        "Site de uma página, na versão para computador e celular, que apresenta o seu negócio e leva o cliente ao WhatsApp",
        "Logo revisado e paleta de cores própria, para a sua empresa ser reconhecida em qualquer lugar",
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
        "Site de até 5 páginas, na versão para computador e celular, com copy pensada para virar conversa no WhatsApp",
        "Perfil no Google trabalhado para a sua empresa ter mais chance de aparecer na sua região",
        "Identidade visual essencial: logo, isotipo, cores, tipografia e página de apresentação da marca",
        "8 publicações por mês entre posts, carrosséis e 3 Reels, e stories a cada 2 ou 3 dias, durante 3 meses",
        "Calendário do mês aprovado por você antes de qualquer post ir ao ar",
      ],
      combo: "Quer o Google acompanhado depois da entrega? Some a gestão mensal do perfil, por R$ 250/mês.",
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
        "Site completo com blog, na versão para computador e celular, pensado para ser achado no Google",
        "Identidade visual completa com manual, logo secundária, pattern e mockups da marca aplicada",
        "Perfil no Google acompanhado por 3 meses, com novidades e avaliações respondidas",
        "Seu negócio preparado para ser recomendado pelas IAs, como o ChatGPT e o Gemini",
        "12 publicações por mês entre posts, carrosséis e 4 Reels, e stories quase todo dia, durante 3 meses",
        "Planejamento das datas comerciais e relatório mensal com o próximo passo",
      ],
      suporte: "Suporte prioritário por 3 meses, com resposta em até 4 horas úteis",
    },
  ],

  regraPacotes: "Nenhum pacote passa de 3 meses. O valor fechado vai por escrito antes de começar, e você tem 3 dias de teste.",

  foraDosPacotes: {
    titulo: "O que fica de fora dos pacotes:",
    pagamento: "Pix, transferência e cartão de débito ou crédito. No crédito, à vista ou em até 12x, com os juros da maquininha.",
    texto: "verba e gestão de anúncios pagos, e automações. Dá para somar um serviço avulso a qualquer pacote, como a gestão mensal do Google ou das redes.",
  },

  avulsos: {
    titulo: "Precisa de só uma coisa?",
    abas: [
      {
        id: "site", nome: "Site",
        niveis: [
          { nome: "Landing page (página de vendas)", preco: "R$ 690", prazo: "Entrega em até 7 dias",
            dor: "Para quem anuncia ou divulga uma oferta e quer transformar visita em lead no WhatsApp.",
            itens: ["Copy de vendas, design e chamada pensados juntos para converter", "Uma oferta, um caminho: da primeira linha até a conversa", "Versão para computador e celular, rápida de abrir"] },
          { nome: "Site institucional", preco: "R$ 1.290", prazo: "Entrega em até 15 dias",
            dor: "Para quem perde clientes porque, quando pesquisam o seu nome, não encontram nada que passe confiança.",
            itens: ["Até 5 páginas que mostram quem você é e por que dá para confiar", "Serviços explicados na língua do seu cliente", "Versão para computador e celular, com WhatsApp em toda página"] },
          { nome: "Site completo com blog", preco: "R$ 1.990", prazo: "Entrega em até 30 dias",
            dor: "Para quem quer ser achado por quem ainda não conhece a empresa: o cliente pergunta no Google, e a resposta é o seu site.",
            itens: ["Até 8 páginas, mais blog com 4 artigos iniciais", "Conteúdo pensado para as buscas do seu cliente", "Versão para computador e celular, com WhatsApp em toda página", "Para dentista, advogado, estética e veterinária, textos dentro das regras do conselho"] },
        ],
      },
      {
        id: "redes", nome: "Redes sociais",
        niveis: [
          { nome: "Pacote de posts", preco: "R$ 290", prazo: "Entrega em até 7 dias",
            dor: "Para quem tem uma data, um lançamento ou uma promoção e precisa vender com ela.",
            itens: ["4 posts com copy de vendas, feitos para virar lead no seu WhatsApp", "Com a cara da sua marca, não de modelo pronto", "Ideal para data comercial, lançamento ou promoção"] },
          { nome: "Gestão mensal", preco: "R$ 690", sufixo: "/mês",
            dor: "Para quem sabe que o perfil parado espanta cliente, mas não tem tempo de postar.",
            itens: ["12 publicações por mês entre posts, carrosséis e 2 Reels", "Stories a cada 2 ou 3 dias", "Calendário aprovado por você e postagem feita pela Move"] },
          { nome: "Gestão + estratégia", preco: "R$ 990", sufixo: "/mês",
            dor: "Já posta, mas as redes não trazem cliente? Aqui o conteúdo segue um plano de vendas.",
            itens: ["Plano de conteúdo ligado ao que você mais quer vender no mês", "12 publicações por mês entre posts, carrosséis e 4 Reels, e stories quase todo dia", "Relatório do mês com o que funcionou e o próximo passo"] },
        ],
      },
      {
        id: "marca", nome: "Marca",
        niveis: [
          { nome: "Ajuste de logo", preco: "R$ 590",
            dor: "Sua logo está datada ou amadora? A gente moderniza sem perder o que seus clientes já reconhecem.",
            itens: ["Logo principal ajustado", "Paleta de cores e tipografia nova", "2 mockups da marca aplicada"] },
          { nome: "Identidade essencial", preco: "R$ 890",
            dor: "Para quem está começando ou sente que a empresa parece menor do que é.",
            itens: ["Logo principal e isotipo (o símbolo sozinho)", "Paleta de cores e tipografia", "4 mockups escolhidos para o seu negócio", "Página de apresentação da marca e guia de uso resumido"] },
          { nome: "Identidade completa com manual", preco: "R$ 1.690",
            dor: "Para quem quer uma marca pronta para crescer, que passa confiança em qualquer lugar.",
            itens: ["Tudo da essencial, mais logo secundária e pattern", "8 ou mais mockups, da fachada à embalagem", "Página de apresentação com o porquê de cada detalhe", "Guia de uso completo e vídeo de apresentação da marca"] },
        ],
      },
      {
        id: "google", nome: "Google e IAs",
        niveis: [
          { nome: "Configuração do perfil", preco: "R$ 190",
            dor: "Para quem nem aparece no mapa quando procuram o que você vende.",
            itens: ["Sua empresa no Google e no Maps do jeito certo", "Pronta para receber ligação, rota e WhatsApp", "Perfil que passa confiança à primeira vista"] },
          { nome: "Perfil otimizado", preco: "R$ 390",
            dor: "Para quem é procurado no bairro, mas aparece abaixo do concorrente no mapa.",
            itens: ["Perfil trabalhado para ter mais chance de aparecer nas buscas da região", "Um jeito simples de conseguir mais avaliações", "Respostas prontas para avaliação boa e ruim"] },
          { nome: "Gestão mensal do perfil", preco: "R$ 250", sufixo: "/mês",
            dor: "Para quem já está no mapa e quer continuar na frente sem pensar nisso.",
            itens: ["Perfil atualizado todo mês", "Toda avaliação respondida, inclusive a ruim", "Relatório de quantos te acharam, ligaram e pediram rota", "Combina com qualquer pacote"] },
          { nome: "Apareça nas IAs", preco: "R$ 1.490",
            dor: "Seu cliente também pergunta para o ChatGPT e o Gemini quem procurar. A gente prepara o seu negócio para essa conversa.",
            itens: ["Teste real do que a IA responde sobre o seu serviço na sua cidade", "Site e Perfil no Google ajustados para a IA entender quem você é", "Aumenta a chance de ser recomendado, sem promessa de citação"] },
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
