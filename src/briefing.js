// Página /briefing: formulário em 3 ou 4 etapas (o serviço vira etapa quando não vem no link) que o cliente preenche depois de aceitar a proposta.
// As perguntas vêm de briefing.perguntas.json: a etapa 2 muda conforme o serviço (pelo link ?servico= ou escolhido).
// Envia para a Edge Function "briefing" (Supabase), que grava, libera os anexos e avisa a Move por e-mail.
import { inject as medirVisitas } from "@vercel/analytics";
import P from "./briefing.perguntas.json";

document.documentElement.dataset.mv = __ASSINATURA__;
medirVisitas();

const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const WHATS_MOVE = "5511966235414";
const ARQ = { max: 5, maxBytes: 10 * 1024 * 1024, tipos: ["image/png", "image/jpeg", "image/webp", "image/svg+xml", "application/pdf"], aceita: ".png,.jpg,.jpeg,.webp,.svg,.pdf" };
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;

const form = $("#bf-form");
const erroGeral = $(".form-erro", form);
let etapas = $$(".bf-etapa", form);
const btVoltar = $(".bf-voltar"), btAvancar = $(".bf-avancar"), btEnviar = $(".bf-enviar");
const inicio = Date.now();
let atual = 0;

/* ---------- desenhar perguntas ---------- */
const ajuda = (q) => (q.ajuda ? ` <small>(${esc(q.ajuda)})</small>` : "");
function pergunta(q) {
  const cond = q.mostraSe ? ` data-se="${q.mostraSe.id}" data-valores="${q.mostraSe.valores.join(",")}"` : "";
  const id = `q-${q.id}`;
  if (["texto", "url"].includes(q.tipo))
    return `<label class="campo"${cond}><span>${esc(q.rotulo)}${ajuda(q)}</span><input id="${id}" name="${q.id}" type="${q.tipo === "url" ? "url" : "text"}"${q.tipo === "url" ? ' inputmode="url" autocapitalize="off"' : ""} maxlength="${q.max}" placeholder="${esc(q.placeholder || "")}" /></label>`;
  if (q.tipo === "area")
    return `<label class="campo"${cond}><span>${esc(q.rotulo)}${ajuda(q)}</span><textarea id="${id}" name="${q.id}" rows="3" maxlength="${q.max}"${q.links ? ' autocapitalize="off"' : ""} placeholder="${esc(q.placeholder || "")}"></textarea></label>`;
  if (q.tipo === "arquivos")
    return `<div class="bf-arquivos" data-arquivos="${q.origem}"${cond}><span class="bf-arq-rotulo">${esc(q.rotulo)} <small>(${esc(q.ajuda || "PNG, JPG, WEBP, SVG ou PDF")}, até 10 MB cada, no máximo 5 no total)</small></span>
      <label class="bf-arq-botao"><input type="file" accept="${ARQ.aceita}" multiple /><span>Escolher arquivo</span></label><ul class="bf-arq-lista" aria-live="polite"></ul></div>`;
  const tipo = q.tipo === "radio" ? "radio" : "checkbox";
  const limite = q.max && tipo === "checkbox" ? ` data-max="${q.max}"` : "";
  const chips = q.opcoes.map(([v, r, cor]) => {
    const bola = q.tipo === "cores" ? (cor ? `<i class="bf-cor" style="--c:${cor}"></i>` : `<i class="bf-cor bf-cor-livre"></i>`) : "";
    return `<label class="opcao${tipo === "radio" ? " bf-radio" : ""}${q.tipo === "cores" ? " bf-chip-cor" : ""}"><input type="${tipo}" name="${q.id}" value="${v}" /><span>${bola}${esc(r)}</span></label>`;
  }).join("");
  const col = q.opcoes.some(([, r]) => r.length > 28) ? " bf-chips-col" : "";
  return `<fieldset class="opcoes"${cond}${limite}><legend>${esc(q.rotulo)}${ajuda(q)}</legend><div class="bf-chips${col}">${chips}</div></fieldset>`;
}
const desenha = (grupo, lista) => ($(`[data-grupo="${grupo}"]`, form).innerHTML = lista.map(pergunta).join(""));
desenha("empresa", P.empresa);
desenha("final", P.final);

