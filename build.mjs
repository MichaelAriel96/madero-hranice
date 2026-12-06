// Statický build webu MaderoTerapie Hranice – bez závislostí.
// node build.mjs  →  dist/
// Náhled na GitHub Pages: BASE_PATH=/madero-hranice PREVIEW=1 node build.mjs
import { readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = dirname(fileURLToPath(import.meta.url));
const SRC = join(ROOT, 'src');
const DIST = join(ROOT, 'dist');
const SITE = 'https://www.maderohranice.cz';
const BASE = (process.env.BASE_PATH || '').replace(/\/$/, '');
const PREVIEW = !!process.env.PREVIEW;
// Meta Pixel: doplňte ID (jen číslo). Prázdné = pixel se vůbec nenačte.
const PIXEL_ID = process.env.META_PIXEL_ID || '';

const withBase = (txt) => !BASE ? txt : txt
  .replace(/\b(href|src|action|content)="\/(?!\/)/g, `$1="${BASE}/`)
  .replace(/(srcset="[^"]*")/g, (m) => m.replace(/(^srcset="|, )\/(?!\/)/g, `$1${BASE}/`))
  .replace(/url\("?\/(?!\/)/g, (m) => m.replace('/', `${BASE}/`));
const dims = JSON.parse(readFileSync(join(SRC, 'img/dims.json'), 'utf8'));

rmSync(DIST, { recursive: true, force: true });
mkdirSync(DIST, { recursive: true });

cpSync(join(SRC, 'fonts'), join(DIST, 'fonts'), { recursive: true });
cpSync(join(SRC, 'img'), join(DIST, 'img'), { recursive: true, filter: (p) => !p.endsWith('dims.json') });
for (const f of readdirSync(join(SRC, 'static'))) cpSync(join(SRC, 'static', f), join(DIST, f), { recursive: true });

mkdirSync(join(DIST, 'css'), { recursive: true });
writeFileSync(join(DIST, 'css/site.css'), withBase(readFileSync(join(SRC, 'css/site.css'), 'utf8')));
let js = readFileSync(join(SRC, 'static/js/site.js'), 'utf8').replace('__PIXEL_ID__', PIXEL_ID);
writeFileSync(join(DIST, 'js/site.js'), js);

const layout = readFileSync(join(SRC, 'layout.html'), 'utf8');
const partials = Object.fromEntries(
  readdirSync(join(SRC, 'partials')).map((f) => [f.replace('.html', ''), readFileSync(join(SRC, 'partials', f), 'utf8')])
);

// <x-img src="jmeno" alt="…" sizes="…" class="…" eager>
function img(attrs) {
  const a = Object.fromEntries([...attrs.matchAll(/([\w-]+)(?:="([^"]*)")?/g)].map((m) => [m[1], m[2] ?? true]));
  const name = a.src;
  if (!dims[name]) throw new Error(`Chybí obrázek ${name}`);
  const [w, h] = dims[name];
  const has640 = w > 700;
  const srcset = has640 ? ` srcset="/img/${name}-640.webp 640w, /img/${name}.webp ${w}w"` : '';
  const sizes = has640 ? ` sizes="${a.sizes || '(max-width: 50rem) 100vw, 50vw'}"` : '';
  const load = a.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"';
  const cls = a.class ? ` class="${a.class}"` : '';
  return `<img src="/img/${name}.webp"${srcset}${sizes} width="${w}" height="${h}" alt="${a.alt ?? ''}"${load}${cls}>`;
}

// <x-yt id="…" title="…"> – video se načte až po kliknutí
function yt(attrs) {
  const a = Object.fromEntries([...attrs.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  return `<figure class="video" data-yt="${a.id}"><button type="button" class="video__btn" data-title="${a.title}" aria-label="Přehrát video: ${a.title}">` +
    `<img src="/img/yt-${a.id}.webp" width="480" height="270" alt="" loading="lazy" decoding="async"><span class="video__play" aria-hidden="true"></span></button>` +
    `<figcaption>${a.title}</figcaption></figure>`;
}

const AREA = ['Hranice', 'Lipník nad Bečvou', 'Přerov', 'Nový Jičín', 'Odry', 'Bystřice pod Hostýnem', 'Valašské Meziříčí'];
const offer = (name, price, desc) => ({ '@type': 'Offer', price, priceCurrency: 'CZK', itemOffered: { '@type': 'Service', name, ...(desc ? { description: desc } : {}) } });
const BUSINESS = {
  '@type': 'BeautySalon',
  '@id': `${SITE}/#salon`,
  name: 'MaderoTerapie Hranice',
  legalName: 'Eva Jakešová',
  url: `${SITE}/`,
  logo: `${SITE}/img/logo.png`,
  image: `${SITE}/img/snippetsIMG.jpg`,
  description: 'Maderoterapie (lymfatická masáž dřevěnými válečky), maderoterapie obličeje a vakuová válečková masáž přístrojem KES MED 360 v Hranicích.',
  telephone: '+420775477337',
  email: 'info@maderohranice.cz',
  taxID: '19086512',
  priceRange: '340–6200 Kč',
  address: { '@type': 'PostalAddress', streetAddress: 'Tř. 1. máje 2063', addressLocality: 'Hranice', postalCode: '753 01', addressRegion: 'Olomoucký kraj', addressCountry: 'CZ' },
  areaServed: AREA.map((n) => ({ '@type': 'City', name: n })),
  sameAs: ['https://www.facebook.com/maderoterapiehranice/', 'https://www.instagram.com/madero_hranice/'],
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Ceník', itemListElement: [
    offer('Maderoterapie 70 minut', '720'),
    offer('Maderoterapie – permanentka 5×', '3450'),
    offer('Maderoterapie – permanentka 10×', '6200'),
    offer('Maderoterapie obličeje', '340'),
    offer('KES MED 360 – spodní část těla', '800', 'hýždě, stehna, lýtka'),
    offer('KES MED 360 – horní část těla', '800', 'boky, záda, břicho, paže'),
    offer('KES MED 360 – spodní část těla a břicho', '900', 'hýždě, stehna, lýtka, boky, břicho'),
  ] },
};

