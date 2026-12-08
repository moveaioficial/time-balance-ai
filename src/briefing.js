// Página /briefing: formulário em 3 etapas que o cliente preenche depois de aceitar a proposta.
// Envia para a Edge Function "briefing" (Supabase), que grava, libera os anexos e avisa a Move por e-mail.
// Com ?servico=site|marca|redes no link, mostra só as perguntas extras desse serviço.
import { inject as medirVisitas } from "@vercel/analytics";
import { SERVICOS, ETAPAS, OPCOES, ARQUIVOS } from "./briefing.config.js";

document.documentElement.dataset.mv = __ASSINATURA__;
medirVisitas();

const SB_URL = import.meta.env.VITE_SUPABASE_URL;
const SB_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
const WHATS_MOVE = "5511966235414";
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;

const form = $("#bf-form");
const erroGeral = $(".form-erro", form);
const etapas = $$(".bf-etapa", form);
const btVoltar = $(".bf-voltar"), btAvancar = $(".bf-avancar"), btEnviar = $(".bf-enviar");
const inicio = Date.now();
let atual = 0;

/* ---------- serviço: pelo link ou escolhido ---------- */
const doLink = new URLSearchParams(location.search).get("servico")?.toLowerCase();
const servicoLink = SERVICOS[doLink] ? doLink : null;
if (servicoLink) {
  $("#bf-servico").remove();
  const selo = $("#bf-selo");
  $("b", selo).textContent = `Briefing de ${SERVICOS[servicoLink].curto}`;
  selo.hidden = false;
}
const servicoAtual = () => servicoLink || form.querySelector('[name="servico"]:checked')?.value || "";

/* ---------- chips a partir da configuração ---------- */
for (const caixa of $$("[data-opcoes]", form)) {
  const nome = caixa.dataset.opcoes, tipo = caixa.dataset.tipo;
  caixa.innerHTML = OPCOES[nome].map(([v, r]) => `<label class="opcao${tipo === "radio" ? " bf-radio" : ""}"><input type="${tipo}" name="${nome}" value="${v}" /><span>${esc(r)}</span></label>`).join("");
}
// rádio que desmarca com um segundo toque (tudo é opcional)
form.addEventListener("click", (e) => {
  const r = e.target.closest('.bf-radio input[type="radio"]');
  if (!r) return;
  if (r.dataset.marcado === "1") { r.checked = false; r.dataset.marcado = ""; r.dispatchEvent(new Event("change", { bubbles: true })); }
  else { $$(`[name="${r.name}"]`, form).forEach((o) => (o.dataset.marcado = "")); r.dataset.marcado = "1"; }
});

/* ---------- mostrar e esconder o que depende de resposta ---------- */
function atualizaDependentes() {
  for (const bloco of $$("[data-mostra]", form)) {
    const [campo, valor] = bloco.dataset.mostra.split("=");
    bloco.hidden = form.querySelector(`[name="${campo}"]:checked`)?.value !== valor;
  }
  const s = servicoAtual();
  for (const bloco of $$("[data-servico]", form)) bloco.hidden = bloco.dataset.servico !== s;
}
form.addEventListener("change", atualizaDependentes);
atualizaDependentes();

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
for (const caixa of $$("[data-arquivos]", form)) {
  const input = $('input[type="file"]', caixa);
  input.addEventListener("change", () => {
    const problemas = [];
    for (const f of input.files) {
      if (arquivos.length >= ARQUIVOS.max) { problemas.push(`dá para mandar até ${ARQUIVOS.max} arquivos`); break; }
      if (!ARQUIVOS.tipos.includes(f.type)) { problemas.push(`"${f.name}" não é PNG, JPG, WEBP, SVG ou PDF`); continue; }
      if (f.size > ARQUIVOS.maxBytes) { problemas.push(`"${f.name}" passa de 10 MB`); continue; }
      if (!arquivos.some((a) => a.file.name === f.name && a.file.size === f.size)) arquivos.push({ file: f, origem: caixa.dataset.arquivos });
    }
    input.value = "";
    desenhaArquivos();
    mostraErro(problemas.length ? `Não deu para anexar: ${problemas.join("; ")}.` : "");
  });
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
function vaiPara(n, foco = true) {
  atual = n;
  etapas.forEach((el, i) => (el.hidden = i !== n));
  const e = ETAPAS[n];
  $(".bf-etapa-n b").textContent = n + 1;
  $(".bf-etapa-titulo").textContent = e.titulo;
  $(".bf-etapa-sub").textContent = e.sub;
  $$(".bf-passos li").forEach((li, i) => { li.classList.toggle("ativo", i === n); li.classList.toggle("feito", i < n); });
  $(".bf-barra i").style.transform = `scaleX(${(n + 1) / ETAPAS.length})`;
  btVoltar.hidden = n === 0;
  btAvancar.hidden = n === ETAPAS.length - 1;
  btEnviar.hidden = n !== ETAPAS.length - 1;
  mostraErro("");
  const el = etapas[n];
  el.classList.remove("entra"); void el.offsetWidth; el.classList.add("entra");
  if (foco) {
    $(".bf-cartao").scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
    $(".bf-etapa-titulo").focus({ preventScroll: true });
  }
}
function validaEtapa(n) {
  if (n === 0 && form.empresa.value.trim().length < 2) {
    marca("empresa", "Qual é o nome da empresa? É só isso que precisamos nesta etapa.");
    form.empresa.focus();
    return false;
  }
  return true;
}
btAvancar.addEventListener("click", () => { if (validaEtapa(atual)) vaiPara(atual + 1); });
btVoltar.addEventListener("click", () => vaiPara(atual - 1));
// Enter num campo de texto avança em vez de enviar o formulário inteiro
form.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && e.target.matches("input:not([type=checkbox]):not([type=radio]):not([type=file])") && atual < ETAPAS.length - 1) {
    e.preventDefault(); btAvancar.click();
  }
});
vaiPara(0, false);