/* ---------- serviço: pelo link ou escolhido ---------- */
// o link pode trazer um ou mais serviços: ?servico=marca ou ?servico=marca,site
const servicosLink = [...new Set((new URLSearchParams(location.search).get("servico") || "").toLowerCase().split(/[,+ ]/).filter((v) => P.servicos[v]))];
const nomesServicos = (lista) => { const n = lista.map((v) => P.servicos[v].curto); return n.length > 1 ? `${n.slice(0, -1).join(", ")} e ${n.at(-1)}` : n[0] || ""; };
if (servicosLink.length) {
  $("#bf-servico").remove();
  $('.bf-passos [data-passo="servico"]').remove();
  etapas = $$(".bf-etapa", form);
  $$(".bf-passos i").forEach((i, n) => (i.textContent = n + 1));
  $(".bf-total").textContent = etapas.length;
  const selo = $("#bf-selo");
  $("b", selo).textContent = `Briefing de ${nomesServicos(servicosLink)}`;
  selo.hidden = false;
} else {
  $(".bf-servicos", form).innerHTML = [...Object.entries(P.servicos), ["nenhum", { rotulo: "Ainda não sei", descricao: "A gente ajuda a escolher" }]]
    .map(([v, s]) => `<label class="bf-servico-card"><input type="checkbox" name="servico" value="${v}" /><span><b>${esc(s.rotulo)}</b><small>${esc(s.descricao)}</small></span></label>`).join("");
}
// "Ainda não sei" não combina com os outros
form.addEventListener("change", (e) => {
  if (e.target.name !== "servico" || !e.target.checked) return;
  $$('[name="servico"]:checked', form).forEach((c) => { if ((e.target.value === "nenhum") !== (c.value === "nenhum")) c.checked = false; });
});
const servicosAtuais = () => (servicosLink.length ? servicosLink : $$('[name="servico"]:checked', form).map((c) => c.value).filter((v) => P.servicos[v]));
const blocoServico = (s) => (s ? P.porServico[s] : P.geral);
const perguntasServicos = (lista) => (lista.length ? lista.flatMap((s) => P.porServico[s].perguntas) : P.geral.perguntas);
let servicoDesenhado = null;
function montaEtapaServico() {
  const lista = servicosAtuais();
  const chave = lista.join(",");
  if (chave === servicoDesenhado) return;
  servicoDesenhado = chave;
  const caixa = $('[data-grupo="servico"]', form);
  if (lista.length > 1) {
    caixa.innerHTML = lista.map((s) => `<section class="bf-bloco"><h3 class="bf-bloco-titulo">${esc(P.servicos[s].rotulo)}</h3><div class="bf-perguntas" data-grupo="servico-${s}"></div></section>`).join("");
    lista.forEach((s) => desenha(`servico-${s}`, P.porServico[s].perguntas));
  } else desenha("servico", blocoServico(lista[0]).perguntas);
  // arquivos de um serviço que saiu da tela não vão junto
  for (let i = arquivos.length - 1; i >= 0; i--) if (!$(`[data-arquivos="${arquivos[i].origem}"]`, form)) arquivos.splice(i, 1);
  ligaArquivos();
  desenhaArquivos();
  atualizaDependentes();
}

/* ---------- rádio que desmarca com um segundo toque (tudo é opcional) ---------- */
form.addEventListener("click", (e) => {
  const r = e.target.closest('input[type="radio"]');
  if (!r || r.name === "servico") return;
  if (r.dataset.marcado === "1") { r.checked = false; r.dataset.marcado = ""; r.dispatchEvent(new Event("change", { bubbles: true })); }
  else { $$(`[name="${r.name}"]`, form).forEach((o) => (o.dataset.marcado = "")); r.dataset.marcado = "1"; }
});

/* ---------- limite de escolhas ("até 3") ---------- */
form.addEventListener("change", (e) => {
  const caixa = e.target.closest("[data-max]");
  if (!caixa) return;
  const max = Number(caixa.dataset.max);
  const marcados = $$("input:checked", caixa);
  // "Deixo com vocês" exclui as cores
  if (e.target.value === "livre" && e.target.checked) marcados.filter((i) => i !== e.target).forEach((i) => (i.checked = false));
  else if (e.target.checked) { const livre = $('input[value="livre"]', caixa); if (livre) livre.checked = false; }
  const agora = $$("input:checked", caixa).length;
  $$("input:not(:checked)", caixa).forEach((i) => (i.disabled = agora >= max && i.value !== "livre"));
});

