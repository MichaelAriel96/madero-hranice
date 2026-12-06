// MaderoTerapie Hranice – drobnosti bez knihoven. Web funguje i bez JavaScriptu.
(() => {
  const PIXEL_ID = '__PIXEL_ID__'; // doplní build z META_PIXEL_ID; prázdné = žádný pixel

  // YouTube až po kliknutí (youtube-nocookie.com)
  document.querySelectorAll('[data-yt]').forEach((box) => {
    const btn = box.querySelector('button');
    btn?.addEventListener('click', () => {
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
      f.title = btn.dataset.title || 'Video';
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      btn.replaceWith(f);
      f.focus();
    }, { once: true });
  });

  // Plovoucí Rezervace nepřekrývá kontakt a formulář
  const fab = document.querySelector('.fab');
  const kontakt = document.getElementById('kontakt');
  if (fab && kontakt && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => fab.classList.toggle('is-hidden', e.isIntersecting)).observe(kontakt);
  }

  // Formulář: odkud lead přišel (stránka + UTM z reklamy), uloží se k poptávce
  const form = document.getElementById('konzultace-form');
  if (form) {
    let utm = {};
    try {
      const q = new URLSearchParams(location.search);
      if (q.get('utm_source')) {
        utm = { utm_source: q.get('utm_source'), utm_campaign: q.get('utm_campaign') || '', utm_content: q.get('utm_content') || '' };
        sessionStorage.setItem('utm', JSON.stringify(utm));
      } else utm = JSON.parse(sessionStorage.getItem('utm') || '{}');
    } catch { /* soukromé okno */ }
    form.elements.stranka.value = location.pathname;
    for (const k of ['utm_source', 'utm_campaign', 'utm_content']) if (utm[k]) form.elements[k].value = utm[k];
    // ?zajem=KES předvybere službu (odkaz z reklamy)
    const want = new URLSearchParams(location.search).get('zajem');
    if (want) [...form.elements.zajem].find((r) => r.value.toLowerCase().includes(want.toLowerCase()))?.click();

    form.addEventListener('submit', (e) => {
      if (form.dataset.preview) { e.preventDefault(); location.href = form.getAttribute('action'); return; }
      const b = form.querySelector('button[type="submit"]');
      if (b) { b.disabled = true; b.textContent = 'Odesílám…'; }
    });
  }

  // Meta Pixel – jen když je zadané ID a návštěvnice souhlasí
  if (!PIXEL_ID || PIXEL_ID.startsWith('__')) return;
  const KEY = 'souhlas-cookies';
  const get = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const set = (v) => { try { localStorage.setItem(KEY, v); } catch { /* nic */ } };
  const load = () => {
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', PIXEL_ID);
    window.fbq('track', 'PageView');
    if (document.body.classList.contains('is-thanks')) window.fbq('track', 'Lead');
  };
  const state = get();
  if (state === 'ano') { load(); return; }
  if (state === 'ne') return;
  const bar = document.createElement('div');
  bar.className = 'cookies';
  bar.setAttribute('role', 'dialog');
  bar.setAttribute('aria-label', 'Souhlas s cookies');
  bar.innerHTML = '<p>Rádi bychom měřili, jestli naše reklamy na Facebooku a Instagramu fungují (Meta Pixel). <a href="/ochrana-osobnich-udaju/">Více</a></p><div><button type="button" class="btn btn--solid" data-v="ano">Povolit</button><button type="button" class="btn" data-v="ne">Jen nezbytné</button></div>';
  bar.addEventListener('click', (e) => {
    const v = e.target.closest('button')?.dataset.v;
    if (!v) return;
    set(v); bar.remove();
    if (v === 'ano') load();
  });
  document.body.append(bar);
})();
