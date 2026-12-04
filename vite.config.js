import { defineConfig } from "vite";

// O CSS vai direto no HTML: sem esse pedido extra, a página pinta antes
// (PageSpeed: "solicitações que bloquearam a renderização").
const cssNoHtml = () => ({
  name: "css-no-html",
  apply: "build",
  enforce: "post",
  transformIndexHtml: {
    order: "post",
    handler(html, ctx) {
      for (const [nome, item] of Object.entries(ctx.bundle || {})) {
        if (!nome.endsWith(".css") || item.type !== "asset") continue;
        const tag = new RegExp(`<link[^>]*href="/${nome.replace(/[.]/g, "\\.")}"[^>]*>`);
        if (tag.test(html)) {
          html = html.replace(tag, () => `<style>${item.source}</style>`);
          delete ctx.bundle[nome];
        }
      }
      return html;
    },
  },
});

export default defineConfig({ plugins: [cssNoHtml()] });
