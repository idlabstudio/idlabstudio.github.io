'use strict';
(() => {
  const testa = document.querySelector('.testa'), menu = document.getElementById('menu'), apri = document.getElementById('apri-menu');
  const piede = document.getElementById('piede');
  if (!testa) return;
  let yPrima = scrollY, piedeVisto = false;
  const stato = (stretta, via) => { document.body.classList.toggle('testa-stretta', stretta); document.body.classList.toggle('testa-via', via); };
  function aggiorna() {
    const y = scrollY, d = y - yPrima;
    if (y <= 80 || menu.classList.contains('aperto') || testa.querySelector(':focus-visible')) { stato(false, false); yPrima = y; return; }
    if (d > 6) stato(true, piedeVisto);
    else if (d < -6) stato(false, false);
    if (Math.abs(d) > 6) yPrima = y;
  }
  addEventListener('scroll', aggiorna, {passive: true});
  if (piede && 'IntersectionObserver' in window) {
    const visti = new Set();
    const guarda = (el, margine) => el && new IntersectionObserver(([e]) => {
      visti[e.isIntersecting ? 'add' : 'delete'](el);
      piedeVisto = visti.size > 0;
      document.body.classList.toggle('testa-via', piedeVisto && document.body.classList.contains('testa-stretta'));
    }, {rootMargin: margine}).observe(el);
    guarda(piede, '0px 0px -40% 0px');
    guarda(piede.querySelector('.pc-logo'), '0px');
  }
  testa.addEventListener('focusin', () => { if (testa.querySelector(':focus-visible')) stato(false, false); });
  apri.addEventListener('click', () => {
    const si = !menu.classList.contains('aperto');
    menu.classList.toggle('aperto', si); apri.setAttribute('aria-expanded', si); apri.textContent = si ? 'Chiudi' : 'Menu';
  });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.classList.contains('aperto')) { apri.click(); apri.focus(); } });
  document.addEventListener('click', e => { if (e.target.closest('a[aria-disabled]')) e.preventDefault(); });
})();

