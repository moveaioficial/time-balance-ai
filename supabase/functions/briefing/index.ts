// Edge Function "briefing": recebe o briefing de moveai.tech/briefing, grava em public.briefings,
// libera o envio dos anexos para o bucket privado "briefings" e avisa a Move por e-mail (Resend).
//
// POST { action: "enviar", dados, arquivos: [{ nome, tipo, tamanho }], ms, website }
//   -> { protocolo, chave, uploads: [{ nome, path, token }] }
// POST { action: "concluir", chave }   (depois dos uploads, ou logo após "enviar" se não houver arquivos)
//   -> { ok: true }
//
// Segredos (Supabase > Edge Functions > Secrets):
//   RESEND_API_KEY   chave do Resend. Sem ela o briefing é gravado e o aviso fica pendente (aviso_erro).
// Opcionais: BRIEFING_AVISO_PARA (padrão moveaioficial@gmail.com), BRIEFING_REMETENTE (padrão onboarding@resend.dev).

import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const env = (k: string) => Deno.env.get(k) ?? "";
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

const ALLOWED_ORIGINS = [
  /^https:\/\/(www\.)?moveai\.tech$/,
  /^https:\/\/project-adppj(-[a-z0-9-]+)?\.vercel\.app$/,
  /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/,
];

// Limites pensados para não barrar quem divide a rede (escritório, Wi-Fi do cliente):
// um IP pode mandar vários briefings; o que trava é volume de robô.
const LIMITE_POR_IP_HORA = 15;
const LIMITE_GERAL_DIA = 150; // protege a cota de e-mail
const MS_MINIMO = 4000; // ninguém preenche em menos de 4 s
const MAX_ARQUIVOS = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const TIPOS = ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf"];
const BUCKET = "briefings";

// ---------- o que o formulário pode mandar (versão 1) ----------
const OPCOES: Record<string, Record<string, string>> = {
  servico: { site: "Site", marca: "Identidade visual", redes: "Redes sociais e Google" },
  tem: { site: "Site", instagram: "Instagram", google: "Perfil da Empresa no Google", logo: "Logo / identidade visual" },
  logo: { sim: "Sim", nao: "Não", nao_sei: "Ainda não sei" },
  objetivo: { google: "Conseguir mais clientes pelo Google", site: "Ter um site profissional que gere oportunidades", marca: "Criar uma nova identidade visual", redes: "Melhorar a presença nas redes sociais", outro: "Outro" },
  prazo: { ja: "O quanto antes", mes: "Ainda este mês", proximo: "No mês que vem", sem_pressa: "Sem pressa" },
  site_dominio: { sim: "Sim", nao: "Não", nao_sei: "Não sei" },
  redes_atende: { eu: "Eu mesmo(a)", equipe: "Alguém da equipe", ninguem: "Ninguém fixo" },
  redes_fotos: { semana: "Toda semana", quinzena: "A cada 15 dias", mes: "Uma vez por mês", raro: "Quase nunca" },
};
const TEXTOS: Record<string, number> = { vende: 300, publico: 300, logo_link: 300, objetivo_outro: 300, site_dominio_qual: 120, site_atual: 300, marca_refs: 600 };
const ROTULOS: Record<string, string> = {
  vende: "O que vende", publico: "Para quem vende", tem: "Já tem", logo: "Tem logo ou cores para manter", logo_link: "Link da logo / Instagram",
  objetivo: "Objetivo principal", objetivo_outro: "Objetivo (outro)", prazo: "Quando quer começar",
  site_dominio: "Tem domínio", site_dominio_qual: "Domínio", site_atual: "Site atual",
  marca_refs: "Referências de marca", redes_atende: "Quem atende o WhatsApp", redes_fotos: "Frequência de fotos e vídeos reais",
};
const EXTRAS: Record<string, string[]> = { site: ["site_dominio", "site_dominio_qual", "site_atual"], marca: ["marca_refs"], redes: ["redes_atende", "redes_fotos"] };