function schemaFor(meta, body) {
  const graph = [];
  if (meta.schema === 'business') graph.push(BUSINESS);
  // FAQ ze stránky: <details class="faq__item"><summary>Otázka</summary><div>Odpověď</div></details>
  if (meta.faq) {
    const qa = [...body.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<div[^>]*>([\s\S]*?)<\/div>/g)]
      .map(([, q, a]) => ({ '@type': 'Question', name: strip(q), acceptedAnswer: { '@type': 'Answer', text: strip(a) } }));
    if (qa.length) graph.push({ '@type': 'FAQPage', mainEntity: qa });
  }
  if (!graph.length) return '';
  return `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph })}</script>`;
}
const strip = (s) => s.replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

const pages = [];
function render(file) {
  const raw = readFileSync(join(SRC, 'pages', file), 'utf8');
  const m = raw.match(/^<!--\s*([\s\S]*?)\s*-->\n/);
  const meta = JSON.parse(m[1]);
  let body = raw.slice(m[0].length);
  body = body.replace(/\{\{>\s*([\w-]+)\s*\}\}/g, (_, n) => partials[n]);
  body = body.replace(/<x-img\s+([^>]*?)\s*\/?>/g, (_, a) => img(a));
  body = body.replace(/<x-yt\s+([^>]*?)\s*\/?>/g, (_, a) => yt(a));
  const canonical = meta.path === null || meta.noindex ? '' : `<link rel="canonical" href="${SITE}${meta.path}">`;
  let html = layout
    .replaceAll('{{title}}', meta.title)
    .replaceAll('{{description}}', meta.description)
    .replaceAll('{{canonical}}', canonical)
    .replaceAll('{{url}}', SITE + (meta.path ?? '/'))
    .replaceAll('{{robots}}', meta.noindex || PREVIEW ? '<meta name="robots" content="noindex">' : '')
    .replaceAll('{{schema}}', schemaFor(meta, body))
    .replaceAll('{{bodyclass}}', meta.bodyclass || '')
    .replace('{{header}}', partials[meta.header || 'header'])
    .replace('{{footer}}', partials[meta.footer || 'footer'])
    .replace('{{body}}', body);
  // česká typografie: jednopísmenné předložky a spojky nezůstanou na konci řádku
  html = html.replace(/(<body[\s\S]*)/, (b) => b.replace(/>([^<]+)</g, (m, t) => '>' + t.replace(/(^|[\s(])([kvszaouiKVSZAOUI]) /g, '$1$2 ') + '<'));
  if (PREVIEW) html = html.replaceAll('data-netlify="true"', 'data-netlify="true" data-preview="1"');
  html = withBase(html);
  const out = meta.file ? join(DIST, meta.file) : join(DIST, meta.path, 'index.html');
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  if (!meta.noindex && meta.path) pages.push(meta);
}
readdirSync(join(SRC, 'pages')).filter((f) => f.endsWith('.html')).forEach(render);

const today = new Date().toISOString().slice(0, 10);
writeFileSync(join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages
    .sort((a, b) => a.path.length - b.path.length)
    .map((p) => `  <url><loc>${SITE}${p.path}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), PREVIEW ? 'User-agent: *\nDisallow: /\n'
  : `User-agent: *\nAllow: /\nDisallow: /dekujeme/\n\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`Hotovo: ${pages.length} stránek v sitemapě → dist/${PIXEL_ID ? ' (Meta Pixel zapnutý)' : ''}`);