(() => {
  const gp = document.getElementById('oggi'), box = document.getElementById('gp-giornata'), giorni = document.getElementById('gp-giorni');
  if (!gp || !box || !giorni) return;
  let largo = 0;
  const altezza = () => {
    if (innerWidth === largo) return; // only when the screen turns or is resized, not when the bars go away while scrolling
    largo = innerWidth; gp.style.removeProperty('--alt');
    const prova = document.createElement('i'); prova.className = 'gp-prova'; gp.append(prova);
    if (innerHeight < prova.offsetHeight) gp.style.setProperty('--alt', innerHeight + 'px');
    prova.remove();
  };
  altezza(); addEventListener('resize', altezza);
  const link = [...giorni.querySelectorAll('a')];
  let ora = link.findIndex(a => a.hasAttribute('aria-current'));
  const ridotto = matchMedia('(prefers-reduced-motion: reduce)');
  let attesa = 0;
  function mostra(i) {
    const t = document.getElementById('gp-t-' + i); if (!t) return;
    ora = i; clearTimeout(attesa); // at once: a second quick press starts from the day just chosen
    const fai = () => {
      box.replaceChildren(t.content.cloneNode(true));
      gp.className = gp.className.replace(/\bf-\w+/, 'f-' + t.dataset.fondo);
      link.forEach((a, j) => j === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    };
    if (ridotto.matches) return fai();
    gp.classList.add('cambia');
    attesa = setTimeout(() => { fai(); requestAnimationFrame(() => gp.classList.remove('cambia')); }, 200);
  }
  giorni.addEventListener('click', e => {
    const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); const i = +a.dataset.i; if (i !== ora) mostra(i);
  });
  giorni.addEventListener('keydown', e => {
    const k = {ArrowLeft: -1, ArrowRight: 1}[e.key]; if (!k) return;
    const j = Math.max(0, Math.min(link.length - 1, ora + k)); if (j === ora) return;
    e.preventDefault(); mostra(j); link[j].focus();
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => gp.classList.toggle('vivo', e.isIntersecting)).observe(gp);
  else gp.classList.add('vivo');
})();

(() => {
  const el = document.getElementById('servizi'); if (!el) return;
  function apri(s) { // an accordion: the others stay as they are, so nothing above the click ever moves
    const si = s.classList.toggle('aperto'); s.firstElementChild.setAttribute('aria-expanded', si);
    s.classList.remove('gira', 'vede'); if (accesa === s) accesa = null;
  }
  let ultimoScroll = 0, giraTocco = 0;
  addEventListener('scroll', () => { ultimoScroll = performance.now(); }, {passive: true});
  const gestoVero = e => e.pointerType === 'mouse' && (e.movementX || e.movementY) && performance.now() - ultimoScroll > 150;
  let accesa = null, da = '';
  function accendi(s, chi) {
    da = chi; if (s === accesa) return;
    accesa?.classList.remove('gira', 'vede'); accesa = s;
    if (!s || s.classList.contains('aperto')) return;
    s.classList.add('vede');
    if (performance.now() - (s._giro || 0) < 700) return;
    s._giro = performance.now(); s.classList.add('gira');
  }
  if ('IntersectionObserver' in window && matchMedia('(hover: hover)').matches) { // not on touch screens (Edoardo, 22/12)
    const io = new IntersectionObserver(es => {
      const dentro = es.find(e => e.isIntersecting);
      if (dentro) accendi(dentro.target, 'scroll');
      else if (da === 'scroll' && es.some(e => e.target === accesa)) accendi(null, 'scroll');
    }, {rootMargin: '-50% 0px -50% 0px'});
    el.querySelectorAll('.servizio').forEach(s => io.observe(s));
  }
  el.querySelectorAll('.servizio').forEach(s => {
    const b = s.firstElementChild;
    b.addEventListener('click', e => {
      apri(s);
      if (e.pointerType && e.pointerType !== 'mouse') {
        clearTimeout(giraTocco); el.querySelectorAll('.gira').forEach(x => x.classList.remove('gira'));
        s.classList.add('gira'); giraTocco = setTimeout(() => s.classList.remove('gira'), 1600);
      }
    });
    b.addEventListener('pointermove', e => {
      if (!gestoVero(e)) return;
      clearTimeout(s._via);
      if (s.classList.contains('aperto')) return;
      accendi(s, 'mouse');
    });
    b.addEventListener('pointerleave', e => { if (e.pointerType !== 'mouse') return; clearTimeout(s._via); s._via = setTimeout(() => { if (accesa === s && da === 'mouse') accendi(null, 'mouse'); }, 180); });
    b.addEventListener('focus', () => { if (b.matches(':focus-visible')) s.classList.add('gira'); });
    b.addEventListener('blur', () => s.classList.remove('gira'));
  });
})();

(() => {
  const b = document.getElementById('apri-clienti'), muro = document.getElementById('muro'), sez = document.getElementById('per-chi');
  if (!b || !muro) return;
  b.addEventListener('click', () => {
    const si = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', si); sez.classList.toggle('tutti', si);
    b.textContent = si ? 'Torna al nastro −' : 'Tutti i clienti +';
  });
  const ferma = document.getElementById('ferma-nastro'), nastro = sez.querySelector('.nastro');
  ferma.addEventListener('click', () => { ferma.textContent = nastro.classList.toggle('fermo') ? '▶ Avvia' : '❙❙ Ferma'; });
})();

(() => {
  const griglia = document.getElementById('a-griglia'), did = document.getElementById('a-didascalia'), nuvola = document.getElementById('a-nuvola');
  if (!griglia || !did || !nuvola) return;
  const conNuvola = matchMedia('(max-width:900px), (hover:none)'), VUOTA = 'Questa casella è ancora vuota: torna più avanti per scoprire quale scheda arriverà qui.';
  const el = (tag, testo, classe = '') => { const n = document.createElement(tag); n.textContent = testo; if (classe) n.className = classe; return n; };
  const base = () => !griglia.querySelector('a') ? '' : conNuvola.matches ? 'Tocca una casella colorata per vedere la scheda.' : 'Passa sopra una casella per leggere il titolo, cliccala per aprire la scheda.';
  const racconta = c => {
    if (!c || conNuvola.matches) { did.textContent = base(); return; }
    if (c.tagName === 'I') { did.textContent = VUOTA; return; }
    did.replaceChildren(el('span', c.dataset.n, 'tag r-' + c.dataset.r), el('span', c.dataset.d), el('b', c.dataset.t));
  };
  racconta(null);
  let scelta = null;
  function chiudi() { if (!scelta) return; scelta.classList.remove('scelta-ora'); scelta = null; nuvola.className = 'a-nuvola'; nuvola.replaceChildren(); }
  function apri(c) {
    chiudi(); scelta = c; c.classList.add('scelta-ora');
    if (c.tagName === 'I') nuvola.append(el('p', VUOTA));
    else {
      const cima = el('span', '', 'cima'), vai = el('a', 'Leggi →', 'h-link'); vai.href = c.href;
      cima.append(el('span', c.dataset.n, 'tag r-' + c.dataset.r), el('span', c.dataset.d, 'h-meta'));
      nuvola.append(cima, el('b', c.dataset.t)); if (c.dataset.tema) nuvola.append(el('p', c.dataset.tema)); nuvola.append(vai);
    }
    nuvola.classList.add('aperta');
    const t = griglia.getBoundingClientRect(), r = c.getBoundingClientRect(), centro = r.left - t.left + r.width / 2;
    const x = Math.max(0, Math.min(t.width - nuvola.offsetWidth, centro - nuvola.offsetWidth / 2)), sopra = r.top - t.top > nuvola.offsetHeight + 14;
    nuvola.classList.toggle('sopra', sopra);
    nuvola.style.setProperty('--x', x + 'px'); nuvola.style.setProperty('--y', (sopra ? r.top - t.top - 14 : r.bottom - t.top + 14) + 'px');
    nuvola.style.setProperty('--coda', Math.max(14, Math.min(nuvola.offsetWidth - 18, centro - x - 2)) + 'px');
  }
  griglia.addEventListener('click', e => {
    if (!conNuvola.matches || e.metaKey || e.ctrlKey || e.shiftKey || (!e.detail && e.target.closest('a'))) return; // Enter on a square opens the scheda
    const lontano = c => { const r = c.getBoundingClientRect(); return Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)); };
    const [vicina] = [...griglia.querySelectorAll('a:not(.spenta)')].map(c => [lontano(c), c]).filter(([d]) => d <= 14).sort((a, b) => a[0] - b[0]);
    const c = vicina ? vicina[1] : e.target.closest('i, a:not(.spenta)');
    e.preventDefault(); if (c && c !== scelta) apri(c); else chiudi();
  });
  document.addEventListener('click', e => { if (scelta && !e.target.closest('#a-griglia, #a-nuvola')) chiudi(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(); });
  conNuvola.addEventListener('change', () => { chiudi(); racconta(null); });
  addEventListener('resize', () => { if (scelta) apri(scelta); });
  griglia.addEventListener('mouseover', e => racconta(e.target.closest('a:not(.spenta)') || (e.target.tagName === 'I' ? e.target : null)));
  griglia.addEventListener('focusin', e => racconta(e.target.closest('a')));
  griglia.addEventListener('mouseleave', () => racconta(null));
})();