/* ---------- mostrar e esconder o que depende de resposta ---------- */
function atualizaDependentes() {
  for (const bloco of $$("[data-se]", form)) {
    const v = form.querySelector(`[name="${bloco.dataset.se}"]:checked`)?.value;
    bloco.hidden = !bloco.dataset.valores.split(",").includes(v);
  }
}
form.addEventListener("change", atualizaDependentes);

/* ---------- WhatsApp ---------- */
const formataWhats = (v) => {
  const d = v.replace(/\D/g, "").replace(/^55(?=\d{10,11}$)/, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};
const whatsOk = (v) => /^[1-9]{2}9?\d{8}$/.test(v.replace(/\D/g, ""));
form.whatsapp.addEventListener("input", () => { form.whatsapp.value = formataWhats(form.whatsapp.value); marca("whatsapp"); });
form.empresa.addEventListener("input", () => marca("empresa"));
function marca(campo, msg) {
  $(`[data-erro="${campo}"]`, form).textContent = msg || "";
  form[campo].toggleAttribute("aria-invalid", !!msg);
}

/* ---------- anexos ---------- */
const arquivos = []; // { file, origem }
const tamanho = (b) => (b < 1024 * 1024 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1024 / 1024).toFixed(1).replace(".", ",")} MB`);
function desenhaArquivos() {
  for (const caixa of $$("[data-arquivos]", form)) {
    const origem = caixa.dataset.arquivos;
    $(".bf-arq-lista", caixa).innerHTML = arquivos.map((a, i) => (a.origem !== origem ? "" :
      `<li><span class="bf-arq-nome">${esc(a.file.name)}</span><small>${tamanho(a.file.size)}</small><button type="button" data-tira="${i}" aria-label="Tirar ${esc(a.file.name)}">×</button></li>`)).join("");
  }
}
function ligaArquivos() {
  for (const caixa of $$("[data-arquivos]", form)) {
    const input = $('input[type="file"]', caixa);
    if (input.dataset.ligado) continue;
    input.dataset.ligado = "1";
    input.addEventListener("change", () => {
      const problemas = [];
      for (const f of input.files) {
        if (arquivos.length >= ARQ.max) { problemas.push(`dá para mandar até ${ARQ.max} arquivos`); break; }
        if (!ARQ.tipos.includes(f.type)) { problemas.push(`"${f.name}" não é PNG, JPG, WEBP, SVG ou PDF`); continue; }
        if (f.size > ARQ.maxBytes) { problemas.push(`"${f.name}" passa de 10 MB`); continue; }
        if (!arquivos.some((a) => a.file.name === f.name && a.file.size === f.size)) arquivos.push({ file: f, origem: caixa.dataset.arquivos });
      }
      input.value = "";
      desenhaArquivos();
      mostraErro(problemas.length ? `Não deu para anexar: ${problemas.join("; ")}.` : "");
    });
  }
}
form.addEventListener("click", (e) => {
  const b = e.target.closest("[data-tira]");
  if (b) { arquivos.splice(Number(b.dataset.tira), 1); desenhaArquivos(); }
});

/* ---------- etapas ---------- */
function mostraErro(msg, html = false) {
  erroGeral[html ? "innerHTML" : "textContent"] = msg;
  erroGeral.hidden = !msg;
}
const TITULOS = {
  servico: () => ({ titulo: "Qual serviço te interessa?", sub: "Pode marcar mais de um. As próximas perguntas mudam conforme a escolha." }),
  empresa: () => ({ titulo: "Sua empresa", sub: "O básico para a gente começar." }),
  detalhes: () => { const l = servicosAtuais(); return l.length > 1 ? { titulo: "Sobre os serviços", sub: `Algumas perguntas sobre ${nomesServicos(l)}. Responda o que souber.` } : blocoServico(l[0]); },
  final: () => ({ titulo: "Prazo e contato", sub: "Último passo. Falta pouco." }),
};
const nomeEtapa = (n) => etapas[n].dataset.etapa;
function vaiPara(n, foco = true) {
  if (nomeEtapa(n) === "detalhes") montaEtapaServico();
  atual = n;
  etapas.forEach((el, i) => (el.hidden = i !== n));
  const e = TITULOS[nomeEtapa(n)]();
  $(".bf-etapa-n b").textContent = n + 1;
  $(".bf-etapa-titulo").textContent = e.titulo;
  $(".bf-etapa-sub").textContent = e.sub;
  $$(".bf-passos li").forEach((li, i) => { li.classList.toggle("ativo", i === n); li.classList.toggle("feito", i < n); });
  $(".bf-barra i").style.transform = `scaleX(${(n + 1) / etapas.length})`;
  btVoltar.hidden = n === 0;
  btAvancar.hidden = n === etapas.length - 1;
  btEnviar.hidden = n !== etapas.length - 1;
  mostraErro("");
  const el = etapas[n];
  el.classList.remove("entra"); void el.offsetWidth; el.classList.add("entra");
  if (foco) {
    $(".bf-cartao").scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" });
    $(".bf-etapa-titulo").focus({ preventScroll: true });
  }
}
function validaEtapa(n) {
  if (nomeEtapa(n) === "servico" && !form.querySelector('[name="servico"]:checked')) {
    mostraErro("Escolha pelo menos uma opção para continuar. Se ainda não sabe, toque em “Ainda não sei”.");
    return false;
  }
  if (nomeEtapa(n) === "empresa" && form.empresa.value.trim().length < 2) {
    marca("empresa", "Qual é o nome da empresa? É só isso que precisamos nesta etapa.");
    form.empresa.focus();
    return false;
  }
  return true;
}
btAvancar.addEventListener("click", () => { if (validaEtapa(atual)) vaiPara(atual + 1); });
btVoltar.addEventListener("click", () => vaiPara(atual - 1));
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=radio]):not([type=file])") && atual < etapas.length - 1) {
    e.preventDefault(); btAvancar.click();
  }
});
vaiPara(0, false);

/* ---------- envio ---------- */
// junta as respostas visíveis: pergunta escondida (condição não atendida) não vai
function coleta() {
  const respostas = {};
  const lista = [...P.empresa, ...perguntasServicos(servicosAtuais()), ...P.final];
  for (const q of lista) {
    if (q.tipo === "arquivos") continue;
    const el = form.querySelector(`[name="${q.id}"]`);
    if (!el || el.closest("[data-se][hidden]")) continue;
    if (q.tipo === "radio") { const v = form.querySelector(`[name="${q.id}"]:checked`)?.value; if (v) respostas[q.id] = v; }
    else if (q.tipo === "multi" || q.tipo === "cores") { const v = $$(`[name="${q.id}"]:checked`, form).map((c) => c.value); if (v.length) respostas[q.id] = v; }
    else { const v = el.value.trim(); if (v) respostas[q.id] = v; }
  }
  return { empresa: form.empresa.value.trim(), whatsapp: form.whatsapp.value.replace(/\D/g, ""), servicos: servicosLink.length ? [] : servicosAtuais(), respostas };
}
async function chama(corpo) {
  let r;
  try {
    r = await fetch(`${SB_URL}/functions/v1/briefing`, { method: "POST", headers: { apikey: SB_KEY, Authorization: `Bearer ${SB_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify(corpo) });
  } catch { throw { code: "rede" }; }
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw { code: j.error || "erro_interno", extra: j };
  return j;
}
async function sobe(u, file) {
  const url = `${SB_URL}/storage/v1/object/upload/sign/briefings/${u.path.split("/").map(encodeURIComponent).join("/")}?token=${encodeURIComponent(u.token)}`;
  const r = await fetch(url, { method: "PUT", headers: { "Content-Type": file.type, "x-upsert": "false" }, body: file });
  if (!r.ok) throw new Error(`upload ${r.status}`);
}
const WA_ERRO = `https://wa.me/${WHATS_MOVE}?text=${encodeURIComponent("Olá! Tentei enviar o briefing pelo site da Move e não consegui.")}`;
const MSG = {
  limite: "Recebemos muitos envios agora há pouco. Espere alguns minutos e tente de novo, ou fale com a gente no WhatsApp.",
  dados_invalidos: "Confira o nome da empresa e o WhatsApp e tente de novo.",
  arquivo_invalido: "Um dos arquivos não pôde ser aceito. Tire-o da lista e tente de novo.",
};

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const iEmp = etapas.findIndex((e) => e.dataset.etapa === "empresa");
  if (!validaEtapa(iEmp)) { vaiPara(iEmp); marca("empresa", "Qual é o nome da empresa?"); form.empresa.focus(); return; }
  if (!whatsOk(form.whatsapp.value)) { marca("whatsapp", "Esse número não parece certo. Use o DDD mais o número, por exemplo (11) 98765-4321."); form.whatsapp.focus(); return; }
  const dados = coleta();
  btEnviar.disabled = true; btVoltar.disabled = true;
  btEnviar.innerHTML = `<span class="bf-gira" aria-hidden="true"></span> Enviando...`;
  mostraErro("");
  try {
    if (!SB_URL || !SB_KEY) throw { code: "config" };
    const resp = await chama({
      action: "enviar", versao: P.versao, dados, servicos_link: servicosLink, ms: Date.now() - inicio, website: form.website.value,
      arquivos: arquivos.map(({ file, origem }) => ({ nome: `${origem}-${file.name}`, tipo: file.type, tamanho: file.size })),
    });
    let falharam = 0;
    for (const [i, u] of (resp.uploads || []).entries()) {
      btEnviar.innerHTML = `<span class="bf-gira" aria-hidden="true"></span> Enviando arquivo ${i + 1} de ${resp.uploads.length}...`;
      const a = arquivos.find((x) => `${x.origem}-${x.file.name}` === u.nome);
      try { await sobe(u, a.file); } catch { falharam++; }
    }
    falharam += arquivos.length - (resp.uploads || []).length;
    await chama({ action: "concluir", chave: resp.chave }).catch(() => {});
    window.va?.("pageview", { route: "/briefing/enviado", path: "/briefing/enviado" });
    feito(resp.protocolo, dados, arquivos.length - falharam, falharam);
  } catch (err) {
    const msg = MSG[err?.code];
    mostraErro(msg ? `${esc(msg)} <a href="${WA_ERRO}" target="_blank" rel="noopener noreferrer">Abrir o WhatsApp</a>.` : `Não deu para enviar agora. Suas respostas continuam aqui: tente de novo em instantes ou <a href="${WA_ERRO}" target="_blank" rel="noopener noreferrer">chame a gente no WhatsApp</a>.`, true);
    btEnviar.disabled = false; btVoltar.disabled = false;
    btEnviar.innerHTML = `Enviar briefing <span class="seta">→</span>`;
  }
});

