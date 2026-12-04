// PREÇOS DO SITE: edite tudo aqui. Valores "000" são fictícios (protótipo, 04/12/2026).
// A seção #precos do index.html é montada a partir deste arquivo por src/precos.js.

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
      preco: "R$ 000",
      sufixo: "",
      prazo: "Entrega em até 00 dias",
      itens: [
        "Perfil no Google configurado para aparecer no Maps",
        "Página única que explica o que você faz e leva ao WhatsApp",
        "Logo ajustado e paleta de cores definida",
      ],
    },
    {
      id: "presenca",
      nome: "Move Presença",
      destaque: true,
      selo: "Mais escolhido",
      frase: "Para quem quer ser escolhido",
      preco: "R$ 000",
      sufixo: "",
      prazo: "Entrega em até 00 dias",
      itens: [
        "Site de até 5 páginas pensado para virar conversa",
        "Perfil no Google otimizado para subir na busca da região",
        "Placa NFC: o cliente encosta o celular e avalia na hora",
        "Identidade visual essencial, igual em todo lugar",
        "8 posts por mês durante 3 meses",
      ],
    },
    {
      id: "completo",
      nome: "Move Completo",
      frase: "Para quem quer crescer sem se preocupar",
      preco: "R$ 000",
      sufixo: "",
      prazo: "Entrega em até 00 dias",
      itens: [
        "Site completo, preparado para aparecer no Google",
        "Identidade visual completa, com manual de marca",
        "Perfil no Google otimizado e acompanhado",
        "Redes sociais cuidadas todo mês",
        "Suporte prioritário",
      ],
    },
  ],

  avulsos: {
    titulo: "Precisa de só uma coisa?",
    abas: [
      {
        id: "site", nome: "Site",
        niveis: [
          { nome: "Landing page", preco: "R$ 000", itens: ["Uma página só, direto ao ponto", "Botão para o WhatsApp", "Pronta para celular"] },
          { nome: "Site institucional", preco: "R$ 000", itens: ["Até 5 páginas", "Textos que explicam o que você faz", "Formulário de contato"] },
          { nome: "Site completo", preco: "R$ 000", itens: ["Blog para atrair visitas", "Preparado para o Google (SEO)", "Páginas sem limite fixo"] },
        ],
      },
      {
        id: "redes", nome: "Redes sociais",
        niveis: [
          { nome: "Posts avulsos", preco: "R$ 000", itens: ["Pacote com 0 posts", "Arte e legenda prontas", "Na identidade da sua marca"] },
          { nome: "Gestão mensal", preco: "R$ 000", sufixo: "/mês", itens: ["0 posts por mês", "Calendário combinado", "Publicação por nossa conta"] },
          { nome: "Gestão + estratégia", preco: "R$ 000", sufixo: "/mês", itens: ["Tudo da gestão mensal", "Estratégia de conteúdo", "Relatório do mês"] },
        ],
      },
      {
        id: "marca", nome: "Marca",
        niveis: [
          { nome: "Ajuste de logo", preco: "R$ 000", itens: ["Redesign do logo atual", "Versões para fundo claro e escuro", "Arquivos prontos para usar"] },
          { nome: "Identidade essencial", preco: "R$ 000", itens: ["Logo, cores e fontes", "Aplicações principais", "Guia rápido de uso"] },
          { nome: "Identidade completa", preco: "R$ 000", itens: ["Sistema visual inteiro", "Manual de marca", "Peças de apresentação"] },
        ],
      },
      {
        id: "google", nome: "Google",
        niveis: [
          { nome: "Configuração do perfil", preco: "R$ 000", itens: ["Perfil criado ou recuperado", "Horário, fotos e contatos certos", "Aparecer no Maps"] },
          { nome: "Perfil otimizado + placa NFC", preco: "R$ 000", itens: ["Perfil ajustado para subir na busca", "Placa NFC de avaliações", "Respostas modelo para avaliações"] },
          { nome: "Gestão mensal do perfil", preco: "R$ 000", sufixo: "/mês", itens: ["Posts e fotos novas no perfil", "Resposta às avaliações", "Relatório de buscas e rotas"] },
        ],
      },
    ],
    sobConsulta: "SaaS, sistemas e projetos sob medida: sob consulta",
  },

  isca: {
    titulo: "Não sabe qual escolher?",
    texto: "Fazemos um diagnóstico gratuito de como a sua empresa aparece hoje no Google e nas redes.",
  },
};