(() => {
  const filtri = document.querySelector('.filtri'); if (!filtri) return;
  const griglia = document.getElementById('griglia'), lista = document.getElementById('lista');
  const viste = filtri.querySelectorAll('[data-vista]');
  const vista = v => {
    viste.forEach(b => b.setAttribute('aria-pressed', b.dataset.vista === v));
    griglia.hidden = v !== 'griglia'; lista.hidden = v !== 'lista';
    const u = new URL(location.href); if (v === 'lista') u.searchParams.set('vista', 'lista'); else u.searchParams.delete('vista');
    history.replaceState(null, '', u);
    filtri.querySelectorAll('.indice a[href]').forEach(a => { a.search = u.search; });
  };
  viste.forEach(b => b.addEventListener('click', () => vista(b.dataset.vista)));
  if (new URLSearchParams(location.search).get('vista') === 'lista') vista('lista');
  document.getElementById('righe')?.addEventListener('click', e => { const tr = e.target.closest('tr'); if (tr && !e.target.closest('a')) tr.querySelector('a').click(); });
  let aperto = null;
  const bottone = n => filtri.querySelector(`[data-indice="${n}"]`), indice = n => document.getElementById('indice-' + n);
  function chiudi(torna) {
    if (!aperto) return; const n = aperto; aperto = null;
    indice(n).classList.remove('aperto'); bottone(n).setAttribute('aria-expanded', 'false'); if (torna) bottone(n).focus();
  }
  function apri(n) {
    chiudi(); aperto = n; indice(n).classList.add('aperto'); bottone(n).setAttribute('aria-expanded', 'true');
    (indice(n).querySelector('[aria-current]') || indice(n).querySelector('a[href]')).focus();
  }
  ['servizio', 'periodo'].filter(n => bottone(n)).forEach(n => {
    bottone(n).addEventListener('click', () => aperto === n ? chiudi() : apri(n));
    const ind = indice(n);
    ind.addEventListener('pointerover', e => {
      const a = e.target.closest('a'); if (!a || e.pointerType !== 'mouse' || a.hasAttribute('aria-disabled') || a.contains(e.relatedTarget)) return;
      clearTimeout(a._via);
      if (a.classList.contains('gira') || a.hasAttribute('aria-current') || performance.now() - (a._giro || 0) < 700) return;
      a._giro = performance.now(); a.classList.add('gira');
    });
    ind.addEventListener('pointerout', e => { const a = e.target.closest('a'); if (a && !a.contains(e.relatedTarget)) { clearTimeout(a._via); a._via = setTimeout(() => a.classList.remove('gira'), 180); } });
    ind.addEventListener('focusin', e => { const a = e.target.closest('a'); if (a && a.matches(':focus-visible')) a.classList.add('gira'); });
    ind.addEventListener('focusout', e => { const a = e.target.closest('a'); if (a) a.classList.remove('gira'); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') chiudi(true); });
  document.addEventListener('pointerdown', e => { if (aperto && !e.target.closest('.filtri')) chiudi(); });
})();

(() => {
  if (!document.querySelector('.lista tr.riga, .arc-voce') || !matchMedia('(hover: hover)').matches) return;
  let accesa = null, x = -1, y = -1, chiesto = false;
  function accendi(r) {
    if (r === accesa) return;
    accesa?.classList.remove('vede'); accesa = r; r?.classList.add('vede');
  }
  function guarda() {
    chiesto = false;
    const sotto = x < 0 ? null : document.elementFromPoint(x, y);
    accendi(sotto?.closest('.lista tr.riga') || sotto?.closest('.arc-voce summary')?.parentElement || null);
  }
  const chiedi = () => { if (!chiesto) { chiesto = true; requestAnimationFrame(guarda); } };
  addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { x = e.clientX; y = e.clientY; chiedi(); } }, {passive: true});
  addEventListener('scroll', chiedi, {passive: true});
  document.documentElement.addEventListener('pointerleave', () => { x = y = -1; chiedi(); });
  document.addEventListener('focusin', e => { if (e.target.matches('.riga a:focus-visible, .arc-voce summary:focus-visible')) { x = y = -1; chiedi(); } });
})();

(() => {
  document.querySelectorAll('[data-carosello]').forEach(box => {
    const viste = box.querySelectorAll('.pv-slide > img, .pv-slide > video'), mini = box.querySelectorAll('.pv-mini button'), n = viste.length;
    box.querySelector('.pv-mini').hidden = false; box.querySelector('.pv-controlli').hidden = false;
    const conta = box.querySelector('[data-conta]'), ferma = box.querySelector('[data-ferma]');
    let i = 0, fermo = matchMedia('(prefers-reduced-motion: reduce)').matches, sopra = false, fuoco = false, t = 0;
    const tenuto = () => sopra || fuoco || document.hidden;
    const video = () => viste[i].tagName === 'VIDEO' ? viste[i] : null;
    function programma() {
      clearTimeout(t);
      const v = video();
      viste.forEach(x => { if (x.tagName === 'VIDEO' && x !== v) x.pause(); });
      if (v) {
        if (fermo || document.hidden) { v.pause(); if (fermo && v.duration > 0) v.currentTime = Math.max(0, v.duration - .05); box.classList.remove('va'); return; }
        v.play().catch(() => {}); // a browser that refuses still shows the first frame
        if (tenuto()) box.classList.remove('va');
        return;                    // the end of the video moves the carousel on (below)
      }
      if (fermo || tenuto()) { box.classList.remove('va'); return; }
      t = setTimeout(() => vai(i + 1), 5000);
    }
    function vai(j) {
      i = (j + n) % n;
      viste.forEach((x, k) => x.classList.toggle('ora', k === i));
      mini.forEach((b, k) => k === i ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current'));
      conta.textContent = `Slide ${i + 1} di ${n}`;
      const v = video();
      if (v) { if (!fermo) v.currentTime = 0; v.preload = 'auto'; }
      box.style.setProperty('--durata', v && v.duration > 0 ? `${v.duration}s` : '5s');
      box.classList.remove('va'); void box.offsetWidth; if (!fermo && !tenuto()) box.classList.add('va');
      programma();
    }
    viste.forEach((x, k) => {
      if (x.tagName !== 'VIDEO') return;
      x.addEventListener('ended', () => { if (k !== i || fermo) return; if (tenuto()) { x.currentTime = 0; programma(); } else vai(i + 1); });
      x.addEventListener('loadedmetadata', () => { if (k === i) box.style.setProperty('--durata', `${x.duration}s`); });
    });
    const testo = () => { ferma.textContent = fermo ? '▶ Avvia' : '❙❙ Ferma'; };
    testo();
    ferma.addEventListener('click', () => { fermo = !fermo; testo(); vai(i); });
    box.querySelector('[data-prima]').addEventListener('click', () => vai(i - 1));
    box.querySelector('[data-dopo]').addEventListener('click', () => vai(i + 1));
    mini.forEach(b => b.addEventListener('click', () => vai(+b.dataset.j)));
    box.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { sopra = true; programma(); } });
    box.addEventListener('pointerleave', () => { sopra = false; vai(i); });
    box.addEventListener('focusin', e => { fuoco = e.target !== ferma && e.target.matches(':focus-visible'); programma(); });
    box.addEventListener('focusout', e => { if (fuoco && !box.contains(e.relatedTarget)) { fuoco = false; vai(i); } });
    document.addEventListener('visibilitychange', () => vai(i));
    vai(0);
  });
})();

(() => {
  document.querySelectorAll('[data-copia]').forEach(b => b.addEventListener('click', async () => {
    const stato = b.nextElementSibling;
    try { await navigator.clipboard.writeText(b.dataset.copia); stato.textContent = b.dataset.fatto; }
    catch { stato.textContent = 'Non riesco a copiare'; }
    setTimeout(() => { stato.textContent = ''; }, 2000);
  }));
  const m = document.getElementById('d-mappa'), tela = document.getElementById('d-tela');
  if (!m) return;
  const W = 1440, SOPRA = 130, SOTTO = 720, STUDIO = [760, 420]; // the drawing goes from y -130 to 720
  const bottoni = [...m.querySelectorAll('[data-zoom]')], avviso = m.querySelector('.d-due-dita');
  const entro = (v, a, b) => Math.max(a, Math.min(b, v));
  let larga = 0, min = 1, s = 1, x = 0, y = 0;
  const max = 1.2, piccolo = () => innerWidth <= 900;
  function disegna() {
    x = entro(x, m.clientWidth - W * s, 0); y = entro(y, Math.min(SOPRA * s, m.clientHeight - SOTTO * s), SOPRA * s);
    const st = m.style, vista = entro(s, .7, 1); // labels go from 70% to full size, never smaller
    st.setProperty('--s', s); st.setProperty('--x', x + 'px'); st.setProperty('--y', y + 'px'); st.setProperty('--k', vista / s);
    m.classList.toggle('piccola', s < .6);
    bottoni.forEach(b => { b.disabled = b.dataset.zoom < 0 ? s <= min * 1.01 : s >= max * .99; });
  }
  function zoom(z, px, py) { const n = entro(z, min, max), r = n / s; x = px - (px - x) * r; y = py - (py - y) * r; s = n; disegna(); }
  function scala() {
    const w = m.clientWidth; if (w === larga) return; larga = w;
    if (!piccolo()) { m.classList.remove('piccola'); ['--x', '--y', '--k'].forEach(p => m.style.removeProperty(p)); m.style.setProperty('--s', w / W); return; }
    min = s = w / W; x = 0; y = SOPRA * s; disegna();
  }
  scala(); addEventListener('resize', scala);
  bottoni.forEach(b => b.addEventListener('click', () => { // the buttons zoom on the studio, brought to the middle
    s = entro(s * (b.dataset.zoom < 0 ? .5 : 2), min, max); x = m.clientWidth / 2 - STUDIO[0] * s; y = m.clientHeight / 2 - STUDIO[1] * s; disegna();
  }));
  let prima = null, uno = null, via = 0;
  const leggi = t => { const r = m.getBoundingClientRect(), [a, b] = t; return {px: (a.clientX + b.clientX) / 2 - r.left, py: (a.clientY + b.clientY) / 2 - r.top, d: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)}; };
  m.addEventListener('touchstart', e => {
    if (!piccolo()) return;
    if (e.touches.length === 2) { e.preventDefault(); prima = leggi(e.touches); uno = null; avviso.classList.remove('si'); }
    else { prima = null; uno = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }
  }, {passive: false});
  m.addEventListener('touchmove', e => {
    if (prima && e.touches.length === 2) {
      if (e.cancelable) e.preventDefault();
      const o = leggi(e.touches); x += o.px - prima.px; y += o.py - prima.py; zoom(s * o.d / prima.d, o.px, o.py); prima = o;
    } else if (uno && Math.abs(e.touches[0].clientX - uno[0]) > 24 && Math.abs(e.touches[0].clientX - uno[0]) > Math.abs(e.touches[0].clientY - uno[1])) {
      uno = null; avviso.classList.add('si'); clearTimeout(via); via = setTimeout(() => avviso.classList.remove('si'), 1400);
    }
  }, {passive: false});
  ['touchend', 'touchcancel'].forEach(n => m.addEventListener(n, () => { prima = uno = null; }));
  let presa = null;
  m.addEventListener('pointerdown', e => { if (piccolo() && e.pointerType === 'mouse' && !e.target.closest('button')) { presa = [e.clientX - x, e.clientY - y]; m.setPointerCapture(e.pointerId); e.preventDefault(); } });
  m.addEventListener('pointermove', e => { if (presa) { x = e.clientX - presa[0]; y = e.clientY - presa[1]; disegna(); } });
  ['pointerup', 'pointercancel'].forEach(n => m.addEventListener(n, () => { presa = null; }));
})();

