// Página /analise-gratuita: a porta de entrada que vem da bio do Instagram.
// Abertura leve (só CSS), relatório animado e o mesmo formulário com agenda da home.
// e o mesmo formulário com agenda (contato.js).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { inject as medirVisitas } from "@vercel/analytics";
import { injectSpeedInsights } from "@vercel/speed-insights";

document.documentElement.dataset.mv = __ASSINATURA__;
medirVisitas();
injectSpeedInsights();

gsap.registerPlugin(ScrollTrigger);
const raiz = document.documentElement;
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

/* ---------- rolagem suave ---------- */
let lenis = null;
if (!reduzido) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
// formulário e botão do WhatsApp carregam depois da página (não pesam no carregamento)
let contato = null;
const carregarContato = () => contato ||= import("./contato.js").then((m) => {
  m.iniciarContato({ aoAbrir: () => lenis?.stop(), aoFechar: () => lenis?.start() });
  m.formularioNaPagina($("#form-analise"));
});
addEventListener("load", () => (window.requestIdleCallback || setTimeout)(carregarContato, { timeout: 2000 }));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { carregarContato(); o.disconnect(); } }, { rootMargin: "800px" }).observe($("#form-analise"));

/* ---------- faíscas saindo do presente ---------- */
if (!reduzido) {
  const caixaF = $(".an-faiscas"), cores = ["#e9d5ff", "#c084fc", "#a855f7", "#f0e6ff"];
  for (let i = 0; i < (innerWidth < 700 ? 10 : 18); i++) {
    const f = document.createElement("i"), r = (a, b) => a + Math.random() * (b - a);
    f.style.cssText = `--t:${r(2, 5).toFixed(1)}px;--c:${cores[i % 4]};--d:${r(3, 6).toFixed(1)}s;--a:${r(-6, 0).toFixed(1)}s;--dx:${r(-140, 140).toFixed(0)}px;--dy:${r(-360, -140).toFixed(0)}px`;
    caixaF.append(f);
  }
}

/* ---------- topo: menu do celular, barra compacta e âncoras ---------- */
const topo = $(".topo"), botaoMenu = $(".topo-menu"), menuMovel = $("#menu-movel");
function menuAberto(abre) {
  menuMovel.hidden = !abre;
  botaoMenu.setAttribute("aria-expanded", String(abre));
  botaoMenu.setAttribute("aria-label", abre ? "Fechar menu" : "Abrir menu");
  raiz.classList.toggle("menu-aberto", abre);
}
botaoMenu.addEventListener("click", () => menuAberto(menuMovel.hidden));
menuMovel.addEventListener("click", (e) => { if (e.target.closest("a")) menuAberto(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !menuMovel.hidden) { menuAberto(false); botaoMenu.focus(); } });
document.addEventListener("click", (e) => { if (!menuMovel.hidden && !e.target.closest(".topo")) menuAberto(false); });
const compacto = () => topo.classList.toggle("compacto", scrollY > 60);
compacto();
addEventListener("scroll", compacto, { passive: true });
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const alvo = $(a.getAttribute("href"));
    if (!alvo) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(alvo, { offset: -10, duration: 1.4 }) : alvo.scrollIntoView();
  })
);

/* ---------- atmosferas: a cor do fundo muda com a rolagem (mesmas da home) ---------- */
const escuro = { "--fg": "#f4f1ec", "--muted": "rgba(244,241,236,0.72)", "--dim": "rgba(244,241,236,0.54)", "--line": "rgba(244,241,236,0.14)" };
const PAL = {
  noite: { tema: "escuro", v: { ...escuro, "--bg": "#0a0710", "--surface": "rgba(255,255,255,0.045)", "--acento": "#b58cf0", "--trilha": "#00c3d0", "--glow": "rgba(91,31,142,0.32)" } },
  roxo: { tema: "escuro", v: { ...escuro, "--bg": "#2a0b47", "--surface": "rgba(255,255,255,0.06)", "--acento": "#d4b6ff", "--trilha": "#00c3d0", "--glow": "rgba(0,195,208,0.16)" } },
  azul: { tema: "escuro", v: { ...escuro, "--bg": "#0c2a5e", "--surface": "rgba(255,255,255,0.06)", "--acento": "#7fe9f0", "--trilha": "#00c3d0", "--glow": "rgba(164,92,255,0.24)" } },
  papel: { tema: "claro", v: { "--fg": "#140f1c", "--muted": "rgba(20,15,28,0.68)", "--dim": "rgba(20,15,28,0.6)", "--line": "rgba(20,15,28,0.13)", "--bg": "#f2efe9", "--surface": "#fbfaf7", "--acento": "#5b1f8e", "--trilha": "#5b1f8e", "--glow": "rgba(0,195,208,0.10)" } },
};
const paraNum = (c) => (c.startsWith("#") ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1] : c.match(/[\d.]+/g).map(Number));
Object.entries(PAL).forEach(([nome, p]) => ((p.nome = nome), (p.n = Object.fromEntries(Object.entries(p.v).map(([k, c]) => [k, paraNum(c)])))));
const secoes = $$("[data-atmos]");
let viradas = [], ultimo = "";
const feito = {};
function medirAtmos() {
  viradas = [];
  secoes.forEach((sec, i) => {
    if (!i || sec.dataset.atmos === secoes[i - 1].dataset.atmos) return;
    const t = sec.getBoundingClientRect().top + scrollY;
    viradas.push({ de: PAL[secoes[i - 1].dataset.atmos], para: PAL[sec.dataset.atmos], ini: t - innerHeight * 0.8, fim: t - innerHeight * 0.25 });
  });
  ultimo = "";
  aplicarAtmos();
}
function aplicarAtmos() {
  const y = scrollY;
  let de = PAL[secoes[0].dataset.atmos], para = de, t = 0;
  for (const v of viradas) {
    if (y >= v.fim) { de = para = v.para; continue; }
    if (y > v.ini) { de = v.de; para = v.para; t = (y - v.ini) / (v.fim - v.ini); }
    break;
  }
  const e = Math.round(t * t * (3 - 2 * t) * 40) / 40;
  const chave = de === para ? para.nome : `${de.nome}>${para.nome}:${e}`;
  if (chave === ultimo) return;
  ultimo = chave;
  for (const k in de.n) {
    const a = de.n[k], b = para.n[k], m = a.map((x, i) => x + (b[i] - x) * e);
    const v = `rgba(${m[0] | 0},${m[1] | 0},${m[2] | 0},${m[3].toFixed(3)})`;
    if (feito[k] !== v) { feito[k] = v; raiz.style.setProperty(k, v); }
  }
  const tema = e < 0.5 ? de.tema : para.tema;
  if (raiz.dataset.tema !== tema) raiz.dataset.tema = tema;
}
medirAtmos();
addEventListener("scroll", aplicarAtmos, { passive: true });
ScrollTrigger.addEventListener("refresh", medirAtmos);