/* ---------- envio ---------- */
const coleta = () => {
  const v = (n) => form[n]?.value?.trim() ?? "";
  const marcado = (n) => form.querySelector(`[name="${n}"]:checked`)?.value ?? "";
  return {
    empresa: v("empresa"), vende: v("vende"), publico: v("publico"), servico: servicoLink ? "" : marcado("servico"),
    tem: $$('[name="tem"]:checked', form).map((c) => c.value),
    logo: marcado("logo"), logo_link: marcado("logo") === "sim" ? v("logo_link") : "",
    objetivo: marcado("objetivo"), objetivo_outro: v("objetivo_outro"),
    site_dominio: marcado("site_dominio"), site_dominio_qual: v("site_dominio_qual"), site_atual: v("site_atual"),
    marca_refs: v("marca_refs"), redes_atende: marcado("redes_atende"), redes_fotos: marcado("redes_fotos"),
    prazo: marcado("prazo"), whatsapp: form.whatsapp.value.replace(/\D/g, ""),
  };
};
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
  if (!validaEtapa(0)) { vaiPara(0); marca("empresa", "Qual é o nome da empresa?"); form.empresa.focus(); return; }
  if (!whatsOk(form.whatsapp.value)) { marca("whatsapp", "Esse número não parece certo. Use o DDD mais o número, por exemplo (11) 98765-4321."); form.whatsapp.focus(); return; }
  const dados = coleta();
  btEnviar.disabled = true; btVoltar.disabled = true;
  btEnviar.innerHTML = `<span class="bf-gira" aria-hidden="true"></span> Enviando...`;
  mostraErro("");
  try {
    if (!SB_URL || !SB_KEY) throw { code: "config" };
    const resp = await chama({
      action: "enviar", dados, servico_link: servicoLink || "", ms: Date.now() - inicio, website: form.website.value,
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
  const s = servicoLink || dados.servico;
  const tel = formataWhats(dados.whatsapp);
  $(".bf-feito-texto").textContent = `Obrigado, ${dados.empresa}. A gente recebeu as suas respostas e vai falar com você no WhatsApp ${tel} em até 24 horas úteis.`;
  $(".bf-protocolo").textContent = protocolo;
  $(".bf-r-empresa").textContent = dados.empresa;
  $(".bf-r-servico").textContent = s ? SERVICOS[s].rotulo : "A definir na conversa";
  if (enviados || falharam) {
    $(".bf-r-arq-l").hidden = false;
    $(".bf-r-arquivos").textContent = falharam ? `${enviados} recebido(s). ${falharam} não subiu: mande pelo WhatsApp.` : `${enviados} recebido(s)`;
  }
  $(".bf-wa").href = `https://wa.me/${WHATS_MOVE}?text=${encodeURIComponent(`Olá! Acabei de enviar o briefing da ${dados.empresa} (protocolo ${protocolo}).`)}`;
  for (const el of [form, $(".bf-progresso"), $(".bf-etapa-n"), $(".bf-etapa-titulo"), $(".bf-etapa-sub")]) el.hidden = true;
  const caixa = $("#bf-feito");
  caixa.hidden = false;
  $(".bf-cartao").scrollIntoView({ behavior: reduzido ? "auto" : "smooth", block: "start" });
  caixa.focus({ preventScroll: true });
}
