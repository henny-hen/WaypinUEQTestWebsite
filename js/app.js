/* Waypin UEQ — questionnaire app (no dependencies). */
(() => {
  'use strict';

  const CFG = Object.assign({ endpoint: '', token: '', defaultVersion: 'full', defaultLanguage: 'en', study: 'Waypin', askComment: true, showResults: true }, window.WAYPIN_UEQ_CONFIG || {});
  const UEQ = window.UEQ;
  const SESSION_KEY = 'waypin-ueq-session-v1';
  const STORE_KEY = 'waypin-ueq-responses-v1';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const params = new URLSearchParams(location.search);

  /* ---------- Copy (brand voice: brief, specific, calm; sentence case) ---------- */
  const T = {
    en: {
      homeTitle: 'Help us test Waypin',
      homeLead: 'Waypin turns places you find on social media into trip plans. You’ll try a working prototype on your phone, then tell us how it felt.',
      step1: 'Open the prototype', step1Text: 'Pick the version that matches your phone.',
      desktopHint: 'You’re on a computer. For the real feel, open this page on your phone.',
      protoIos: 'iPhone', protoIosDesc: 'iOS design', protoAndroid: 'Android', protoAndroidDesc: 'Material Design, Pixel 9 size',
      yourPhone: ', matches this phone', newTab: '(opens in a new tab)',
      tipText: 'It runs full screen in the free Figma app, which needs a Figma account.',
      storeIos: 'Get it on the App Store', or: ' or ', storeAndroid: 'Google Play',
      tipBrowser: 'No account? Your phone’s browser works too.',
      step2: 'Do three short tasks', step2Text: 'The prototype explains each task and tells you when it’s done. Use it as you would a real app, and say what you’re thinking as you go. We’re testing the app, not you.',
      step3: 'Tell us how it felt', step3Text: 'The prototype’s last screen brings you back here for a questionnaire. It takes about 3 minutes.',
      goQuestionnaire: 'Open the questionnaire now', backHome: 'Back to the start',
      titleHome: 'Waypin · Usability test', titleUeq: 'Waypin · How did it feel?',
      skip: 'Skip to content', eyebrow: 'Waypin usability test', welcomeTitle: 'How did Waypin feel?',
      welcomeLead: 'You’ll see <strong>{n}</strong> pairs of opposite words. For each pair, pick the circle closest to how the prototype felt to you.',
      fact1Full: 'About 3 minutes', fact1Short: 'About 1 minute', fact2: 'Go with your first impression', fact3: 'No right or wrong answers',
      platformLabel: 'Which version did you try?', ios: 'iPhone (iOS)', android: 'Android (Pixel)', platformError: 'Choose the version you tried.',
      participantLabel: 'Participant code <span class="optional">(optional)</span>', participantHint: 'Your moderator will tell you if you have one.',
      consent: 'I agree that my answers are stored anonymously and used only for this study.', consentError: 'Tick the box to continue.',
      start: 'Start', question: 'Question', of: 'of', prompt: 'Waypin felt…',
      instructions: 'Choose one of seven circles. Circle 1 is closest to the word on the left, circle 7 to the word on the right, circle 4 is in the middle. You can also press the keys 1 to 7.',
      back: 'Back', next: 'Next', finish: 'Finish', almost: 'Almost done',
      commentTitle: 'Anything else you’d like to tell us?', commentLabel: 'Your comment <span class="optional">(optional)</span>',
      commentPlaceholder: 'What did you like, and what got in your way?', send: 'Send answers',
      saving: 'Saving your answers…', saved: 'Answers saved', savedLocal: 'Saved on this device. They’ll be sent when you’re back online.',
      savedOffline: 'Saved on this device', doneTitle: 'Thank you', doneLead: 'Your answers help us make Waypin easier and more enjoyable to use.',
      resultsTitle: 'How Waypin felt to you', resultsHint: 'From −3 to +3. Above 0 means positive.', retry: 'Try sending again',
      restart: 'Start again for the next person', announceQ: 'Question {i} of {n}. {l} or {r}.',
      opt: ['1 of 7, very {l}', '2 of 7, {l}', '3 of 7, slightly {l}', '4 of 7, neither {l} nor {r}', '5 of 7, slightly {r}', '6 of 7, {r}', '7 of 7, very {r}'],
      chosen: 'Chosen: {v}',
      helpShow: 'What do these words mean?', helpHide: 'Hide meanings',
    },
    es: {
      homeTitle: 'Ayúdanos a probar Waypin',
      homeLead: 'Waypin convierte los sitios que encuentras en redes sociales en planes de viaje. Probarás un prototipo en tu móvil y después nos contarás qué te ha parecido.',
      step1: 'Abre el prototipo', step1Text: 'Elige la versión de tu móvil.',
      desktopHint: 'Estás en un ordenador. Para que se sienta real, abre esta página en tu móvil.',
      protoIos: 'iPhone', protoIosDesc: 'Diseño de iOS', protoAndroid: 'Android', protoAndroidDesc: 'Material Design, tamaño Pixel 9',
      yourPhone: ', como tu móvil', newTab: '(se abre en una pestaña nueva)',
      tipText: 'Se ve a pantalla completa en la app gratuita de Figma, que necesita una cuenta de Figma.',
      storeIos: 'Descárgala en la App Store', or: ' o en ', storeAndroid: 'Google Play',
      tipBrowser: '¿Sin cuenta? El navegador del móvil también sirve.',
      step2: 'Haz tres tareas cortas', step2Text: 'El prototipo te explica cada tarea y te avisa cuando la terminas. Úsalo como una app real y di en voz alta lo que piensas. Probamos la app, no a ti.',
      step3: 'Cuéntanos qué te ha parecido', step3Text: 'La última pantalla del prototipo te trae de vuelta aquí para responder un cuestionario. Son unos 3 minutos.',
      goQuestionnaire: 'Abrir el cuestionario ahora', backHome: 'Volver al inicio',
      titleHome: 'Waypin · Prueba de usabilidad', titleUeq: 'Waypin · ¿Qué te ha parecido?',
      skip: 'Saltar al contenido', eyebrow: 'Prueba de usabilidad de Waypin', welcomeTitle: '¿Qué te ha parecido Waypin?',
      welcomeLead: 'Verás <strong>{n}</strong> pares de palabras opuestas. En cada par, elige el círculo más cercano a lo que te ha transmitido el prototipo.',
      fact1Full: 'Unos 3 minutos', fact1Short: 'Un minuto', fact2: 'Responde con tu primera impresión', fact3: 'No hay respuestas correctas ni incorrectas',
      platformLabel: '¿Qué versión has probado?', ios: 'iPhone (iOS)', android: 'Android (Pixel)', platformError: 'Elige la versión que has probado.',
      participantLabel: 'Código de participante <span class="optional">(opcional)</span>', participantHint: 'Te lo dará la persona que modera la prueba, si hace falta.',
      consent: 'Acepto que mis respuestas se guarden de forma anónima y se usen solo para este estudio.', consentError: 'Marca la casilla para continuar.',
      start: 'Empezar', question: 'Pregunta', of: 'de', prompt: 'Waypin me ha parecido…',
      instructions: 'Elige uno de los siete círculos. El círculo 1 es el más cercano a la palabra de la izquierda, el 7 a la de la derecha y el 4 está en el centro. También puedes pulsar las teclas del 1 al 7.',
      back: 'Atrás', next: 'Siguiente', finish: 'Terminar', almost: 'Casi listo',
      commentTitle: '¿Quieres contarnos algo más?', commentLabel: 'Tu comentario <span class="optional">(opcional)</span>',
      commentPlaceholder: '¿Qué te ha gustado y qué te ha frenado?', send: 'Enviar respuestas',
      saving: 'Guardando tus respuestas…', saved: 'Respuestas guardadas', savedLocal: 'Guardadas en este dispositivo. Se enviarán cuando vuelva la conexión.',
      savedOffline: 'Guardadas en este dispositivo', doneTitle: 'Gracias', doneLead: 'Tus respuestas nos ayudan a que Waypin sea más fácil y agradable de usar.',
      resultsTitle: 'Cómo has percibido Waypin', resultsHint: 'De −3 a +3. Por encima de 0 es positivo.', retry: 'Volver a enviar',
      restart: 'Empezar de nuevo para la siguiente persona', announceQ: 'Pregunta {i} de {n}. {l} o {r}.',
      opt: ['1 de 7, muy {l}', '2 de 7, {l}', '3 de 7, algo {l}', '4 de 7, ni {l} ni {r}', '5 de 7, algo {r}', '6 de 7, {r}', '7 de 7, muy {r}'],
      chosen: 'Elegido: {v}',
      helpShow: '¿Qué significan estas palabras?', helpHide: 'Ocultar significados',
    },
  };
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => (o[k] != null ? o[k] : ''));

  /* ---------- State ---------- */
  const pick = (v, list, d) => (list.includes(v) ? v : d);
  const ueqParams = ['platform', 'v', 'version', 'p', 'start'].some((k) => params.has(k));
  const startScreen = () => (ueqParams ? 'welcome' : 'home');
  const fresh = () => ({
    id: uuid(),
    version: pick(params.get('v') || params.get('version'), ['full', 'short'], CFG.defaultVersion),
    lang: pick(params.get('lang'), ['en', 'es'], CFG.defaultLanguage),
    platform: pick(params.get('platform'), ['ios', 'android'], ''),
    participant: (params.get('p') || '').slice(0, 24),
    answers: {}, times: {}, changes: 0, index: 0, startedAt: null, shownAt: null, comment: '', screen: startScreen(),
  });
  let S = loadSession() || fresh();
  const items = () => (S.version === 'short' ? UEQ.short : UEQ.full);
  const t = (k) => (T[S.lang] || T.en)[k];

  /* ---------- Elements ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = {
    screens: $$('[data-screen]'), ribbons: $('.ribbons'), announcer: $('#announcer'),
    setup: $('#setup-form'), participant: $('#participant'), consent: $('#consent'), platformField: $('#platform-field'),
    card: $('#q-card'), scale: $('#q-scale'), left: $('#q-left'), right: $('#q-right'), legendTerms: $('#q-legend-terms'),
    qIndex: $('#q-index'), qTotal: $('#q-total'), qCount: $('#q-count'), progress: $('#progress'), progressRect: $('#progress-rect'),
    back: $('#q-back'), next: $('#q-next'), commentForm: $('#comment-form'), comment: $('#comment'), commentBack: $('#comment-back'),
    helpToggle: $('#q-help-toggle'), helpLabel: $('#q-help-label'), help: $('#q-help'),
    helpLT: $('#q-help-lt'), helpLD: $('#q-help-ld'), helpRT: $('#q-help-rt'), helpRD: $('#q-help-rd'),
    status: $('#save-status'), statusText: $('#save-status-text'), results: $('#results'), bars: $('#bars'), retry: $('#retry'), restart: $('#restart'),
  };

  /* ---------- Helpers ---------- */
  function uuid() {
    if (crypto && crypto.randomUUID) return crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => { const r = (Math.random() * 16) | 0; return (c === 'x' ? r : (r & 3) | 8).toString(16); });
  }
  function saveSession() { try { sessionStorage.setItem(SESSION_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  function loadSession() { try { const s = JSON.parse(sessionStorage.getItem(SESSION_KEY)); return s && s.id ? s : null; } catch (e) { return null; } }
  function readStore() { try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; } catch (e) { return []; } }
  function writeStore(list) { try { localStorage.setItem(STORE_KEY, JSON.stringify(list)); } catch (e) { /* storage full or blocked */ } }
  function announce(msg) { el.announcer.textContent = ''; requestAnimationFrame(() => { el.announcer.textContent = msg; }); }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- i18n ---------- */
  function applyLanguage() {
    document.documentElement.lang = S.lang;
    const n = items().length;
    $$('[data-i18n]').forEach((node) => { const v = t(node.dataset.i18n); if (v != null) node.innerHTML = v; });
    $$('[data-i18n-placeholder]').forEach((node) => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    $('[data-i18n-html="welcomeLead"]').innerHTML = fmt(t('welcomeLead'), { n });
    $('[data-i18n="fact1"]').textContent = S.version === 'short' ? t('fact1Short') : t('fact1Full');
    $$('.lang__btn').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === S.lang)));
    setTitle();
    if (S.screen === 'question') renderQuestion(false);
  }

  function setTitle() { document.title = S.screen === 'home' ? t('titleHome') : t('titleUeq'); }

  /* ---------- Start page ---------- */
  const device = /iPhone|iPad|iPod/i.test(navigator.userAgent) ? 'ios' : /Android/i.test(navigator.userAgent) ? 'android' : '';
  function initHome() {
    const protos = CFG.prototypes || {}; const stores = CFG.figmaApp || {};
    for (const k of ['ios', 'android']) {
      const row = $(`#proto-${k}`); const store = $(`#store-${k}`);
      if (protos[k]) row.href = protos[k]; else row.hidden = true;
      if (stores[k]) store.href = stores[k]; else store.hidden = true;
      if (device === k) { row.classList.add('is-mine'); row.querySelector('.choice__mine').hidden = false; }
    }
    if (device) {
      // Show only this phone's store, and list its version first.
      $(`#store-${device === 'ios' ? 'android' : 'ios'}`).hidden = true;
      $('.stores__or').hidden = true;
      const mine = $(`#proto-${device}`); mine.parentNode.prepend(mine);
    } else $('#device-hint').hidden = false;
    $('#go-questionnaire').addEventListener('click', () => show('welcome'));
    $('#back-home').addEventListener('click', () => show('home'));
  }

  /* ---------- Screens ---------- */
  function show(name, { focus = true } = {}) {
    S.screen = name; saveSession();
    el.screens.forEach((s) => { const on = s.dataset.screen === name; s.hidden = !on; s.classList.toggle('is-in', on); });
    const brand = name === 'welcome' || name === 'done';
    setTitle();
    document.body.classList.toggle('is-brand', brand);
    document.querySelector('meta[name="theme-color"]').content = brand ? '#3D47A1' : '#F7F7F7';
    if (name === 'home') { const st = $('.stops'); st.classList.remove('is-drawn'); void st.offsetWidth; st.classList.add('is-drawn'); }
    if (brand) { el.ribbons.classList.remove('is-redraw'); void el.ribbons.offsetWidth; el.ribbons.classList.add('is-redraw'); }
    window.scrollTo(0, 0);
    if (focus) {
      const target = { home: '#home-title', welcome: '#welcome-title', question: '#q-count', comment: '#comment-title', done: '#done-title', admin: '#admin-title' }[name];
      const node = target && $(target); if (node) requestAnimationFrame(() => node.focus({ preventScroll: true }));
    }
  }

  /* ---------- Welcome ---------- */
  function initWelcome() {
    if (S.participant) el.participant.value = S.participant;
    if (params.get('platform')) el.platformField.hidden = true;
    if (S.platform) { const r = $(`input[name="platform"][value="${S.platform}"]`); if (r) r.checked = true; }
    $$('.lang__btn').forEach((b) => b.addEventListener('click', () => { S.lang = b.dataset.lang; saveSession(); applyLanguage(); }));
    el.setup.addEventListener('submit', (e) => {
      e.preventDefault();
      const platform = ($('input[name="platform"]:checked') || {}).value || S.platform;
      const pErr = $('#platform-error'), cErr = $('#consent-error');
      pErr.hidden = !!platform; cErr.hidden = el.consent.checked;
      el.platformField.toggleAttribute('aria-invalid', !platform);
      el.consent.setAttribute('aria-invalid', String(!el.consent.checked));
      if (!platform) { ($('input[name="platform"]')).focus(); return; }
      if (!el.consent.checked) { el.consent.focus(); return; }
      S.platform = platform; S.participant = el.participant.value.trim().slice(0, 24);
      S.startedAt = S.startedAt || new Date().toISOString(); S.index = 0;
      show('question', { focus: false }); renderQuestion(false); focusScale();
    });
  }

  /* ---------- Questions ---------- */
  const PIN = '<svg viewBox="0 0 40 52" aria-hidden="true" focusable="false"><path d="M12.5 33 L27.5 33 L20 49 Z" fill="#1E2463"/><circle cx="20" cy="19" r="16.5" fill="#1E2463" stroke="#fff" stroke-width="3"/><circle cx="20" cy="19" r="6" fill="#FEB2CE"/></svg>';
  let pointerPick = false;
  let advancing = null;

  function renderQuestion(animate, dir = 'next') {
    const list = items(); const n = list.length; const item = list[S.index];
    const [l, r] = item[S.lang] || item.en;
    const paint = () => {
      el.qIndex.textContent = S.index + 1; el.qTotal.textContent = n;
      el.left.textContent = l; el.right.textContent = r;
      el.legendTerms.textContent = `${l} – ${r}`;
      renderHelp(item, l, r);
      el.scale.innerHTML = '';
      for (let v = 1; v <= 7; v++) {
        const id = `q${item.n}-v${v}`;
        const lab = document.createElement('label'); lab.className = 'opt'; lab.htmlFor = id;
        lab.innerHTML = `<input type="radio" name="q${item.n}" id="${id}" value="${v}"><span class="opt__dot" style="--s:26"></span><span class="opt__pin">${PIN}</span>`;
        const input = lab.firstChild; input.setAttribute('aria-label', fmt(t('opt')[v - 1], { l, r }));
        if (S.answers[item.n] === v) input.checked = true;
        el.scale.appendChild(lab);
      }
      el.next.disabled = S.answers[item.n] == null;
      el.next.querySelector('span').textContent = S.index === n - 1 ? t('finish') : t('next');
      const answered = Object.keys(S.answers).length;
      el.progress.setAttribute('aria-valuemax', n); el.progress.setAttribute('aria-valuenow', answered);
      el.progress.setAttribute('aria-valuetext', `${answered} / ${n}`);
      el.progressRect.style.setProperty('--p', Math.min(1, answered / n));
      S.shownAt = Date.now(); saveSession();
    };
    if (!animate || reduceMotion.matches) { paint(); return Promise.resolve(); }
    return new Promise((resolve) => {
      el.card.classList.remove('is-entering', 'is-back');
      el.card.classList.add('is-leaving'); el.card.classList.toggle('is-back', dir === 'back');
      setTimeout(() => {
        paint(); el.card.classList.remove('is-leaving'); void el.card.offsetWidth;
        el.card.classList.add('is-entering');
        setTimeout(() => { el.card.classList.remove('is-entering', 'is-back'); resolve(); }, 360);
      }, 190);
    });
  }

  let helpOpen = false;
  function meaning(item, side) {
    const key = item.en[side]; const g = (window.UEQ_GLOSSARY || {})[key];
    return g ? (g[S.lang] || g.en) : '';
  }
  function renderHelp(item, l, r) {
    el.helpLT.textContent = l; el.helpLD.textContent = meaning(item, 0);
    el.helpRT.textContent = r; el.helpRD.textContent = meaning(item, 1);
    setHelp(helpOpen);
  }
  function setHelp(open) {
    helpOpen = open;
    el.help.hidden = !open;
    el.helpToggle.setAttribute('aria-expanded', String(open));
    el.helpLabel.textContent = open ? t('helpHide') : t('helpShow');
  }

  function focusScale() {
    const list = items(); const item = list[S.index]; const [l, r] = item[S.lang] || item.en;
    announce(fmt(t('announceQ'), { i: S.index + 1, n: list.length, l, r }));
    const target = el.scale.querySelector('input:checked') || el.scale.querySelector('input');
    if (target) requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }

  function choose(value, auto) {
    const item = items()[S.index];
    if (S.answers[item.n] != null && S.answers[item.n] !== value) S.changes += 1;
    S.answers[item.n] = value;
    S.times[item.n] = (S.times[item.n] || 0) + (Date.now() - (S.shownAt || Date.now()));
    S.shownAt = Date.now();
    el.next.disabled = false; saveSession();
    const answered = Object.keys(S.answers).length; const n = items().length;
    el.progressRect.style.setProperty('--p', Math.min(1, answered / n));
    el.progress.setAttribute('aria-valuenow', answered); el.progress.setAttribute('aria-valuetext', `${answered} / ${n}`);
    clearTimeout(advancing);
    if (auto) advancing = setTimeout(goNext, reduceMotion.matches ? 250 : 420);
  }

  async function goNext() {
    clearTimeout(advancing);
    const list = items(); const item = list[S.index];
    if (S.answers[item.n] == null) return;
    if (S.index < list.length - 1) { S.index += 1; await renderQuestion(true, 'next'); focusScale(); }
    else if (CFG.askComment) { el.comment.value = S.comment || ''; show('comment'); }
    else submit();
  }
  async function goBack() {
    clearTimeout(advancing);
    if (S.index > 0) { S.index -= 1; await renderQuestion(true, 'back'); focusScale(); }
    else show('welcome');
  }

  function initQuestions() {
    el.scale.addEventListener('pointerdown', () => { pointerPick = true; });
    el.scale.addEventListener('change', (e) => {
      if (e.target.name && e.target.type === 'radio') { choose(Number(e.target.value), pointerPick); pointerPick = false; }
    });
    el.scale.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !el.next.disabled) { e.preventDefault(); goNext(); } });
    el.helpToggle.addEventListener('click', () => { setHelp(!helpOpen); });
    el.next.addEventListener('click', goNext);
    el.back.addEventListener('click', goBack);
    el.card.addEventListener('submit', (e) => { e.preventDefault(); goNext(); });
    document.addEventListener('keydown', (e) => {
      if (S.screen !== 'question' || e.altKey || e.ctrlKey || e.metaKey) return;
      if (/^[1-7]$/.test(e.key)) {
        const input = el.scale.querySelector(`input[value="${e.key}"]`);
        if (input) { input.checked = true; input.focus({ preventScroll: true }); choose(Number(e.key), true); }
      }
    });
  }

  /* ---------- Comment ---------- */
  function initComment() {
    el.comment.addEventListener('input', () => { S.comment = el.comment.value; saveSession(); });
    el.commentBack.addEventListener('click', () => { show('question', { focus: false }); renderQuestion(false); focusScale(); });
    el.commentForm.addEventListener('submit', (e) => { e.preventDefault(); S.comment = el.comment.value.trim(); submit(); });
  }

  /* ---------- Saving ---------- */
  function buildPayload() {
    const started = S.startedAt ? new Date(S.startedAt) : new Date();
    const submitted = new Date();
    return {
      token: CFG.token, study: CFG.study, responseId: S.id,
      submittedAt: submitted.toISOString(), startedAt: started.toISOString(),
      durationSec: Math.round((submitted - started) / 1000),
      participant: S.participant, platform: S.platform, language: S.lang, version: S.version,
      answers: S.answers, itemTimesMs: S.times, changes: S.changes,
      scores: UEQ.score(S.version, S.answers), comment: S.comment || '',
      userAgent: navigator.userAgent, viewport: `${window.innerWidth}x${window.innerHeight}`,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || '',
    };
  }

  async function send(payload) {
    if (!CFG.endpoint) return { ok: false, offline: true, reason: 'no-endpoint' };
    const ctrl = new AbortController(); const timer = setTimeout(() => ctrl.abort(), 15000);
    try {
      const res = await fetch(CFG.endpoint, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload), redirect: 'follow', signal: ctrl.signal });
      const data = await res.json().catch(() => ({}));
      return { ok: res.ok && data.ok !== false, data };
    } catch (e) { return { ok: false, error: String(e) }; }
    finally { clearTimeout(timer); }
  }

  function upsertLocal(payload, status) {
    const list = readStore(); const i = list.findIndex((x) => x.payload.responseId === payload.responseId);
    const rec = { payload, status, updatedAt: new Date().toISOString() };
    if (i >= 0) list[i] = rec; else list.push(rec);
    writeStore(list);
  }

  async function syncPending() {
    if (!CFG.endpoint) return 0;
    const list = readStore(); let sent = 0;
    for (const rec of list.filter((x) => x.status !== 'sent')) {
      const r = await send(rec.payload);
      if (r.ok) { rec.status = 'sent'; rec.updatedAt = new Date().toISOString(); sent += 1; }
    }
    writeStore(list); return sent;
  }

  let lastPayload = null;
  async function submit() {
    lastPayload = buildPayload();
    upsertLocal(lastPayload, 'pending');
    show('done');
    setStatus('busy', t('saving'));
    el.retry.hidden = true;
    renderResults(lastPayload.scores);
    const [r] = await Promise.all([send(lastPayload), wait(reduceMotion.matches ? 0 : 900)]);
    finishStatus(r);
  }
  function finishStatus(r) {
    if (r.ok) { upsertLocal(lastPayload, 'sent'); setStatus('ok', t('saved')); el.retry.hidden = true; }
    else if (r.reason === 'no-endpoint') { setStatus('ok', t('savedOffline')); }
    else { setStatus('warn', t('savedLocal')); el.retry.hidden = false; }
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) { /* ignore */ }
  }
  function setStatus(kind, text) {
    el.status.classList.toggle('is-ok', kind === 'ok'); el.status.classList.toggle('is-warn', kind === 'warn');
    el.statusText.textContent = text;
  }

  function renderResults(scores) {
    if (!CFG.showResults) { el.results.hidden = true; return; }
    const colors = ['--route-red', '--route-pink', '--route-orange', '--route-green', '--route-sky', '--route-violet'];
    const scales = UEQ.scales[S.version];
    el.bars.innerHTML = '';
    scales.forEach((sc, i) => {
      const v = scores[sc.key]; if (v == null) return;
      const li = document.createElement('li'); li.className = 'bar';
      const label = sc[S.lang] || sc.en; const shown = (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(1);
      li.innerHTML = `<span class="bar__label">${label}</span><span class="bar__value">${shown}</span><span class="bar__track" aria-hidden="true"><span class="bar__fill ${v < 0 ? 'is-neg' : 'is-pos'}" style="--c:var(${colors[i % 6]})"></span></span>`;
      li.setAttribute('aria-label', `${label}: ${shown}`);
      el.bars.appendChild(li);
      const fill = li.querySelector('.bar__fill');
      requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = `${(Math.abs(v) / 3) * 50}%`; }));
    });
    el.results.hidden = false;
  }

  function initDone() {
    el.retry.addEventListener('click', async () => {
      setStatus('busy', t('saving')); el.retry.hidden = true;
      const r = await send(lastPayload || (readStore().slice(-1)[0] || {}).payload);
      finishStatus(r);
    });
    el.restart.addEventListener('click', () => {
      const keep = { lang: S.lang, platform: params.get('platform') ? S.platform : '', version: S.version };
      S = Object.assign(fresh(), keep);
      el.setup.reset(); el.participant.value = ''; el.consent.checked = false;
      if (keep.platform) { const r = $(`input[name="platform"][value="${keep.platform}"]`); if (r) r.checked = true; }
      saveSession(); applyLanguage(); show(startScreen());
    });
  }

  /* ---------- Admin (?admin=1) ---------- */
  function csvRows(list) {
    const fullCols = UEQ.full.map((i) => `item_${i.n}`); const shortCols = UEQ.short.map((i) => `ueqs_${i.n}`);
    const scaleCols = [...UEQ.scales.full, ...UEQ.scales.short].map((s) => `score_${s.key}`);
    const head = ['responseId', 'status', 'submittedAt', 'study', 'participant', 'platform', 'language', 'version', 'durationSec', 'changes', ...fullCols, ...shortCols, ...scaleCols, 'comment', 'viewport', 'userAgent'];
    const rows = list.map(({ payload: p, status }) => {
      const a = p.answers || {}; const sc = p.scores || {};
      return [p.responseId, status, p.submittedAt, p.study, p.participant, p.platform, p.language, p.version, p.durationSec, p.changes,
        ...UEQ.full.map((i) => (p.version === 'full' ? a[i.n] ?? '' : '')),
        ...UEQ.short.map((i) => (p.version === 'short' ? a[i.n] ?? '' : '')),
        ...[...UEQ.scales.full, ...UEQ.scales.short].map((s) => sc[s.key] ?? ''),
        p.comment, p.viewport, p.userAgent];
    });
    return [head, ...rows];
  }
  const csvEscape = (v) => { const s = String(v ?? ''); return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };

  function renderAdmin() {
    const list = readStore();
    const pending = list.filter((x) => x.status !== 'sent').length;
    $('#admin-summary').textContent = `${list.length} response${list.length === 1 ? '' : 's'} on this device · ${pending} waiting to be sent${CFG.endpoint ? '' : ' (no endpoint set in js/config.js)'}`;
    const rows = csvRows(list); const table = $('#admin-table');
    const cols = [0, 1, 2, 4, 5, 6, 7, 8];
    table.innerHTML = `<thead><tr>${cols.map((c) => `<th scope="col">${rows[0][c]}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${cols.map((c) => `<td>${String(r[c] ?? '').replace(/</g, '&lt;')}</td>`).join('')}</tr>`).join('')}</tbody>`;
  }
  function initAdmin() {
    $('#admin-export').addEventListener('click', () => {
      const csv = csvRows(readStore()).map((r) => r.map(csvEscape).join(',')).join('\n');
      const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `waypin-ueq-${new Date().toISOString().slice(0, 10)}.csv`; document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $('#admin-sync').addEventListener('click', async () => { const n = await syncPending(); renderAdmin(); announce(`${n} sent`); });
    $('#admin-clear').addEventListener('click', () => { if (confirm('Delete every response stored on this device? Responses already in your Google Sheet stay there.')) { writeStore([]); renderAdmin(); } });
    renderAdmin();
  }

  /* ---------- Boot ---------- */
  function boot() {
    initHome(); initWelcome(); initQuestions(); initComment(); initDone();
    applyLanguage();
    if (params.has('admin')) { initAdmin(); show('admin'); return; }
    if (S.screen === 'question' && S.platform) { show('question', { focus: false }); renderQuestion(false); focusScale(); }
    else if (S.screen === 'comment') { el.comment.value = S.comment || ''; show('comment'); }
    else show(S.screen === 'welcome' ? 'welcome' : 'home', { focus: false });
    syncPending();
    window.addEventListener('online', syncPending);
  }
  boot();
})();