(() => {
  if (!('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('aperta', e.isIntersecting)), {rootMargin: '-35% 0px -35% 0px'});
  document.querySelectorAll('.battuta').forEach(b => io.observe(b));
})();

(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('m-visto'); io.unobserve(e.target);
    if (e.target.classList.contains('m-t')) setTimeout(() => e.target.querySelectorAll('.m-p').forEach(p => { p.style.overflow = 'visible'; }), 1600);
  }), {rootMargin: '0px 0px -8% 0px'});
  function dividi(el) {
    let k = 0;
    const giro = n => [...n.childNodes].forEach(c => {
      if (c.nodeType === 3) {
        const f = document.createDocumentFragment(), prima = c.previousSibling;
        c.textContent.split(/([^\S\u00a0]+)/).forEach((w, i) => {
          if (!w) return;
          if (!/[\S\u00a0]/.test(w)) { f.append(' '); return; }
          const p = document.createElement('span'); p.className = 'm-p';
          const s = document.createElement('span'); s.textContent = w; s.style.setProperty('--k', k++);
          p.append(s);
          const ultima = i === 0 && /^[.,;:!?…]+$/.test(w) && prima && prima.nodeType === 1 && [...prima.querySelectorAll('.m-p')].pop();
          if (ultima) { s.className = 'm-punto'; s.style.color = getComputedStyle(c.parentNode).color; ultima.append(s); if (c.textContent.trim() !== w) prima.style.marginRight = s.offsetWidth + 'px'; return; } // when words follow on the line, the stop keeps its room // the colour of the title, not of the highlight
          f.append(p);
        });
        c.replaceWith(f);
      } else if (c.nodeType === 1 && c.tagName !== 'BR') giro(c);
    });
    giro(el);
  }
  document.querySelectorAll('.h1, .d-titolo, .a-titolo, .ab-frase, .sc-testa h1, .sc-cosa h2, .sc-n b').forEach(t => { t.classList.add('m-t'); dividi(t); io.observe(t); });
  document.querySelectorAll('.h-label').forEach(l => { l.classList.add('m-l'); io.observe(l); });
  document.querySelectorAll('.griglia-lavori .card, .griglia-p .card').forEach(c => {
    const fr = [...c.parentNode.children].filter(x => x.classList.contains('card'));
    const col = getComputedStyle(c.parentNode).gridTemplateColumns.split(' ').length || 1;
    c.style.setProperty('--k', fr.indexOf(c) % col); c.classList.add('m-c'); io.observe(c);
  });
  const colonne = g => getComputedStyle(g).display === 'grid' ? getComputedStyle(g).gridTemplateColumns.split(' ').length : 1;
  const entra = (cosa, classe, posto) => document.querySelectorAll(cosa).forEach(e => {
    if (posto) e.style.setProperty('--k', posto([...e.parentNode.children].indexOf(e), e.parentNode));
    e.classList.add(classe); io.observe(e);
  });
  const inRiga = (i, g) => i % colonne(g);
  entra('.sc-quadrate img, .sc-larghe img, .sc-lavoro img', 'm-i', inRiga);
  entra('.sc-dati > div', 'm-r', i => i);
  entra('.sc-n', 'm-r', inRiga);
  entra('.sc-cosa li', 'm-r');
  entra('.sc-quadro', 'm-q');
  entra('.s-valori-lista li, .ab-p, .h-intro, .sc-frase, .sc-foto figcaption, .sc-risultato, .sc-fonte, .sc-cosa-testo, .sc-lavoro figcaption, .sc-galleria > p, .sc-progetto p, .vicini', 'm-f');
})();

