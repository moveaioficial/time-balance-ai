// Anticópia: barra programas que baixam ou raspam o site inteiro.
// Roda na Vercel (Routing Middleware) antes de cada pedido. Buscadores, redes sociais
// e agentes de IA liberados no robots.txt continuam entrando normalmente.
// O limite de pedidos por minuto fica no Firewall da Vercel (regra "limite-por-ip").
export const config = { matcher: "/((?!_vercel).*)" };

const BLOQUEADOS = /httrack|wget|curl\/|python-requests|python-urllib|aiohttp|httpx|scrapy|go-http-client|node-fetch|axios|java\/|okhttp|libwww|lwp-|sitesucker|webcopier|webzip|teleport|offline explorer|website downloader|webreaper|getright|pagenest|cyotek|headlesschrome|phantomjs|puppeteer|playwright|selenium|semrushbot|ahrefsbot|mj12bot|dotbot|petalbot|bytespider|dataforseobot|blexbot|ccbot|magpie-crawler|zgrab|masscan/i;

export default function middleware(request) {
  const ua = request.headers.get("user-agent") || "";
  if (!ua.trim() || BLOQUEADOS.test(ua)) {
    return new Response("Acesso bloqueado.", { status: 403, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  }
}
