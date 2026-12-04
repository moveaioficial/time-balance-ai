import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { iniciarRede } from "./rede.js";
import { inject as medirVisitas } from "@vercel/analytics";
import { injectSpeedInsights } from "@vercel/speed-insights";
import { iniciarContato } from "./contato.js";
import { iniciarPrecos } from "./precos.js";
iniciarPrecos();

// estatísticas de visita e de velocidade da Vercel (sem cookie)
medirVisitas();
injectSpeedInsights();
import { rodarIntro as introEstilhaco } from "./intro-estilhaco.js";
import { rodarIntro as introMergulho } from "./intro-mergulho.js";
// qual intro roda: "mergulho" (nova) ou "estilhaco" (a anterior). Para comparar: ?intro=quebra ou ?intro=mergulho
const INTRO_PADRAO = "mergulho";
const pedida = new URLSearchParams(location.search).get("intro");
const rodarIntro = (pedida === "quebra" ? "estilhaco" : pedida === "mergulho" ? "mergulho" : INTRO_PADRAO) === "estilhaco" ? introEstilhaco : introMergulho;

gsap.registerPlugin(ScrollTrigger);
const raiz = document.documentElement;
const reduzido = matchMedia("(prefers-reduced-motion: reduce)").matches;
const fino = matchMedia("(pointer: fine)").matches;
const comIntro = raiz.classList.contains("com-intro");
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const rnd = (a, b) => a + Math.random() * (b - a);

/* ---------- rolagem suave ---------- */
let lenis = null;
if (!reduzido) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  if (comIntro) lenis.stop();
}
const velocidade = () => (lenis ? lenis.velocity : 0);
iniciarContato({ aoAbrir: () => lenis?.stop(), aoFechar: () => lenis?.start() });

/* ---------- menu do celular ---------- */
const botaoMenu = $(".topo-menu"), menuMovel = $("#menu-movel");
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
addEventListener("resize", () => { if (innerWidth > 1000 && !menuMovel.hidden) menuAberto(false); }, { passive: true });
$$('a[href^="#"]').forEach((a) =>
  a.addEventListener("click", (e) => {
    const alvo = $(a.getAttribute("href"));
    if (!alvo) return;
    e.preventDefault();
    lenis ? lenis.scrollTo(alvo, { offset: -10, duration: 1.6 }) : alvo.scrollIntoView();
  })
);

/* ---------- atmosferas: a cor do fundo muda com a rolagem ---------- */
const escuro = { "--fg": "#f4f1ec", "--muted": "rgba(244,241,236,0.72)", "--dim": "rgba(244,241,236,0.54)", "--line": "rgba(244,241,236,0.14)" };
const PAL = {
  noite: { tema: "escuro", v: { ...escuro, "--bg": "#0a0710", "--surface": "rgba(255,255,255,0.045)", "--acento": "#b58cf0", "--trilha": "#00c3d0", "--glow": "rgba(91,31,142,0.32)" } },
  roxo: { tema: "escuro", v: { ...escuro, "--bg": "#2a0b47", "--surface": "rgba(255,255,255,0.06)", "--acento": "#d4b6ff", "--trilha": "#00c3d0", "--glow": "rgba(0,195,208,0.16)" } },
  azul: { tema: "escuro", v: { ...escuro, "--bg": "#0c2a5e", "--surface": "rgba(255,255,255,0.06)", "--acento": "#7fe9f0", "--trilha": "#00c3d0", "--glow": "rgba(164,92,255,0.24)" } },
  papel: { tema: "claro", v: { "--fg": "#140f1c", "--muted": "rgba(20,15,28,0.68)", "--dim": "rgba(20,15,28,0.6)", "--line": "rgba(20,15,28,0.13)", "--bg": "#f2efe9", "--surface": "#fbfaf7", "--acento": "#5b1f8e", "--trilha": "#5b1f8e", "--glow": "rgba(0,195,208,0.10)" } },
};
const paraNum = (c) => (c.startsWith("#") ? [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16), 1] : c.match(/[\d.]+/g).map(Number));
Object.entries(PAL).forEach(([nome, p]) => ((p.nome = nome), (p.n = Object.fromEntries(Object.entries(p.v).map(([k, c]) => [k, paraNum(c)])))));
const atmos = (() => {
  const secoes = $$("[data-atmos]");
  let viradas = [], ultimo = "", feito = {};
  function medir() {
    viradas = [];
    secoes.forEach((sec, i) => {
      if (!i || sec.dataset.atmos === secoes[i - 1].dataset.atmos) return;
      const topo = sec.getBoundingClientRect().top + scrollY;
      viradas.push({ de: PAL[secoes[i - 1].dataset.atmos], para: PAL[sec.dataset.atmos], ini: topo - innerHeight * 0.8, fim: topo - innerHeight * 0.25 });
    });
    ultimo = "";
  }
  function aplicar() {
    const y = scrollY;
    let de = PAL[secoes[0].dataset.atmos], para = de, t = 0;
    for (const v of viradas) {
      if (y >= v.fim) { de = para = v.para; continue; }
      if (y > v.ini) { de = v.de; para = v.para; t = (y - v.ini) / (v.fim - v.ini); }
      break;
    }
    // 40 passos por virada bastam ao olho e poupam o navegador de recalcular a página a cada quadro
    const e = Math.round(t * t * (3 - 2 * t) * 40) / 40;
    const chave = de === para ? para.nome : `${de.nome}>${para.nome}:${e.toFixed(3)}`;
    if (chave === ultimo) return;
    ultimo = chave;
    for (const k in de.n) {
      const a = de.n[k], b = para.n[k];
      const m = a.map((x, i) => x + (b[i] - x) * e);
      const v = `rgba(${m[0] | 0},${m[1] | 0},${m[2] | 0},${m[3].toFixed(3)})`;
      if (feito[k] !== v) { feito[k] = v; raiz.style.setProperty(k, v); }
    }
    const tema = e < 0.5 ? de.tema : para.tema;
    if (raiz.dataset.tema !== tema) raiz.dataset.tema = tema;
  }
  return { medir, aplicar };
})();
atmos.medir(); atmos.aplicar();
addEventListener("scroll", atmos.aplicar, { passive: true }); // só quando a página rola, não a cada quadro
ScrollTrigger.addEventListener("refresh", atmos.medir);