(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const COLORI = {giallo: '#E8FF00', blu: '#08A6F0', rosa: '#FA36A1', nero: '#111111'};
  const PALETTE = ['#FFFFFF', '#111111', '#E8FF00', '#08A6F0', '#FA36A1'];
  const caso = o => { const k = Object.keys(o); return k[Math.floor(Math.random() * k.length)]; };
  const colore = caso(COLORI), base = COLORI[colore];
  const rgb = h => h.slice(1).match(/\w\w/g).map(x => parseInt(x, 16));
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
  const memo = {}, sullaFoto = {};
  function sopraA(f){
    if (sullaFoto[f]) return sullaFoto[f];
    if (memo[f]) return memo[f];
    const o = rgb(base).map(c => 255 - c), d = rgb(f).map((c, i) => Math.abs(c - o[i]));
    const ok = PALETTE.filter(p => d2(rgb(p), rgb(f)) > 3600);
    return memo[f] = ok.sort((a, b) => d2(rgb(a), d) - d2(rgb(b), d))[0];
  }
  const esa = v => { const m = v && v.match(/[\d.]+/g); if (!m || (m[3] !== undefined && +m[3] < .5)) return null; return '#' + m.slice(0, 3).map(n => Math.round(+n).toString(16).padStart(2, '0')).join(''); };
  const el = document.createElement('div'); el.className = 'cursore'; el.setAttribute('aria-hidden', 'true');
  const tela = document.createElement('canvas'); el.append(tela); document.body.append(el);
  const ctx = tela.getContext('2d');
  const foglio = document.createElement('canvas'), fctx = foglio.getContext('2d');   // the letters, before colouring them
  const PATH = new Path2D('M10 0A10 10 0 1 1 9.999 0Z');    // in a 20 × 20 square
  const sotto = document.createElement('canvas'), sctx = sotto.getContext('2d', {willReadFrequently: true}); // the piece of page under the circle
  const FITTO = 2;                                              // its pixels for every pixel of the circle: smooth edges
  const px = (v, tot) => /%$/.test(v) ? parseFloat(v) / 100 * tot : parseFloat(v) || 0;
  const visibile = c => c && c !== 'transparent' && !/^rgba\(.*, 0\)$/.test(c);
  function scatola(c, r, cs){
    const w = r.right - r.left, h = r.bottom - r.top, raggio = Math.min(px(cs.borderTopLeftRadius, w), w / 2, h / 2);
    c.beginPath(); if (raggio > 0 && c.roundRect) c.roundRect(r.left, r.top, w, h, raggio); else c.rect(r.left, r.top, w, h);
  }
  const GEOMETRIE = 'path,rect,circle,ellipse,polygon,polyline,line';
  function tracciato(g){
    const n = k => g[k].baseVal.value, p = new Path2D();
    if (g.tagName === 'path') return new Path2D(g.getAttribute('d') || '');
    if (g.tagName === 'rect') p.rect(n('x'), n('y'), n('width'), n('height'));
    else if (g.tagName === 'circle') p.arc(n('cx'), n('cy'), n('r'), 0, 7);
    else if (g.tagName === 'ellipse') p.ellipse(n('cx'), n('cy'), n('rx'), n('ry'), 0, 0, 7);
    else if (g.tagName === 'line') { p.moveTo(n('x1'), n('y1')); p.lineTo(n('x2'), n('y2')); }
    else { [...g.points].forEach((q, i) => i ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y)); if (g.tagName === 'polygon') p.closePath(); }
    return p;
  }
  function disegno(c, svg, tocca, base, alfa){
    for (const g of svg.querySelectorAll(GEOMETRIE)) {
      if (g.closest('defs,clipPath,mask') || !tocca(g.getBoundingClientRect(), 4)) continue;
      const cs = getComputedStyle(g), m = g.getScreenCTM(); if (!m || cs.visibility === 'hidden' || cs.display === 'none') continue;
      let a = alfa; for (let e = g; e !== svg; e = e.parentElement) a *= +getComputedStyle(e).opacity;
      const p = tracciato(g);
      c.save(); c.setTransform(base); c.transform(m.a, m.b, m.c, m.d, m.e, m.f);
      if (visibile(cs.fill) && cs.fill !== 'none') { c.globalAlpha = a * cs.fillOpacity; c.fillStyle = cs.fill; c.fill(p, cs.fillRule); }
      if (visibile(cs.stroke) && cs.stroke !== 'none') {
        const detta = g.pathLength && g.pathLength.baseVal, k = detta ? g.getTotalLength() / detta : 1;
        c.globalAlpha = a * cs.strokeOpacity; c.strokeStyle = cs.stroke; c.lineWidth = parseFloat(cs.strokeWidth) || 0; c.lineCap = cs.strokeLinecap; c.lineJoin = cs.strokeLinejoin;
        c.setLineDash(cs.strokeDasharray === 'none' ? [] : cs.strokeDasharray.split(',').map(v => parseFloat(v) * k)); c.lineDashOffset = (parseFloat(cs.strokeDashoffset) || 0) * k;
        if (c.lineWidth) c.stroke(p);
      }
      c.restore();
    }
  }
  function pila(punti, tocca){
    const lista = [];
    for (const [x0, y0] of punti) {
      let i = 0;
      for (let n of document.elementsFromPoint(x0, y0).reverse()) {
        n = (n.ownerSVGElement && n.closest('svg:not(svg svg)')) || n;
        const j = lista.indexOf(n); if (j >= 0) i = Math.max(i, j + 1); else lista.splice(i++, 0, n);
      }
    }
    for (const n of document.querySelectorAll('.gp-graf svg, .gp-graf img')) {
      if (lista.includes(n) || !tocca(n.getBoundingClientRect(), 40)) continue;
      const j = lista.indexOf(n.closest('.gp')); if (j >= 0) lista.splice(j + 1, 0, n);
    }
    return lista;
  }
  const foto = new Map(), prova = document.createElement('canvas'), pctx = prova.getContext('2d', {willReadFrequently: true}); prova.width = prova.height = 24;
  function piatta(n){
    const src = n.currentSrc || n.src; if (foto.has(src)) return foto.get(src);
    let esito = null;
    if (!/\.svg(\?|$)/.test(src)) try {
      pctx.clearRect(0, 0, 24, 24); pctx.drawImage(n, 0, 0, 24, 24);
      const v = pctx.getImageData(0, 0, 24, 24).data, q = []; let vuoti = 0;
      for (let i = 0; i < v.length; i += 4) if (v[i + 3] < 128) vuoti++; else q.push([v[i], v[i + 1], v[i + 2]]);
      if (vuoti < 30) {
        const h = '#' + [0, 1, 2].map(k => Math.round(q.reduce((s, p) => s + p[k], 0) / q.length).toString(16).padStart(2, '0')).join('');
        const uguali = p => q.filter(o => d2(o, rgb(p)) < 10000).length / q.length;
        sullaFoto[h] = uguali(base) < .3 ? base : PALETTE.map(p => [uguali(p), p]).sort((a, b) => a[0] - b[0])[0][1]; esito = h;
      }
    } catch { esito = '#808080'; } // a page opened from the computer cannot read its images
    foto.set(src, esito); return esito;
  }
  function dipingi(c, n, tocca, base){
    const cs = getComputedStyle(n); if (cs.visibility === 'hidden') return;
    let alfa = 1; c.save();
    for (let e = n; e && e !== document.body; e = e.parentElement) {
      const s = e === n ? cs : getComputedStyle(e); alfa *= +s.opacity;
      if (e !== n && s.overflowX !== 'visible') { scatola(c, e.getBoundingClientRect(), s); c.clip(); }
    }
    if (alfa > .02) {
      c.globalAlpha = alfa;
      const bande = cs.backgroundImage.startsWith('linear-gradient') && [...cs.backgroundImage.matchAll(/(rgba?\([^)]*\)) ([\d.]+)%/g)].filter(m => visibile(m[1]));
      if (visibile(cs.backgroundColor) || (bande && bande.length)) for (const r of n.getClientRects()) {
        if (visibile(cs.backgroundColor)) { c.fillStyle = cs.backgroundColor; scatola(c, r, cs); c.fill(); }
        if (bande && bande.length) { // the highlighters: a band inside the line, which stretches from the left
          const su = bande[0][2] / 100, giu = bande.length > 1 ? bande[1][2] / 100 : 1, largo = cs.backgroundSize === 'auto' ? r.width : px(cs.backgroundSize.split(' ')[0], r.width);
          c.fillStyle = bande[0][1]; c.fillRect(r.left, r.top + r.height * su, largo, r.height * (giu - su));
        }
      }
      if (n.tagName === 'svg') disegno(c, n, tocca, base, alfa);
      const lw = n.naturalWidth || n.videoWidth, lh = n.naturalHeight || n.videoHeight;
      if (lw && lh && (n.tagName !== 'VIDEO' || n.readyState > 1)) {
        const r = n.getBoundingClientRect(), copre = cs.objectFit === 'cover', k = (copre ? Math.max : Math.min)(r.width / lw, r.height / lh);
        const w = cs.objectFit === 'fill' ? r.width : lw * k, h = cs.objectFit === 'fill' ? r.height : lh * k;
        const tinta = piatta(n); scatola(c, r, cs);
        if (tinta) { c.fillStyle = tinta; c.fill(); }
        else { c.clip(); if (cs.filter !== 'none' && 'filter' in c) c.filter = cs.filter;
        c.drawImage(n, r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h); c.filter = 'none'; }
      }
      for (const quale of n.tagName === 'IMG' ? [] : ['::before', '::after']) { // veils and lids
        const p = getComputedStyle(n, quale); if (p.content === 'none' || p.position !== 'absolute' || !visibile(p.backgroundColor)) continue;
        const r = n.getBoundingClientRect(), w = parseFloat(p.width), h = parseFloat(p.height), x0 = r.left + n.clientLeft + parseFloat(p.left), y0 = r.top + n.clientTop + parseFloat(p.top);
        c.save(); if (cs.overflowX !== 'visible') { scatola(c, r, cs); c.clip(); }
        if (p.transform !== 'none') { const [ox, oy] = p.transformOrigin.split(' ').map(parseFloat), m = new DOMMatrix(p.transform); c.translate(x0 + ox, y0 + oy); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); c.translate(-x0 - ox, -y0 - oy); }
        c.globalAlpha = alfa * p.opacity; c.fillStyle = p.backgroundColor; scatola(c, {left: x0, top: y0, right: x0 + w, bottom: y0 + h}, p); c.fill(); c.restore();
      }
    }
    c.restore();
  }
  let ultimo = base;
  function traduci(dati){
    const v = dati.data, tot = v.length / 4, conta = new Map();
    for (let i = 0; i < v.length; i += 4) { const k = v[i] >> 3 << 10 | v[i + 1] >> 3 << 5 | v[i + 2] >> 3; const c = conta.get(k); if (c) c[3]++; else conta.set(k, [v[i], v[i + 1], v[i + 2], 1]); }
    const piatti = [];
    for (const c of [...conta.values()].sort((a, b) => b[3] - a[3])) {
      const p = piatti.find(q => d2(q.c, c.slice(0, 3)) < 900); if (p) p.n += c[3]; else if (piatti.length < 12) piatti.push({c: c.slice(0, 3), n: c[3]});
    }
    const veri = piatti.filter(p => p.n > tot * .03), coperti = veri.reduce((s, p) => s + p.n, 0);
    if (veri.length <= 4 && coperti > tot * .75) {
      const resa = veri.map(p => rgb(sopraA('#' + p.c.map(n => n.toString(16).padStart(2, '0')).join(''))));
      const scelto = new Map();
      for (let i = 0; i < v.length; i += 4) {
        const k = v[i] >> 3 << 10 | v[i + 1] >> 3 << 5 | v[i + 2] >> 3; let r = scelto.get(k);
        if (!r) { let m = 0; const c = [v[i], v[i + 1], v[i + 2]]; veri.forEach((p, j) => { if (d2(p.c, c) < d2(veri[m].c, c)) m = j; }); scelto.set(k, r = resa[m]); }
        v[i] = r[0]; v[i + 1] = r[1]; v[i + 2] = r[2]; v[i + 3] = 255;
      }
      ultimo = base; return null;
    }
    const uguali = p => { const c = rgb(p); let s = 0; for (const q of conta.values()) if (d2(q, c) < 10000) s += q[3]; return s / tot; };
    if (uguali(ultimo) > .15) ultimo = uguali(base) < .1 ? base : PALETTE.map(p => [uguali(p), p]).sort((a, b) => a[0] - b[0])[0][1];
    return ultimo; // the same as before while it can be seen, so it does not flicker over a photo
  }
  function angolo(n){
    let a = 0;
    for (let e = n; e && e.nodeType === 1; e = e.parentElement) {
      const m = getComputedStyle(e).transform; if (m && m !== 'none') { const v = m.match(/-?[\d.e]+/g).map(Number); a += Math.atan2(v[1], v[0]); }
    }
    if (/^vertical|^sideways/.test(getComputedStyle(n).writingMode)) a += Math.PI / 2;
    return a;
  }
  function lettere(b, punti){
    const viste = new Set(), out = [];
    for (const [px, py] of punti) {
      const r = document.caretRangeFromPoint && document.caretRangeFromPoint(px, py);
      if (!r || r.startContainer.nodeType !== 3) continue;
      const nodo = r.startContainer, testo = nodo.data, padre = nodo.parentElement;
      if (!padre || padre.closest('.cursore')) continue;
      for (let i = Math.max(0, r.startOffset - 4); i < Math.min(testo.length, r.startOffset + 4); i++) {
        if (!nodo.__k) nodo.__k = Math.random();
        const k = nodo.__k + ':' + i; if (viste.has(k)) continue; viste.add(k);
        if (/\s/.test(testo[i])) continue;
        const rr = document.createRange(); rr.setStart(nodo, i); rr.setEnd(nodo, i + 1);
        const q = rr.getBoundingClientRect();
        if (!q.width || q.right < b.left || q.left > b.right || q.bottom < b.top || q.top > b.bottom) continue;
        out.push({ch: testo[i], q, padre});
      }
    }
    return out;
  }
  const SCRIVE = 'input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]), textarea, [contenteditable=true]';
  const CLIC = 'a[href], button, summary, label, select, [role=button], .a-griglia > *';
  let x = -100, y = -100, quadro = 0, bersaglio = null;
  function disegna(){
    quadro = 0;
    el.style.transform = `translate(${x}px, ${y}px)`;
    const t = bersaglio; if (!t || !t.closest) return;
    if (t.closest(SCRIVE)) { el.classList.remove('si'); return; }
    el.classList.add('si');
    el.classList.toggle('sopra', !!t.closest(CLIC) && !t.closest('[aria-disabled=true]'));
    const b = tela.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    const lato = Math.ceil(b.width * dpr);
    if (tela.width !== lato) { tela.width = tela.height = foglio.width = foglio.height = lato; }
    const s = lato / b.width;                                    // canvas pixels per page pixel
    const pagina = c => { c.setTransform(s, 0, 0, s, -b.left * s, -b.top * s); };   // draws in page coordinates
    const nellaForma = c => { c.setTransform(lato / 20, 0, 0, lato / 20, 0, 0); };
    const punti = [];
    for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) punti.push([b.left + b.width * (i + .5) / 5, b.top + b.height * (j + .5) / 5]);
    const tocca = (r, aria) => r.right + aria > b.left && r.left - aria < b.right && r.bottom + aria > b.top && r.top - aria < b.bottom;
    const fitto = lato * FITTO, f = s * FITTO; if (sotto.width !== fitto) sotto.width = sotto.height = fitto;
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.fillStyle = '#fff'; sctx.fillRect(0, 0, fitto, fitto);
    sctx.setTransform(f, 0, 0, f, -b.left * f, -b.top * f); const matrice = sctx.getTransform();
    for (const n of pila(punti, tocca)) dipingi(sctx, n, tocca, matrice);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, lato, lato);
    let unico = base;
    try { const dati = sctx.getImageData(0, 0, fitto, fitto); unico = traduci(dati); if (!unico) { sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.putImageData(dati, 0, 0); } }
    catch { sotto.width = 0; } // a page opened from the computer cannot read its images: the colour of this visit
    nellaForma(ctx); ctx.fillStyle = unico || base; ctx.fill(PATH);
    if (!unico) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-atop'; ctx.drawImage(sotto, 0, 0, lato, lato); ctx.globalCompositeOperation = 'source-over'; }
    const gruppi = new Map();
    for (const l of lettere(b, punti)) {
      const cs = getComputedStyle(l.padre), col = esa(cs.color); if (!col || cs.visibility === 'hidden') continue;
      if (!gruppi.has(col)) gruppi.set(col, []); gruppi.get(col).push([l, cs]);
    }
    for (const [col, ls] of gruppi) {
      fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.globalCompositeOperation = 'source-over'; fctx.clearRect(0, 0, lato, lato);
      fctx.fillStyle = '#000';
      for (const [l, cs] of ls) {
        let ch = l.ch; const tt = cs.textTransform;
        if (tt === 'uppercase') ch = ch.toUpperCase(); else if (tt === 'lowercase') ch = ch.toLowerCase();
        fctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        fctx.textBaseline = 'alphabetic'; fctx.textAlign = 'center';
        const m = fctx.measureText(ch), asc = m.fontBoundingBoxAscent, disc = m.fontBoundingBoxDescent;
        pagina(fctx); fctx.translate((l.q.left + l.q.right) / 2, (l.q.top + l.q.bottom) / 2); fctx.rotate(angolo(l.padre));
        fctx.fillText(ch, 0, (asc - disc) / 2);
      }
      fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.globalCompositeOperation = 'source-in';
      nellaForma(fctx); fctx.fillStyle = sopraA(col); fctx.fill(PATH);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(foglio, 0, 0);
    }
  }
  const chiedi = () => { if (!quadro) quadro = requestAnimationFrame(disegna); };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    document.documentElement.classList.add('cursore-idlab');
    x = e.clientX; y = e.clientY; bersaglio = e.target; chiedi();
  }, {passive: true});
  addEventListener('scroll', () => { bersaglio = document.elementFromPoint(x, y); chiedi(); }, {passive: true});
  setInterval(() => { if (!document.hidden && el.classList.contains('si')) { bersaglio = document.elementFromPoint(x, y); chiedi(); } }, 120);
  let anima = false, giro = 0; const segui = () => { chiedi(); giro = anima ? requestAnimationFrame(segui) : 0; };
  tela.addEventListener('transitionrun', () => { anima = true; if (!giro) segui(); }); // never two loops
  for (const fine of ['transitionend', 'transitioncancel']) tela.addEventListener(fine, () => { anima = false; chiedi(); });
  addEventListener('pointerdown', () => el.classList.add('giu'));
  addEventListener('pointerup', () => el.classList.remove('giu'));
  document.documentElement.addEventListener('mouseleave', () => el.classList.remove('si'));
  addEventListener('blur', () => el.classList.remove('si'));
  document.documentElement.dataset.cursore = colore;
})();
