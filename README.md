# MaderoTerapie Hranice – vylepšený web + landing page

Statický web bez závislostí. `node build.mjs` → `dist/`. Náhled: `python3 -m http.server 4322 -d dist`.

- `/` – hlavní web (stejný vzhled jako www.maderohranice.cz, opravené chyby, víc textu pro Google)
- `/konzultace/` – landing page pro reklamy na Facebooku/Instagramu (noindex, bez menu, jeden cíl: nechat číslo)
- `/dekujeme/` – po odeslání formuláře (tady se měří konverze „Lead“)
- `/ochrana-osobnich-udaju/`, `404.html`

Seznam nalezených chyb: `AUDIT.md`.

## Co se změnilo na hlavním webu (vzhled zůstal)
- Telefon je klikací všude, na mobilu ikona telefonu + spodní lišta „Zavolat / Rezervovat termín“.
- Nový formulář „Nezávazná konzultace“ (pro ty, kdo nechtějí rovnou rezervovat).
- Doplněná **maderoterapie obličeje (340 Kč)** a **ceny KES MED 360 (800 / 900 Kč)** – byly jen v Reserviu.
- Text z ~430 na ~1 070 slov: co je maderoterapie, jak probíhá návštěva, obličej, KES MED 360, 8 častých dotazů, Hranice a okolí.
- SEO: UTF-8, nový title a description, H1 s „Maderoterapie Hranice“ + „lymfatická masáž“, strukturovaná data BeautySalon s ceníkem a FAQ, správný robots.txt a sitemap, alt texty.
- Opravené chyby a nesmysly („strie (strie)“, „připevnění očního víčka“, „KES MED 360 – LPG“), zmírněné zdravotní sliby (imunita, toxiny, liposukce).
- Rychlost: fotky WebP ve 2 velikostech, lazy loading, písmo z vlastního serveru, YouTube až po kliknutí (youtube-nocookie) – původně se hned načítalo 6 přehrávačů.
- GDPR: zásady ochrany osobních údajů, žádný Google bez souhlasu, Meta Pixel jen se souhlasem.
- Patička bez reklamy agentury.

## Nasazení (Netlify, stejně jako bagry-jakes)
1. Netlify → nový web z této složky (build `node build.mjs`, publish `dist`). Formulář funguje sám (Netlify Forms), v Netlify zapnout e-mailové upozornění na nový formulář.
2. Meta Pixel: Environment variable `META_PIXEL_ID` = ID pixelu → znovu nasadit. Na `/dekujeme/` se odešle událost **Lead**.
3. Doménu www.maderohranice.cz přesměrovat na Netlify, bez-www jde 301 na www.
4. Google Search Console: odeslat sitemapu.

## Facebook reklamy – odkaz
`https://www.maderohranice.cz/konzultace/?utm_source=facebook&utm_campaign=NAZEV&utm_content=VARIANTA`
- `&zajem=kes` předvybere KES MED 360, `&zajem=oblicej` obličej.
- UTM se uloží k odeslanému formuláři, takže uvidíte, která reklama přivedla klientku.
- Cíl kampaně: Potenciální zákazníci / Konverze na událost Lead.
- Pravidla Mety: v reklamě nepoužívat fotky „před / po“, detail celulitidy ani oslovení typu „Trápí vás celulitida?“ (osobní atributy). Landing page je napsaná pozitivně, aby prošla schválením.

## Doplnit od klientky
- Jméno terapeutky + fotka (zvyšuje důvěru), otevírací doba, parkování.
- Skutečné recenze z Googlu / Facebooku (nevymýšlet).
- Potvrdit, že telefonická konzultace je zdarma (na landing page to tak stojí).