/* ---------- fonte larga: cada letra vira um span com largura e peso próprios ---------- */
const BASE = { "ht-1": [62, 820], "ht-2": [100, 540], "ht-3": [150, 900], "fr-1": [72, 820], "fr-2": [96, 560], "fr-3": [125, 900] };
$$(".ht").forEach((linha) => {
  const [w, g] = BASE[[...linha.classList].find((c) => BASE[c])];
  [...linha.childNodes].forEach((n) => {
    if (n.nodeType !== 3) return;
    const frag = document.createDocumentFragment();
    [...n.textContent].forEach((c) => {
      const s = document.createElement("span");
      s.className = c === " " ? "ch esp" : "ch"; s.textContent = c === " " ? " " : c;
      s.style.setProperty("--w", w); s.style.setProperty("--g", g);
      s._w = w; s._g = g; s._bw = w; s._bg = g;
      frag.append(s);
    });
    n.replaceWith(frag);
  });
});
const letrasHero = $$(".hero-titulo .ch");
const pinta = (s) => { s.style.setProperty("--w", s._w.toFixed(1)); s.style.setProperty("--g", s._g.toFixed(0)); };

/* ---------- abertura ---------- */
let redeLigada = false;
const evitarNaRede = () => {
  const c = $(".rede").getBoundingClientRect();
  return $$(".hero-titulo, .hero-sub, .hero-acoes, .topo-barra").map((el) => { const r = el.getBoundingClientRect(); return [r.left - c.left, r.top - c.top, r.right - c.left, r.bottom - c.top]; });
};
const ligarRede = () => { if (redeLigada) return; redeLigada = true; iniciarRede($(".rede"), velocidade, { reduzido, evitar: evitarNaRede }); };