/* ---------- o relatório se preenche, item a item, e recomeça ---------- */
const scan = $(".scan"), itens = $$(".scan-item"), statusTxt = $(".scan-status-txt");
if (reduzido) {
  itens.forEach((el) => el.classList.add("feito"));
  scan.classList.add("pronto"); statusTxt.textContent = "Pronto";
} else {
  let ciclo = null, visivel = false;
  const rodar = () => {
    ciclo = gsap.timeline({ paused: !visivel, onComplete: rodar })
      .call(() => { itens.forEach((el) => el.classList.remove("lendo", "feito")); scan.classList.remove("pronto"); statusTxt.textContent = "Analisando"; })
      .to({}, { duration: 0.5 });
    itens.forEach((el) => {
      ciclo.call(() => el.classList.add("lendo")).to({}, { duration: 0.95 }).call(() => { el.classList.remove("lendo"); el.classList.add("feito"); }).to({}, { duration: 0.15 });
    });
    ciclo.call(() => { scan.classList.add("pronto"); statusTxt.textContent = "Pronto"; }).to({}, { duration: 4.5 });
  };
  new IntersectionObserver(([e]) => {
    visivel = e.isIntersecting;
    if (!ciclo) { if (visivel) rodar(); return; }
    visivel ? ciclo.play() : ciclo.pause();
  }, { threshold: 0.3 }).observe(scan);
}

/* ---------- entradas com a rolagem ---------- */
$$(".an-passo").forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 80%", once: true, onEnter: () => el.classList.add("tocado") }));
if (!reduzido) {
  $$(".an-olhar-texto, .an-como-cabeca, .an-duvidas .sec-cabeca").forEach((c) =>
    gsap.from(c.children, { y: 50, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: c, start: "top 82%" } })
  );
  gsap.from(".scan", { y: 80, rotateX: 8, opacity: 0, duration: 1.4, ease: "expo.out", scrollTrigger: { trigger: ".scan", start: "top 88%" } });
  ScrollTrigger.batch(".an-passo, .an-duvidas .faq-item", { start: "top 92%", once: true, onEnter: (els) => gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.1, overwrite: true, clearProps: "transform,opacity" }) });
}
document.fonts?.ready.then(() => ScrollTrigger.refresh());

// Luz nasce no centro da abertura da caixa, em qualquer tela (calcula o object-fit: cover)
(() => {
  const hero = $(".an-hero"), vida = $(".an-vida"), img = $(".an-foto img");
  if (!hero || !vida || !img) return;
  const ABERTURA = { pc: [0.7184, 0.6], cel: [0.5003, 0.57] };
  const posicionar = () => {
    if (!img.naturalWidth) return;
    const [fx, fy] = /celular/.test(img.currentSrc) ? ABERTURA.cel : ABERTURA.pc;
    const r = img.getBoundingClientRect(), h = hero.getBoundingClientRect();
    const esc = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight);
    const w = img.naturalWidth * esc, al = img.naturalHeight * esc;
    const [px, py] = getComputedStyle(img).objectPosition.split(" ").map((v) => parseFloat(v) / 100);
    const x = r.left - h.left + (r.width - w) * px + fx * w;
    const y = r.top - h.top + (r.height - al) * py + fy * al;
    vida.style.setProperty("--x", x + "px");
    vida.style.setProperty("--y", y + "px");
  };
  img.complete ? posicionar() : img.addEventListener("load", posicionar);
  setTimeout(posicionar, 2300);
  let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(posicionar, 120); });
  new IntersectionObserver(([e]) => hero.classList.toggle("an-pausa", !e.isIntersecting)).observe(hero);
})();
