import { defineConfig } from "vite";
import { htmlPrecos } from "./src/precos.js";

// Assinatura secreta da Move (prova de autoria se alguém copiar o site).
// O registro de onde ela aparece fica em MoveAIOS/10-site-da-move.md, nunca no próprio site.
const ASSINATURA = "MV-2889AAD7";

// O CSS vai direto no HTML: sem esse pedido extra, a página pinta antes
// (PageSpeed: "solicitações que bloquearam a renderização").
const embutidos = new Set();
const cssNoHtml = () => ({
  name: "css-no-html",
  apply: "build",
  enforce: "post",
  transformIndexHtml: {
    order: "post",
    handler(html, ctx) {
      for (const [nome, item] of Object.entries(ctx.bundle || {})) {
        if (!nome.endsWith(".css") || item.type !== "asset") continue;
        const tag = new RegExp(`<link[^>]*href="/${nome.replace(/[.]/g, "\.")}"[^>]*>`);
        // o mesmo CSS pode servir a mais de uma página: só sai do pacote no fim
        if (tag.test(html)) { html = html.replace(tag, () => `<style>${item.source}</style>`); embutidos.add(nome); }
      }
      return html;
    },
  },
  generateBundle: { order: "post", handler(_, bundle) { embutidos.forEach((n) => delete bundle[n]); } },
});

// A seção de preços sai pronta no HTML (antes só aparecia depois do JavaScript,
// e quem lia a página sem JS, como o Google em parte das visitas, não via o escopo dos pacotes).
const precosNoHtml = () => ({
  name: "precos-no-html",
  transformIndexHtml(html) {
    return html.replace(
      /<section class="precos" id="precos" data-atmos="noite"><\/section>/,
      () => `<section class="precos" id="precos" data-atmos="noite">${htmlPrecos()}</section>`
    );
  },
});

// Anticópia: tira os comentários do HTML publicado e planta a assinatura.
const protecao = () => ({
  name: "protecao-anticopia",
  apply: "build",
  enforce: "post",
  transformIndexHtml: {
    order: "post",
    handler(html) {
      html = html.replace(/<!--(?!\[if)[\s\S]*?-->/g, "");
      html = html.replace(/\n\s*\n+/g, "\n");
      html = html.replace("<head>", `<head>\n<!-- ${ASSINATURA} · © Move AI · moveai.tech -->`);
      return html;
    },
  },
});

export default defineConfig({
  plugins: [precosNoHtml(), cssNoHtml(), protecao()],
  define: { __ASSINATURA__: JSON.stringify(ASSINATURA) },
  build: {
    sourcemap: false, // nunca publicar o mapa do código-fonte
    minify: true, // código publicado minificado (Vite 8: Oxc)
    cssMinify: true,
    // duas páginas: a home e a da análise gratuita (link da bio do Instagram)
    rollupOptions: { input: { main: "index.html", analise: "analise-gratuita/index.html", briefing: "briefing/index.html" } },
  },
});