function esconderTitulo() {
  letrasHero.forEach((s) => { s._w = 36; s._g = 300; pinta(s); });
  gsap.set(".hero-titulo .ch, .hero-titulo .ponto-final", { yPercent: 115 });
  $(".hero-titulo").style.opacity = 1;
}
let proximidadeLigada = false;
function entradaHero() {
  if (raiz.classList.contains("sem-intro")) { esconderTitulo(); gsap.set(".hero .h-anima", { opacity: 0 }); }
  raiz.classList.remove("sem-intro");
  ligarRede();
  if (reduzido) { letrasHero.forEach((s) => { s._w = s._bw; s._g = s._bg; pinta(s); }); gsap.set(".hero-titulo .ch, .hero-titulo .ponto-final, .hero .h-anima", { clearProps: "all" }); trilha.ligar(); return; }
  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
  tl.to(".hero-titulo .ch, .hero-titulo .ponto-final", { yPercent: 0, duration: 1.1, stagger: 0.035 }, 0)
    .to(letrasHero, { _w: (i, s) => s._bw, _g: (i, s) => s._bg, duration: 1.6, stagger: 0.04, ease: "expo.inOut", onUpdate() { this.targets().forEach(pinta); } }, 0.1)
    .fromTo(".hero-sub", { y: 24 }, { y: 0, duration: 1.1 }, 0.3)
    .fromTo(".hero .h-anima", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: 0.08 }, 0.6)
    .add(() => lenis?.start(), 0.5)
    .add(() => { trilha.ligar(); proximidadeLigada = true; medirLetras(); if (!fino) { ondaToque(); ondaOcasional(); } }, 1.5)
    .add(() => ScrollTrigger.refresh(), 1.75);
}

// as letras do título reagem ao mouse: as largas se encolhem, as estreitas se abrem
let centros = [], mouse = null;
function medirLetras() { centros = letrasHero.map((s) => { const r = s.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + scrollY]; }); }
addEventListener("resize", () => proximidadeLigada && medirLetras(), { passive: true });
if (fino && !reduzido) {
  addEventListener("pointermove", (e) => { mouse = [e.clientX, e.clientY + scrollY]; }, { passive: true });
  document.addEventListener("pointerleave", () => (mouse = null));
  gsap.ticker.add(() => {
    if (!proximidadeLigada || scrollY > innerHeight) return;
    letrasHero.forEach((s, i) => {
      let k = 0;
      if (mouse && centros[i] && scrollY < 8) { const d = Math.hypot(mouse[0] - centros[i][0], mouse[1] - centros[i][1]); k = Math.exp(-((d / 190) ** 2)); }
      const larga = s._bw > 120;
      const tw = larga ? s._bw - 78 * k : s._bw + 64 * k, tg = s._bg - 380 * k;
      const nw = s._w + (tw - s._w) * 0.14, ng = s._g + (tg - s._g) * 0.14;
      if (Math.abs(nw - s._w) > 0.05 || Math.abs(ng - s._g) > 0.5) { s._w = nw; s._g = ng; pinta(s); }
    });
  });
}
// no celular (sem mouse), de tempos em tempos uma onda discreta passa por uma linha do título, quase sempre "PARADO"
function ondaOcasional() {
  const linhas = [".ht-3", ".ht-3", ".ht-3", ".ht-1", ".ht-2"];
  const vez = () => setTimeout(() => {
    if (!document.hidden && scrollY < innerHeight * 0.5 && !raiz.classList.contains("janela-aberta")) {
      const chs = $$(`.hero-titulo ${linhas[(Math.random() * linhas.length) | 0]} .ch`);
      gsap.to(chs, { keyframes: [{ _w: (i, s) => (s._bw > 120 ? s._bw - 24 : s._bw + 20), _g: (i, s) => s._bg - 160, duration: 0.6 }, { _w: (i, s) => s._bw, _g: (i, s) => s._bg, duration: 0.95 }], stagger: 0.05, ease: "sine.inOut", onUpdate() { this.targets().forEach(pinta); } });
    }
    vez();
  }, rnd(6000, 9000));
  vez();
}
// no toque, uma onda passa pelas letras uma vez
function ondaToque() {
  gsap.to(letrasHero, { keyframes: [{ _w: (i, s) => (s._bw > 100 ? 80 : 110), _g: 500, duration: 0.45 }, { _w: (i, s) => s._bw, _g: (i, s) => s._bg, duration: 0.7 }], stagger: 0.06, ease: "sine.inOut", onUpdate() { this.targets().forEach(pinta); } });
}

