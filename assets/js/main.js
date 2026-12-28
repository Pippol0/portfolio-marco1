/* Marco Caporaletti — portfolio. No trackers, no third-party scripts. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  let T = {};
  try { T = JSON.parse(($('#i18n') || {}).textContent || '{}'); } catch (e) { T = {}; }
  const show = (el, on) => { el.hidden = !on; el.style.display = on ? '' : 'none'; };
  const store = {
    get(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* private mode: ignore */ } },
  };

  /* ---------- animations on / off ---------- */
  const root = $('.s2') || $('.pp');
  const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  const saved = store.get('motion');
  let motion = saved == null ? !(reduce && reduce.matches) : saved === 'on';
  function applyMotion() {
    if (root) root.classList.toggle('still', !motion);
    document.documentElement.classList.toggle('still', !motion);
    document.documentElement.classList.toggle('motion', motion);
    $$('[data-if="motionOn"]').forEach((e) => show(e, motion));
    $$('[data-if="motionOff"]').forEach((e) => show(e, !motion));
    const b = $('[data-act="toggleMotion"]');
    if (!b) return;
    b.setAttribute('aria-pressed', String(!motion));
    if (T.motionAria) b.setAttribute('aria-label', T.motionAria[motion ? 0 : 1]);
    const t = $('[data-t="motionTxt"]', b);
    if (t && T.motionTxt) t.textContent = T.motionTxt[motion ? 0 : 1];
  }
  applyMotion();
  if (reduce && saved == null && reduce.addEventListener) {
    reduce.addEventListener('change', (e) => { if (store.get('motion') == null) { motion = !e.matches; applyMotion(); } });
  }

  /* ---------- mobile menu ---------- */
  let menuOpen = false;
  function applyMenu() {
    $$('[data-if="menuOpen"]').forEach((e) => show(e, menuOpen));
    const b = $('[data-act="toggleMenu"]');
    if (!b) return;
    b.setAttribute('aria-expanded', String(menuOpen));
    const t = $('[data-t="menuLabel"]', b);
    if (t && T.menuLabel) t.textContent = T.menuLabel[menuOpen ? 1 : 0];
  }

  /* ---------- order of the work ---------- */
  let oldFirst = false;
  function applyOrder(animate) {
    const pile = $('[data-pile]');
    if (!pile) return;
    const cards = $$('.wk', pile).reverse();
    const n = cards.length;
    cards.forEach((c, i) => {
      const d = n - 1 - 2 * i;
      c.classList.remove('po', 'pe');
      c.classList.add(i % 2 ? 'pe' : 'po');
      c.style.setProperty('--d', String(d));
      c.style.setProperty('--k', i % 2 ? '1' : '-1');
      c.style.zIndex = String(10 - Math.abs(d));
      c.style.animationName = 'none';
      pile.appendChild(c);
    });
    if (animate && motion) {
      void pile.offsetWidth; // restart the swap animation
      cards.forEach((c) => { c.style.animationName = oldFirst ? 'swA' : 'swB'; });
    }
    const b = $('[data-act="toggleOrder"]');
    if (!b) return;
    if (T.orderLabel) b.setAttribute('aria-label', T.orderLabel[oldFirst ? 1 : 0]);
    const t = $('[data-t="orderHint"]', b);
    if (t && T.orderHint) t.textContent = T.orderHint[oldFirst ? 1 : 0];
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-act]');
    if (a) {
      const act = a.getAttribute('data-act');
      if (act === 'toggleMotion') { motion = !motion; store.set('motion', motion ? 'on' : 'off'); applyMotion(); }
      else if (act === 'toggleMenu') { menuOpen = !menuOpen; applyMenu(); }
      else if (act === 'toggleOrder') { oldFirst = !oldFirst; applyOrder(true); }
      return;
    }
    if (menuOpen && e.target.closest('[data-if="menuOpen"] a')) { menuOpen = false; applyMenu(); }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOpen) { menuOpen = false; applyMenu(); const b = $('[data-act="toggleMenu"]'); if (b) b.focus(); }
  });

  /* ---------- project request form ---------- */
  const form = $('[data-form]');
  if (form) {
    const msg = $('.formMsg', form);
    const btn = $('button[type="submit"]', form);
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const tipo = $('input[name="tipo"]', form);
      if (tipo) tipo.value = $$('input[name="tipi"]:checked', form).map((x) => x.value).join(', ');
      const data = new FormData(form);
      data.delete('tipi');
      if (data.get('_gotcha')) return; // spam bot
      const action = form.getAttribute('action') || '';
      if (action.indexOf('FORMSPREE_ID') !== -1) {
        // form service not set up yet: open the visitor's mail app instead
        const body = `Nome: ${data.get('nome')}\nEmail: ${data.get('email')}\nTipo: ${data.get('tipo')}\n\n${data.get('messaggio')}`;
        window.location.href = 'mailto:marco@marcocaporaletti.it?subject=' + encodeURIComponent('Richiesta progetto') + '&body=' + encodeURIComponent(body);
        return;
      }
      if (btn) btn.disabled = true;
      if (msg) msg.textContent = T.sending || '';
      try {
        const res = await fetch(action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error(String(res.status));
        form.reset();
        if (msg) msg.textContent = T.sent || 'OK';
        const old = $('.stampa', form); if (old) old.remove();
        const st = document.createElement('span');
        st.className = 'stampa'; st.setAttribute('aria-hidden', 'true');
        st.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFE500" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>';
        st.appendChild(document.createTextNode(document.documentElement.lang === 'en' ? 'Let’s print!' : 'Si stampa!'));
        form.appendChild(st);
      } catch (err) {
        if (msg) msg.textContent = T.fail || 'Error';
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }
})();

// Voce di menu attiva: la pillola gialla segue il clic e lo scorrimento
(function () {
  var ids = ['lavori', 'about', 'richiesta'];
  var secs = ids.map(function (id) { return document.getElementById(id); });
  var links = document.querySelectorAll('.nl, .mn');
  var nav = document.querySelector('.links');
  var pill = nav && nav.querySelector('.pill');
  var html = document.documentElement;
  function scrolled() { html.classList.toggle('scrolled', window.scrollY > 40); }
  window.addEventListener('scroll', scrolled, { passive: true }); scrolled();
  var mot = document.querySelector('.mot'), ht = 0;
  function wake() {
    if (!mot) return;
    mot.removeAttribute('data-hid'); clearTimeout(ht);
    ht = setTimeout(function () { mot.setAttribute('data-hid', ''); }, 1200);
  }
  window.addEventListener('scroll', wake, { passive: true }); wake();
  if (!links.length || !secs[0]) return;
  var cur = null, lock = 0;
  function movePill() {
    if (!pill) return;
    var a = cur ? nav.querySelector('a[href="#' + cur + '"]') : null;
    if (!a || !a.offsetWidth) { pill.style.opacity = '0'; return; }
    pill.style.width = a.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    pill.style.opacity = '1';
  }
  function set(id) {
    if (id === cur) return; cur = id;
    links.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    movePill();
  }
  function spy() {
    if (Date.now() < lock) return;
    var lim = window.innerHeight * 0.35, id = '';
    secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= lim) id = ids[i]; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) id = 'richiesta';
    set(id);
  }
  links.forEach(function (a) { a.addEventListener('click', function () { lock = Date.now() + 900; set(a.getAttribute('href').slice(1)); }); });
  window.addEventListener('scroll', spy, { passive: true });
  window.addEventListener('resize', function () { movePill(); spy(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(movePill);
  spy();
})();
