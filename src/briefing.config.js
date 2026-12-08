// Perguntas do briefing (moveai.tech/briefing). Para mudar um texto ou uma opção, mude aqui.
// Os "valor" precisam bater com a lista da Edge Function supabase/functions/briefing (OPCOES):
// opção nova aqui também entra lá, senão é descartada ao gravar.

export const VERSAO = 1;

export const SERVICOS = {
  site: { rotulo: "Site", curto: "site" },
  marca: { rotulo: "Identidade visual", curto: "identidade visual" },
  redes: { rotulo: "Redes sociais e Google", curto: "redes sociais e Google" },
};

export const ETAPAS = [
  { id: "empresa", titulo: "Sua empresa", sub: "O básico para a gente começar." },
  { id: "hoje", titulo: "Onde vocês estão", sub: "O que já existe e o que você quer agora." },
  { id: "contato", titulo: "Prazo e contato", sub: "Último passo. Falta pouco." },
];

export const OPCOES = {
  tem: [
    ["site", "Site"],
    ["instagram", "Instagram"],
    ["google", "Perfil da Empresa no Google"],
    ["logo", "Logo / identidade visual"],
  ],
  logo: [
    ["sim", "Sim"],
    ["nao", "Não"],
    ["nao_sei", "Ainda não sei"],
  ],
  objetivo: [
    ["google", "Conseguir mais clientes pelo Google"],
    ["site", "Ter um site profissional que gere oportunidades"],
    ["marca", "Criar uma nova identidade visual"],
    ["redes", "Melhorar a presença nas redes sociais"],
    ["outro", "Outro"],
  ],
  prazo: [
    ["ja", "O quanto antes"],
    ["mes", "Ainda este mês"],
    ["proximo", "No mês que vem"],
    ["sem_pressa", "Sem pressa"],
  ],
  site_dominio: [
    ["sim", "Sim"],
    ["nao", "Não"],
    ["nao_sei", "Não sei"],
  ],
  redes_atende: [
    ["eu", "Eu mesmo(a)"],
    ["equipe", "Alguém da equipe"],
    ["ninguem", "Ninguém fixo"],
  ],
  redes_fotos: [
    ["semana", "Toda semana"],
    ["quinzena", "A cada 15 dias"],
    ["mes", "Uma vez por mês"],
    ["raro", "Quase nunca"],
  ],
};

export const ARQUIVOS = {
  max: 5,
  maxBytes: 10 * 1024 * 1024,
  tipos: ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf"],
  aceita: ".png,.jpg,.jpeg,.webp,.svg,.pdf",
};