/* ---------- o problema: a pesquisa roda sozinha, sem prender a rolagem ---------- */
// empresas, notas e números fictícios (a tela avisa isso)
const SEGMENTOS = [
  { q: "dentista perto de mim", cat: "Dentista", foto: "dent", emp: [
    ["Odonto Prisma", "4,9", 312, "Centro", "Fecha às 20h", "#5b1f8e"], ["Clínica Lumiar", "4,8", 205, "Vila Augusta", "Fecha às 19h", "#225c9e"],
    ["Instituto Arco Odontologia", "4,8", 167, "Macedo", "Fecha às 18h", "#0a7d86"], ["Sorrisa Clínica Dental", "4,7", 140, "Gopoúva", "Fecha às 19h", "#7b3fbf"],
    ["Dentalis Vila Rio", "4,7", 98, "Vila Rio", "Fecha às 18h", "#2f6fd0"], ["OdontoNorte 24h", "4,6", 233, "Bonsucesso", "Aberto 24 horas", "#3a0a5d"],
    ["Clínica Bem Dental", "4,6", 76, "Maia", "Fecha às 17h", "#1e6f9e"], ["Ortho Picanço", "4,5", 54, "Picanço", "Fecha às 18h", "#6a2fa0"] ] },
  { q: "cabeleireiro aberto agora", cat: "Cabeleireiro", foto: "cab", emp: [
    ["Studio Lume Cabelos", "4,9", 268, "Centro", "Fecha às 21h", "#7b3fbf"], ["Atelier Fio de Ouro", "4,8", 190, "Vila Augusta", "Fecha às 20h", "#225c9e"],
    ["Espaço Trama Hair", "4,8", 143, "Macedo", "Fecha às 19h", "#0a7d86"], ["Salão Nuance", "4,7", 121, "Maia", "Fecha às 20h", "#5b1f8e"],
    ["Corte Fino Studio", "4,7", 88, "Gopoúva", "Fecha às 19h", "#2f6fd0"], ["Casa Mecha", "4,6", 65, "Vila Rio", "Fecha às 18h", "#3a0a5d"],
    ["Studio Vértice", "4,6", 47, "Picanço", "Fecha às 20h", "#1e6f9e"] ] },
  { q: "doceria para encomenda", cat: "Doceria", foto: "doce", emp: [
    ["Doce Alecrim", "4,9", 402, "Centro", "Fecha às 19h", "#a14a8a"], ["Ateliê Açúcar Mascavo", "4,9", 251, "Vila Augusta", "Fecha às 18h", "#5b1f8e"],
    ["Confeitaria Três Camadas", "4,8", 188, "Maia", "Fecha às 20h", "#225c9e"], ["Fornada Doce", "4,8", 132, "Macedo", "Fecha às 19h", "#7b3fbf"],
    ["Mel e Cacau", "4,7", 97, "Gopoúva", "Fecha às 18h", "#0a7d86"], ["Casa do Bolo Alto", "4,7", 81, "Bonsucesso", "Fecha às 17h", "#3a0a5d"],
    ["Doçaria Ponto Firme", "4,6", 59, "Vila Rio", "Fecha às 18h", "#2f6fd0"], ["Brigadeiro Lunar", "4,6", 44, "Picanço", "Fecha às 19h", "#6a2fa0"],
    ["Confeitaria Vila Doce", "4,5", 38, "Maia", "Fecha às 18h", "#1e6f9e"] ] },
];
const estrelas = (n) => { const v = parseFloat(n.replace(",", ".")); const c = v >= 4.75 ? 5 : v >= 3.75 ? 4 : 3; return "★".repeat(c) + "☆".repeat(5 - c); };
const abaQ = $(".serp-aba-q"), urlQ = $(".serp-url-q");
const serp = $(".serp"), janela = $(".serp-janela"), listaEl = $(".serp-lista"), lista = $(".serp-res"), q = $(".serp-q"), posEl = $(".serp-pos");
let voceEl = null;
function montar(seg) {
  lista.textContent = "";
  seg.emp.forEach(([nome, nota, qt, bairro, hora, cor], i) => {
    const li = document.createElement("li"); li.className = "res";
    li.innerHTML = `<div class="res-info"><b></b><small>${nota} <span class="nota">${estrelas(nota)}</span> (${qt}) · ${seg.cat}</small><small>${bairro} · Guarulhos</small><small><span class="aberto">Aberto</span> · ${hora}</small></div><span class="res-foto" style="background:${cor} url(/serp/${seg.foto}-${i + 1}.webp) center/cover"></span><div class="res-acoes"><span>Site</span><span>Rotas</span></div>`;
    li.querySelector("b").textContent = nome;
    lista.append(li);
  });
  voceEl = document.createElement("li"); voceEl.className = "res voce";
  voceEl.innerHTML = `<div class="res-info"><b>Sua empresa</b><small>3,0 <span class="nota">${estrelas("3,0")}</span> (2) · ${seg.cat}</small><small>Guarulhos</small><small>Horário não informado</small></div><span class="res-foto"></span><div class="res-acoes"><span>Rotas</span></div>`;
  lista.append(voceEl);
  posEl.textContent = `${seg.emp.length + 1}º lugar. Quase ninguém rola até aqui.`;
}
const alvoY = () => -Math.max(0, voceEl.offsetTop - janela.clientHeight * 0.3);
let cicloBusca = null, segAtual = 0, buscaVisivel = false;
function rodarSegmento() {
  const seg = SEGMENTOS[segAtual++ % SEGMENTOS.length];
  const txt = { n: 0 };
  cicloBusca = gsap.timeline({ onComplete: rodarSegmento, paused: !buscaVisivel })
    .call(() => { listaEl.classList.add("saindo"); serp.classList.remove("foco"); })
    .to({}, { duration: 0.45 })
    .call(() => { montar(seg); gsap.set(listaEl, { y: 0 }); q.textContent = ""; abaQ.textContent = seg.q; urlQ.textContent = seg.q.replace(/ /g, "+"); })
    .to(txt, { n: seg.q.length, duration: seg.q.length * 0.045, ease: "none", onUpdate: () => (q.textContent = seg.q.slice(0, Math.round(txt.n))) })
    .call(() => listaEl.classList.remove("saindo"))
    .to(listaEl, { y: alvoY, duration: 3.4, ease: "power2.inOut" }, "+=0.6")
    .call(() => serp.classList.add("foco"))
    .to({}, { duration: 3 });
}
if (reduzido) {
  montar(SEGMENTOS[0]); q.textContent = SEGMENTOS[0].q; serp.classList.add("foco");
  requestAnimationFrame(() => gsap.set(listaEl, { y: alvoY() }));
} else {
  // só anima enquanto a janela da busca está na tela
  new IntersectionObserver(([e]) => {
    buscaVisivel = e.isIntersecting;
    if (!cicloBusca) { if (buscaVisivel) rodarSegmento(); return; }
    buscaVisivel ? cicloBusca.play() : cicloBusca.pause();
  }, { threshold: 0.25 }).observe(serp);
}

