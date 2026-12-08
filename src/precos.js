// Monta a seção #precos a partir de precos.config.js (pacotes, avulsos em abas e diagnóstico).
import { precos as P, WHATSAPP } from "./precos.config.js";

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const wa = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;
const lista = (itens) => `<ul class="pr-itens">${itens.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
const valor = (o) => `<p class="pr-preco"><span class="pr-de">a partir de</span> <strong>${esc(o.preco)}</strong>${o.sufixo ? `<span class="pr-suf">${esc(o.sufixo)}</span>` : ""}</p>`;
const botao = (msg, forte) => `<a class="${forte ? "btn" : "btn btn-linha"}" href="${wa(msg)}" target="_blank" rel="noopener noreferrer">Quero este <span class="seta">→</span></a>`;

// HTML da seção: roda no build (vite.config.js) para a seção já sair pronta no index.html,
// visível para o Google e para quem lê sem JavaScript.
export function htmlPrecos() {

  // no celular o Presença vem primeiro no carrossel; no computador fica no meio
  const pacotes = P.pacotes.map((p) => `
    <article class="pr-pacote${p.destaque ? " pr-alvo" : ""}" data-id="${p.id}">
      ${p.selo ? `<span class="pr-selo">${esc(p.selo)}</span>` : ""}
      <h3>${esc(p.nome)}</h3>
      <p class="pr-frase">${esc(p.frase)}</p>
      ${valor(p)}
      <p class="pr-pagamento">${esc(p.pagamento)}</p>
      ${p.ancora ? `<p class="pr-ancora">${esc(p.ancora)}</p>` : ""}
      ${lista(p.itens)}
      ${p.combo ? `<p class="pr-combo">${esc(p.combo)}</p>` : ""}
      <p class="pr-suporte">${esc(p.suporte)}</p>
      <p class="pr-prazo">${esc(p.prazo)}</p>
      ${botao(`Olá! Vim pelo site da Move AI e quero o pacote ${p.nome}.`, p.destaque)}
    </article>`).join("");

  const abas = P.avulsos.abas;
  return `
    <div class="sec-cabeca">
      <p class="rotulo">Preços</p>
      <h2 class="sec-titulo">${esc(P.titulo)}</h2>
      <p class="sec-sub">${esc(P.subtitulo)}</p>
    </div>
    <div class="pr-pacotes" tabindex="0" aria-label="Pacotes">${pacotes}</div>
    <div class="pr-pontos" aria-hidden="true">${P.pacotes.map(() => "<span></span>").join("")}</div>

    <div class="pr-avulsos">
      <h3 class="pr-av-titulo">${esc(P.avulsos.titulo)}</h3>
      <div class="pr-abas" role="tablist" aria-label="Serviços avulsos">
        ${abas.map((a, i) => `<button type="button" role="tab" id="aba-${a.id}" aria-controls="painel-${a.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(a.nome)}</button>`).join("")}
      </div>
      ${abas.map((a, i) => `
        <div class="pr-painel" role="tabpanel" id="painel-${a.id}" aria-labelledby="aba-${a.id}" ${i ? "hidden" : ""}>
          ${a.niveis.map((n) => `
            <article class="pr-avulso">
              <h4>${esc(n.nome)}</h4>
              <p class="pr-dor">${esc(n.dor)}</p>
              ${lista(n.itens)}
              ${valor(n)}
              ${n.prazo ? `<p class="pr-prazo">${esc(n.prazo)}</p>` : ""}
              ${botao(`Olá! Vim pelo site da Move AI e quero o serviço ${a.nome}: ${n.nome}.`, false)}
            </article>`).join("")}
        </div>`).join("")}
      <p class="pr-consulta"><span>${esc(P.avulsos.sobConsulta)}</span>
        <a class="link-seta" href="${wa("Olá! Vim pelo site da Move AI e quero conversar sobre um projeto sob medida.")}" target="_blank" rel="noopener noreferrer">Conversar sobre o projeto →</a></p>
    </div>

    <div class="pr-letras">
      <p>${esc(P.regraPacotes)}</p>
      <p><strong>${esc(P.foraDosPacotes.titulo)}</strong> ${esc(P.foraDosPacotes.texto)}</p>
      <p><strong>Formas de pagamento:</strong> ${esc(P.foraDosPacotes.pagamento)}</p>
      <p>Cada entrega tem 2 rodadas de ajuste. Depois do pagamento, domínio, site, perfil e arquivos da marca ficam no seu nome. Detalhes nos <a href="/termos-de-uso">Termos de Uso</a>.</p>
    </div>

    <div class="pr-isca" id="analise">
      <div class="pr-isca-texto">
        <p class="pr-isca-rotulo"><span aria-hidden="true"></span>Análise gratuita</p>
        <h3>${esc(P.isca.titulo)}</h3>
        <p>${esc(P.isca.texto)}</p>
        <ul class="pr-isca-olha" aria-label="O que a gente olha">
          <li>Google</li><li>Instagram</li><li>Site</li><li>Marca</li>
        </ul>
      </div>
      <form class="pr-form" novalidate>
        <p class="pr-form-cabeca">Conta pra gente <b>em 30 segundos</b></p>
        <label class="pr-campo"><input name="nome" maxlength="120" autocomplete="name" placeholder=" " required><span>Seu nome</span></label>
        <label class="pr-campo"><input name="whats" maxlength="20" type="tel" autocomplete="tel" inputmode="tel" placeholder=" " required><span>WhatsApp</span></label>
        <label class="pr-campo"><input name="empresa" maxlength="160" autocomplete="organization" placeholder=" " required><span>Empresa</span></label>
        <label class="pr-campo"><input name="cidade" maxlength="80" autocomplete="address-level2" placeholder=" " required><span>Cidade</span></label>
        <p class="pr-erro" role="alert" hidden>Preencha os quatro campos.</p>
        <button class="btn" type="submit">Me mostra por onde começar <span class="seta">→</span></button>
        <p class="pr-form-nota">Você confirma o envio no WhatsApp e a gente responde em até 24 horas úteis. Seus dados servem só para esta análise (<a href="/politica-de-privacidade">política de privacidade</a>).</p>
      </form>
    </div>`;
}

export function iniciarPrecos() {
  const sec = document.getElementById("precos");
  if (!sec) return;
  if (!sec.querySelector(".pr-pacotes")) sec.innerHTML = htmlPrecos();

  // abas com teclado (setas esquerda e direita)
  const botoes = [...sec.querySelectorAll('[role="tab"]')];
  const ativar = (b) => {
    botoes.forEach((x) => { const on = x === b; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; document.getElementById(x.getAttribute("aria-controls")).hidden = !on; });
    b.focus({ preventScroll: true });
    b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  };
  botoes.forEach((b, i) => {
    b.addEventListener("click", () => ativar(b));
    b.addEventListener("keydown", (e) => {
      const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (d) { e.preventDefault(); ativar(botoes[(i + d + botoes.length) % botoes.length]); }
    });
  });

  // carrossel do celular: começa no Presença e marca o ponto do card visível
  const trilho = sec.querySelector(".pr-pacotes");
  const cards = [...trilho.children];
  const pontos = [...sec.querySelectorAll(".pr-pontos span")];
  const ordem = matchMedia("(max-width: 900px)");
  const marcar = () => {
    const meio = trilho.scrollLeft + trilho.clientWidth / 2;
    let melhor = 0;
    cards.forEach((c, i) => { if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - meio) < Math.abs(cards[melhor].offsetLeft + cards[melhor].offsetWidth / 2 - meio)) melhor = i; });
    const visual = [...cards].sort((a, b) => a.offsetLeft - b.offsetLeft).indexOf(cards[melhor]);
    pontos.forEach((p, i) => p.classList.toggle("on", i === visual));
  };
  const posicionar = () => {
    if (!ordem.matches) return;
    const alvo = trilho.querySelector(".pr-alvo");
    trilho.scrollLeft = alvo.offsetLeft - (trilho.clientWidth - alvo.offsetWidth) / 2;
    marcar();
  };
  trilho.addEventListener("scroll", () => requestAnimationFrame(marcar), { passive: true });
  ordem.addEventListener("change", posicionar);
  requestAnimationFrame(posicionar);

  // diagnóstico: sem banco, só monta a mensagem e abre o WhatsApp
  const form = sec.querySelector(".pr-form");
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form));
    const ok = Object.values(d).every((v) => v.trim());
    form.querySelector(".pr-erro").hidden = ok;
    if (!ok) return;
    window.open(wa(`Olá! Quero a análise gratuita da Move AI.\nNome: ${d.nome}\nWhatsApp: ${d.whats}\nEmpresa: ${d.empresa}\nCidade: ${d.cidade}`), "_blank", "noopener");
  });
}