/* ---------- confirmação ---------- */
function feito(protocolo, dados, enviados, falharam) {
  const s = servicosLink.length ? servicosLink : dados.servicos;
  const tel = formataWhats(dados.whatsapp);
  $(".bf-feito-texto").textContent = `Obrigado, ${dados.empresa}. A gente recebeu as suas respostas e vai falar com você no WhatsApp ${tel} em até 24 horas úteis.`;
  $(".bf-protocolo").textContent = protocolo;
  $(".bf-r-empresa").textContent = dados.empresa;
  $(".bf-r-servico").textContent = s.length ? s.map((v) => P.servicos[v].rotulo).join(", ") : "A definir na conversa";
  if (enviados || falharam) {
    $(".bf-r-arq-l").hidden = false;
    $(".bf-r-arquivos").textContent = falharam ? `${enviados} ${enviados === 1 ? "recebido" : "recebidos"}. ${falharam} não subiu: mande pelo WhatsApp.` : `${enviados} ${enviados === 1 ? "recebido" : "recebidos"}`;
  }
  $(".bf-wa").href = `https://wa.me/${WHATS_MOVE}?text=${encodeURIComponent(`Olá! Acabei de enviar o briefing da ${dados.empresa} (protocolo ${protocolo}).`)}`;
  for (const el of [form, $(".bf-progresso"), $(".bf-etapa-n"), $(".bf-etapa-titulo"), $(".bf-etapa-sub")]) el.hidden = true;
  const caixa = $("#bf-feito");
  caixa.hidden = false;
  $(".bf-cartao").scrollTo({ top: 0, behavior: reduzido ? "auto" : "smooth" });
  caixa.focus({ preventScroll: true });
}

/* ---------- topo do site: menu do celular ---------- */
const botaoMenu = $(".topo-menu"), menuMovel = $("#menu-movel");
function menuAberto(abre) {
  menuMovel.hidden = !abre;
  botaoMenu.setAttribute("aria-expanded", String(abre));
  botaoMenu.setAttribute("aria-label", abre ? "Fechar menu" : "Abrir menu");
  document.documentElement.classList.toggle("menu-aberto", abre);
}
botaoMenu.addEventListener("click", () => menuAberto(menuMovel.hidden));
menuMovel.addEventListener("click", (e) => { if (e.target.closest("a")) menuAberto(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menuMovel.hidden) { menuAberto(false); botaoMenu.focus(); } });
document.addEventListener("click", (e) => { if (!menuMovel.hidden && !e.target.closest(".topo")) menuAberto(false); });