/* ---------- paradas: um fio que se preenche com a rolagem e acende cada parada ----------
   só transform (scaleY) e uma classe por parada: nada recalcula a página a cada quadro */
const paradas = $(".paradas"), fio = $(".paradas-fio"), fioCor = $(".paradas-fio i");
if (paradas && fio) {
  const itens = $$(".parada", paradas);
  // o fio vai do ponto da primeira parada ao da última
  const medirFio = () => {
    const ref = paradas.parentElement.getBoundingClientRect(), a = itens[0].getBoundingClientRect(), b = itens[itens.length - 1].getBoundingClientRect();
    fio.style.top = a.top - ref.top + 28 + "px";
    fio.style.height = b.top - a.top + "px";
  };
  medirFio();
  ScrollTrigger.addEventListener("refreshInit", medirFio);
  if (reduzido) gsap.set(fioCor, { scaleY: 1 });
  else gsap.fromTo(fioCor, { scaleY: 0 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: fio, start: "top 62%", end: "bottom 62%", scrub: true } });
  itens.forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 62%", toggleClass: { targets: el, className: "movida" } }));
}
$$(".etapa").forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 75%", once: true, onEnter: () => el.classList.add("tocado") }));

/* ---------- círculo à mão em volta de "PARADA" ---------- */
const circulo = $(".fr-circulo path");
if (circulo) {
  // o traço é refeito no tamanho real da palavra: assim a espessura fica igual em toda a volta
  const svgC = circulo.ownerSVGElement;
  const LACO = [[12, 14], [26, 5, 60, 2, 82, 6], [97, 9, 100, 20, 92, 28], [82, 37, 46, 40, 22, 35], [6, 31, 1, 22, 9, 15], [16, 9, 30, 6, 46, 5]];
  const desenhar = () => {
    const w = svgC.clientWidth, h = svgC.clientHeight;
    if (!w || !h) return;
    const P = (x, y) => `${((x / 100) * w).toFixed(1)} ${((y / 40) * h).toFixed(1)}`;
    svgC.setAttribute("viewBox", `0 0 ${w} ${h}`);
    circulo.setAttribute("d", "M" + P(...LACO[0]) + LACO.slice(1).map((c) => ` C ${P(c[0], c[1])}, ${P(c[2], c[3])}, ${P(c[4], c[5])}`).join(""));
  };
  desenhar();
  new ResizeObserver(desenhar).observe(svgC); // acompanha a palavra enquanto as letras esticam
  if (reduzido) gsap.set(circulo, { strokeDashoffset: 0 });
  else gsap.fromTo(circulo, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.3, ease: "power2.inOut", scrollTrigger: { trigger: ".fr-3", start: "top 70%", once: true } });
}
const trilha = { ligar() {} };