// ---------- utilidades ----------
function cors(origin: string | null): Record<string, string> {
  const ok = origin && ALLOWED_ORIGINS.some((re) => re.test(origin)) ? origin : "https://www.moveai.tech";
  return { "Access-Control-Allow-Origin": ok, "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" };
}
const json = (b: unknown, s: number, o: string | null) => new Response(JSON.stringify(b), { status: s, headers: { "Content-Type": "application/json", ...cors(o) } });
const limpa = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim().slice(0, max) : "");
const esc = (t: string) => t.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
async function sha256(t: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
function protocolo() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const r = crypto.getRandomValues(new Uint8Array(6));
  return "BF-" + [...r].map((x) => abc[x % abc.length]).join("");
}
function nomeArquivo(n: string) {
  const base = n.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").slice(-80);
  return base || "arquivo";
}

// Valida e normaliza as respostas: só chaves conhecidas, só opções da lista, textos com tamanho máximo.
function normaliza(d: Record<string, unknown>, servico: string | null) {
  const r: Record<string, unknown> = {};
  for (const [k, max] of Object.entries(TEXTOS)) { const v = limpa(d[k], max); if (v) r[k] = v; }
  for (const k of ["logo", "objetivo", "prazo", "site_dominio", "redes_atende", "redes_fotos"]) {
    const v = limpa(d[k], 20); if (v && OPCOES[k][v]) r[k] = v;
  }
  if (Array.isArray(d.tem)) { const t = [...new Set(d.tem.map((x) => limpa(x, 20)).filter((x) => OPCOES.tem[x]))]; if (t.length) r.tem = t; }
  // perguntas de um serviço só ficam se o serviço for esse
  for (const [s, ks] of Object.entries(EXTRAS)) if (s !== servico) for (const k of ks) delete r[k];
  if (r.objetivo !== "outro") delete r.objetivo_outro;
  return r;
}