/* ---------- intro ou entrada direta ---------- */
function semIntro() { $("#intro")?.remove(); raiz.classList.remove("com-intro"); lenis?.start(); entradaHero(); }
if (comIntro && !reduzido) {
  esconderTitulo();
  gsap.set(".hero .h-anima", { opacity: 0 });
  const sala = $(".intro-sala");
  const espera = new Promise((ok, falha) => { setTimeout(() => falha(new Error("demorou")), 2500); (sala.complete && sala.naturalWidth ? Promise.resolve() : new Promise((r, f) => { sala.onload = r; sala.onerror = f; })).then(() => sala.decode()).then(ok, falha); });
  espera.then(() => rodarIntro({ aoRevelar: entradaHero, aoFim: () => { lenis?.start(); ScrollTrigger.refresh(); } }))
    .catch(() => { gsap.set(".hero .h-anima", { opacity: 1 }); semIntro(); });
} else {
  semIntro();
}

/* ---------- entradas ---------- */
if (!reduzido) {
  $$(".sec-cabeca, .busca-texto, .faq-cabeca, .analise-texto, .analise-lado").forEach((c) => {
    gsap.from(c.children, { y: 50, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.08, scrollTrigger: { trigger: c, start: "top 82%" } });
  });
  // entra uma vez só e termina sempre visível (o "from" repetido num refresh deixava itens meio apagados)
  ScrollTrigger.batch(".etapa, .faq-item", { start: "top 92%", once: true, onEnter: (els) => gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: "expo.out", stagger: 0.1, overwrite: true, clearProps: "transform,opacity" }) });
  // frase: as letras se esticam com a rolagem, como quem sai do lugar
  [".fr-1", ".fr-2", ".fr-3"].forEach((sel, n) => {
    const chs = $$(`${sel} .ch`);
    gsap.fromTo(chs, { _w: 40, _g: 300 }, { _w: (i, s) => s._bw, _g: (i, s) => s._bg, stagger: 0.04, ease: "none", onUpdate() { this.targets().forEach(pinta); }, scrollTrigger: { trigger: ".frase", start: `top ${88 - n * 8}%`, end: "center 55%", scrub: true } });
  });
}

/* ---------- cards que viram ---------- */
$$(".flip").forEach((card) => {
  const btn = $(".flip-toque", card);
  btn.addEventListener("click", () => { const v = card.classList.toggle("virado"); btn.setAttribute("aria-pressed", v); });
});
if (!fino) $$(".face-dica span").forEach((s) => (s.textContent = "Toque para virar"));

let refazer, alturaMain = 0, porConteudo = false;
new ResizeObserver(([e]) => {
  const h = Math.round(e.contentRect.height), primeira = !alturaMain;
  if (Math.abs(h - alturaMain) < 3) return;
  alturaMain = h;
  if (primeira) return;
  // abrir ou fechar uma pergunta do FAQ não redesenha a linha na hora (ela mudaria de forma diante do clique);
  // o refresh fica guardado para a próxima rolagem feita pela pessoa
  if (performance.now() - ultimoToggle < 900) { lenis?.resize(); refreshPendente = true; return; }
  clearTimeout(refazer); refazer = setTimeout(() => { porConteudo = true; ScrollTrigger.refresh(); }, 160);
}).observe($("main"));
let ultimoToggle = -1e9, refreshPendente = false;
document.addEventListener("toggle", (e) => { if (e.target.matches?.(".faq-item")) ultimoToggle = performance.now(); }, true);
const aplicarPendente = () => { if (!refreshPendente) return; refreshPendente = false; porConteudo = true; ScrollTrigger.refresh(); };
addEventListener("wheel", aplicarPendente, { passive: true });
addEventListener("touchmove", aplicarPendente, { passive: true });
addEventListener("keydown", (e) => { if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"].includes(e.key)) aplicarPendente(); });
document.fonts?.ready.then(() => { ScrollTrigger.refresh(); proximidadeLigada && medirLetras(); });