// ---------- aviso por e-mail ----------
function valorLegivel(k: string, v: unknown) {
  if (Array.isArray(v)) return v.map((x) => OPCOES[k]?.[x] ?? x).join(", ");
  return OPCOES[k]?.[v as string] ?? String(v);
}
async function avisar(b: Record<string, any>) {
  const chave = env("RESEND_API_KEY");
  if (!chave) return "sem RESEND_API_KEY";
  const anexos: { nome: string; url: string }[] = [];
  for (const a of b.anexos ?? []) {
    const { data } = await db.storage.from(BUCKET).createSignedUrl(a.path, 60 * 60 * 24 * 7);
    if (data?.signedUrl) anexos.push({ nome: a.nome, url: data.signedUrl });
  }
  const linhas: [string, string][] = [
    ["Empresa", b.empresa],
    ["WhatsApp", b.whatsapp.replace(/^(\d{2})(\d{4,5})(\d{4})$/, "($1) $2-$3")],
    ["Serviço", b.servico ? `${OPCOES.servico[b.servico]} (${b.servico_origem === "link" ? "veio no link" : "escolhido pelo cliente"})` : "Não informado"],
    ...Object.entries(b.respostas as Record<string, unknown>).map(([k, v]) => [ROTULOS[k] ?? k, valorLegivel(k, v)] as [string, string]),
  ];
  const wa = `https://wa.me/55${b.whatsapp}`;
  const html = `<div style="font-family:Arial,sans-serif;color:#1a1424;max-width:620px">
    <h2 style="margin:0 0 4px">Novo briefing: ${esc(b.empresa)}</h2>
    <p style="margin:0 0 18px;color:#6b6478">Protocolo ${esc(b.protocolo)} · ${new Date(b.criado_em).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })}</p>
    <table style="border-collapse:collapse;width:100%">${linhas.map(([r, v]) => `<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee;color:#6b6478;vertical-align:top;width:38%">${esc(r)}</td><td style="padding:8px 0;border-bottom:1px solid #eee;white-space:pre-wrap">${esc(v)}</td></tr>`).join("")}</table>
    ${anexos.length ? `<h3 style="margin:22px 0 8px">Anexos (links valem 7 dias)</h3><ul>${anexos.map((a) => `<li><a href="${esc(a.url)}">${esc(a.nome)}</a></li>`).join("")}</ul>` : ""}
    <p style="margin-top:22px"><a href="${wa}" style="background:#48156f;color:#fff;padding:11px 18px;border-radius:999px;text-decoration:none">Abrir conversa no WhatsApp</a></p>
  </div>`;
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${chave}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `Move AI · Briefing <${env("BRIEFING_REMETENTE") || "onboarding@resend.dev"}>`,
      to: [env("BRIEFING_AVISO_PARA") || "moveaioficial@gmail.com"],
      subject: `Novo briefing: ${b.empresa} (${b.protocolo})`,
      html,
    }),
  });
  return r.ok ? null : `Resend ${r.status}: ${(await r.text()).slice(0, 300)}`;
}
async function avisarEMarcar(id: string) {
  const { data: b } = await db.from("briefings").select("*").eq("id", id).single();
  if (!b || b.aviso_enviado_em) return;
  let erro: string | null;
  try { erro = await avisar(b); } catch (e) { erro = String(e).slice(0, 300); }
  await db.from("briefings").update(erro ? { aviso_erro: erro } : { aviso_enviado_em: new Date().toISOString(), aviso_erro: null }).eq("id", id);
  if (erro) console.error("briefing: aviso não enviado", b.protocolo, erro);
}

// ---------- limpeza: apaga briefings vencidos (coluna apagar_em, 18 meses) e os arquivos deles ----------
async function limparVencidos() {
  const hoje = new Date().toISOString().slice(0, 10);
  const { data: velhos } = await db.from("briefings").select("id").lt("apagar_em", hoje).limit(20);
  for (const v of velhos ?? []) {
    const { data: objs } = await db.storage.from(BUCKET).list(v.id, { limit: 50 });
    if (objs?.length) await db.storage.from(BUCKET).remove(objs.map((o) => `${v.id}/${o.name}`));
    await db.from("briefings").delete().eq("id", v.id);
  }
}

// ---------- ações ----------
async function enviar(body: Record<string, any>, req: Request, origin: string | null) {
  const d = (body.dados ?? {}) as Record<string, unknown>;
  // robô: campo isca preenchido ou envio rápido demais. Responde como sucesso e não grava nada.
  if (limpa(body.website, 200) || Number(body.ms) < MS_MINIMO) return json({ protocolo: protocolo(), chave: crypto.randomUUID(), uploads: [] }, 200, origin);

  const empresa = limpa(d.empresa, 160);
  const whatsapp = limpa(d.whatsapp, 30).replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "");
  const erros: Record<string, string> = {};
  if (empresa.length < 2) erros.empresa = "obrigatorio";
  if (!/^[1-9]{2}9?\d{8}$/.test(whatsapp)) erros.whatsapp = "invalido";
  if (Object.keys(erros).length) return json({ error: "dados_invalidos", campos: erros }, 400, origin);

  const servicoLink = limpa(body.servico_link, 10);
  const servicoEsc = limpa(d.servico, 10);
  const servico = OPCOES.servico[servicoLink] ? servicoLink : OPCOES.servico[servicoEsc] ? servicoEsc : null;
  const servico_origem = OPCOES.servico[servicoLink] ? "link" : servico ? "escolha" : "nenhum";

  const arquivos = Array.isArray(body.arquivos) ? body.arquivos.slice(0, MAX_ARQUIVOS + 1) : [];
  if (arquivos.length > MAX_ARQUIVOS) return json({ error: "arquivos_demais" }, 400, origin);
  for (const a of arquivos) if (!TIPOS.includes(a?.tipo) || !(a?.tamanho > 0) || a.tamanho > MAX_BYTES) return json({ error: "arquivo_invalido", nome: limpa(a?.nome, 120) }, 400, origin);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "sem-ip";
  const ip_hash = await sha256(`${ip}|${env("SUPABASE_SERVICE_ROLE_KEY").slice(-24)}`);
  const umaHora = new Date(Date.now() - 3600_000).toISOString();
  const umDia = new Date(Date.now() - 86400_000).toISOString();
  const [{ count: porIp }, { count: geral }] = await Promise.all([
    db.from("briefings").select("id", { count: "exact", head: true }).eq("ip_hash", ip_hash).gte("criado_em", umaHora),
    db.from("briefings").select("id", { count: "exact", head: true }).gte("criado_em", umDia),
  ]);
  if ((porIp ?? 0) >= LIMITE_POR_IP_HORA || (geral ?? 0) >= LIMITE_GERAL_DIA) return json({ error: "limite" }, 429, origin);

  const respostas = normaliza(d, servico);
  const { data: novo, error } = await db.from("briefings")
    .insert({ protocolo: protocolo(), servico, servico_origem, empresa, whatsapp, respostas, ip_hash })
    .select("id, protocolo").single();
  if (error || !novo) { console.error("briefing: insert", error); return json({ error: "erro_interno" }, 500, origin); }

  const uploads = [];
  const usados = new Set<string>();
  for (const a of arquivos) {
    let nome = nomeArquivo(limpa(a.nome, 200));
    while (usados.has(nome)) nome = "1-" + nome;
    usados.add(nome);
    const path = `${novo.id}/${nome}`;
    const { data, error: e } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (e || !data) { console.error("briefing: upload url", e); continue; }
    uploads.push({ nome: limpa(a.nome, 200), path, token: data.token });
  }
  await limparVencidos().catch((e) => console.error("briefing: limpeza", e));
  return json({ protocolo: novo.protocolo, chave: novo.id, uploads }, 200, origin);
}

async function concluir(body: Record<string, any>, origin: string | null) {
  const id = limpa(body.chave, 40);
  if (!/^[0-9a-f-]{36}$/.test(id)) return json({ error: "dados_invalidos" }, 400, origin);
  const { data: b } = await db.from("briefings").select("id, criado_em, aviso_enviado_em").eq("id", id).maybeSingle();
  // chave de isca ou inexistente: responde ok sem fazer nada
  if (!b) return json({ ok: true }, 200, origin);
  if (b.aviso_enviado_em || Date.now() - new Date(b.criado_em).getTime() > 2 * 3600_000) return json({ ok: true }, 200, origin);
  const { data: objs } = await db.storage.from(BUCKET).list(id, { limit: 20 });
  const anexos = (objs ?? []).filter((o) => o.name !== ".emptyFolderPlaceholder").map((o) => ({ nome: o.name, path: `${id}/${o.name}`, bytes: o.metadata?.size ?? null, tipo: o.metadata?.mimetype ?? null }));
  await db.from("briefings").update({ anexos }).eq("id", id);
  await avisarEMarcar(id);
  return json({ ok: true }, 200, origin);
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "metodo" }, 405, origin);
  // chamada diária do agendador (pg_cron) para a limpeza, sem depender de envio novo.
  // Não precisa de senha: só apaga o que já passou do prazo, então chamar antes não muda nada.
  if (req.headers.get("x-acao") === "limpar") { await limparVencidos(); return json({ ok: true }, 200, origin); }
  if (!origin || !ALLOWED_ORIGINS.some((re) => re.test(origin))) return json({ error: "origem" }, 403, origin);
  const tamanho = Number(req.headers.get("content-length") ?? 0);
  if (tamanho > 20_000) return json({ error: "grande_demais" }, 413, origin);
  let body: Record<string, any>;
  try { body = await req.json(); } catch { return json({ error: "dados_invalidos" }, 400, origin); }
  try {
    if (body.action === "enviar") return await enviar(body, req, origin);
    if (body.action === "concluir") return await concluir(body, origin);
    return json({ error: "acao" }, 400, origin);
  } catch (e) {
    console.error("briefing:", e);
    return json({ error: "erro_interno" }, 500, origin);
  }
});
