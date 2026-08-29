(() => {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isTouch = window.matchMedia('(pointer: coarse)').matches;

  /* LENIS smooth scroll */
  let lenis = null;
  if (typeof Lenis !== 'undefined' && !reduced) {
    lenis = new Lenis({ duration: 1.1, easing: t => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true, smoothTouch: false });
    function raf(t) { lenis.raf(t); requestAnimationFrame(raf); }
    requestAnimationFrame(raf);
    if (window.ScrollTrigger) lenis.on('scroll', () => ScrollTrigger.update());
  }

  /* GSAP register */
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);

  /* Cursor trail */
  (function cursorTrail() {
    if (isTouch || reduced) return;
    const canvas = document.getElementById('cursor-canvas');
    const ctx = canvas.getContext('2d');
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    function resize() { canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr; canvas.style.width = innerWidth + 'px'; canvas.style.height = innerHeight + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
    resize(); addEventListener('resize', resize);
    const dots = []; let lx = innerWidth / 2, ly = innerHeight / 2;
    addEventListener('mousemove', e => {
      lx = e.clientX; ly = e.clientY;
      const n = 2 + (Math.random() * 2 | 0);
      for (let i = 0; i < n; i++) dots.push({ x: e.clientX + (Math.random() - .5) * 6, y: e.clientY + (Math.random() - .5) * 6, r: .8 + Math.random() * 2.2, life: 1, decay: .012 + Math.random() * .022, hue: 42 + Math.random() * 12, sat: 55 + Math.random() * 20, lig: 50 + Math.random() * 15 });
      if (dots.length > 600) dots.splice(0, dots.length - 600);
    });
    (function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = dots.length - 1; i >= 0; i--) { const d = dots[i]; d.life -= d.decay; if (d.life <= 0) { dots.splice(i, 1); continue; } ctx.fillStyle = `hsla(${d.hue},${d.sat}%,${d.lig}%,${d.life * .55})`; ctx.beginPath(); ctx.arc(d.x, d.y, d.r * Math.max(.2, d.life), 0, Math.PI * 2); ctx.fill(); }
      ctx.fillStyle = 'rgba(201,162,39,.85)'; ctx.beginPath(); ctx.arc(lx, ly, 2, 0, Math.PI * 2); ctx.fill();
      requestAnimationFrame(tick);
    })();
  })();

  /* Hero kinetic wordmark */
  (function heroKinetic() {
    if (reduced) return;
    const letters = document.querySelectorAll('.hero__name span');
    if (!letters.length) return;
    const motions = [{ y: -120, opacity: 0, rotate: -8 }, { y: 120, opacity: 0, rotate: 6 }, { x: -100, opacity: 0, rotate: -4 }, { x: 100, opacity: 0, rotate: 5 }, { scale: 0, opacity: 0, rotate: 180 }, { y: -80, opacity: 0, rotate: 12 }];
    letters.forEach((l, i) => { const m = motions[i % motions.length]; gsap.from(l, { ...m, duration: 1.4, ease: 'expo.out', delay: .3 + i * .07, clearProps: 'transform' }); });
    gsap.from('.hero__byline', { opacity: 0, y: 20, duration: 1.2, ease: 'power3.out', delay: 1.4 });
    gsap.from('.hero__meta-top span, .hero__meta-bottom span', { opacity: 0, duration: 1, ease: 'power2.out', stagger: .1, delay: 1.8 });
  })();

  /* Spreads cross-fade */
  (function spreads() {
    const els = document.querySelectorAll('.spread');
    if (!els.length) return;
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const el = e.target;
        if (e.isIntersecting && e.intersectionRatio > .15) { el.classList.add('is-in'); el.classList.remove('is-past'); }
        else if (!e.isIntersecting && e.boundingClientRect.top < 0) el.classList.add('is-past');
      });
    }, { threshold: [0, .15, .4, .7], rootMargin: '-5% 0px -5% 0px' });
    els.forEach(el => obs.observe(el));
  })();

  /* Reveals */
  (function reveals() {
    const els = document.querySelectorAll('.reveal');
    const obs = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } }); }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => obs.observe(el));
  })();

  /* Index row -> scroll to spread */
  document.querySelectorAll('.index__entry').forEach((entry, i) => {
    entry.addEventListener('click', () => { const s = document.querySelectorAll('.spread')[i]; if (s) (lenis ? lenis.scrollTo(s, { offset: -40 }) : s.scrollIntoView({ behavior: 'smooth' })); });
    entry.style.cursor = isTouch ? 'pointer' : 'none';
  });

  /* Running head page number + section label */
  (function runningHead() {
    const numEl = document.getElementById('page-num');
    const secEl = document.getElementById('running-section');
    const total = 220;
    const secs = [...document.querySelectorAll('[data-section]')];
    function update() {
      const prog = Math.max(0, Math.min(1, scrollY / (document.body.scrollHeight - innerHeight)));
      if (numEl) numEl.textContent = String(8 + (prog * (total - 8) | 0)).padStart(3, '0');
      let cur = null;
      for (const s of secs) { const r = s.getBoundingClientRect(); if (r.top <= innerHeight * .5) cur = s; }
      if (cur && secEl) secEl.textContent = cur.getAttribute('data-section').toUpperCase();
    }
    addEventListener('scroll', update, { passive: true }); update();
  })();

  /* Breath guide */
  (function breath() {
    const guide = document.getElementById('breathGuide');
    if (!guide) return;
    setTimeout(() => guide.classList.add('is-in'), 1200);
    if (reduced) return;
    const label = document.getElementById('breathLabel'), phase = document.getElementById('breathPhase');
    const start = Date.now();
    (function tick() {
      const cyc = (Date.now() - start) / 1000 % 8, sec = (cyc % 4 | 0) + 1;
      if (label) label.textContent = cyc < 4 ? 'Inhale' : 'Exhale';
      if (phase) phase.textContent = 'slow · ' + sec + ' of 4';
      requestAnimationFrame(tick);
    })();
  })();

  /* Typewriter "why" cards */
  document.querySelectorAll('.why__card').forEach(card => {
    const q = card.querySelector('.why__quote'), full = card.dataset.quote;
    let timer = null, typing = false;
    function clear() { if (timer) { clearTimeout(timer); timer = null; } typing = false; q.innerHTML = ''; card.classList.remove('is-typing'); }
    function type() {
      if (typing) return; typing = true; card.classList.add('is-typing');
      let i = 0; q.innerHTML = ''; const cur = document.createElement('span'); cur.className = 'why__quote-cursor'; q.appendChild(cur);
      (function step() { if (i < full.length && typing) { q.insertBefore(document.createTextNode(full[i]), cur); i++; const c = full[i - 1]; const d = c === ' ' ? 18 : (c === ',' ? 60 : (/[.—]/.test(c) ? 140 : 28)); timer = setTimeout(step, d); } else { setTimeout(() => { if (cur.parentNode) cur.remove(); }, 800); typing = false; } })();
    }
    card.addEventListener('mouseenter', type);
    card.addEventListener('mouseleave', clear);
    card.addEventListener('click', () => { card.classList.contains('is-typing') ? clear() : type(); });
  });

  /* Trajectory expand */
  document.querySelectorAll('.traj-row').forEach(row => row.querySelector('.traj-row__main').addEventListener('click', () => row.classList.toggle('is-open')));

  /* Demo "play" decorative */
  document.querySelectorAll('.talk__video').forEach(vid => {
    const play = vid.querySelector('.talk__play'), poster = vid.querySelector('.talk__poster');
    if (!play) return;
    play.addEventListener('click', e => {
      e.preventDefault(); play.style.transform = 'translate(-50%,-50%) scale(.85)'; play.style.background = 'var(--gold)';
      if (poster) poster.style.filter = 'brightness(.45) contrast(1.1) saturate(.6)';
      if (!vid.querySelector('.talk__now-playing')) { const o = document.createElement('div'); o.className = 'talk__now-playing'; o.style.cssText = 'position:absolute;bottom:1rem;left:1rem;font-family:var(--mono);font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold);background:rgba(5,20,10,.7);padding:.4rem .7rem;backdrop-filter:blur(4px);'; o.textContent = '▶ NOW PLAYING'; vid.appendChild(o); }
    });
  });

  /* Draggable specimens */
  (function specimens() {
    const desk = document.getElementById('specimens-desk'); if (!desk) return;
    desk.querySelectorAll('.specimen').forEach(card => {
      let scale = 1, dragX = 0, dragY = 0, sx, sy, dragging = false, pid = null, z = 5;
      const apply = () => card.style.transform = `translate(${dragX}px,${dragY}px) scale(${scale})`;
      const front = () => card.style.zIndex = ++z;
      card.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button !== 0) return; if (pid !== null && pid !== e.pointerId) return; dragging = true; pid = e.pointerId; sx = e.clientX; sy = e.clientY; card.classList.add('is-dragging'); front(); card.setPointerCapture(e.pointerId); });
      card.addEventListener('pointermove', e => { if (!dragging || e.pointerId !== pid) return; dragX += e.clientX - sx; dragY += e.clientY - sy; sx = e.clientX; sy = e.clientY; apply(); });
      const end = e => { if (e.pointerId !== pid) return; dragging = false; pid = null; card.classList.remove('is-dragging'); try { card.releasePointerCapture(e.pointerId); } catch (_) {} };
      card.addEventListener('pointerup', end); card.addEventListener('pointercancel', end);
      card.addEventListener('wheel', e => { e.preventDefault(); scale = Math.max(.55, Math.min(2.2, scale - e.deltaY * .0015)); apply(); }, { passive: false });
      const dl = card.querySelector('.specimen__download');
      if (dl) dl.addEventListener('click', e => { e.stopPropagation(); dl.textContent = '✓ OK'; setTimeout(() => dl.innerHTML = 'SPEC', 1800); });
    });
  })();

  /* Palette film-strip scrub */
  (function filmstrip() {
    const strip = document.getElementById('filmstrip'), sec = document.getElementById('palette');
    if (!strip || !sec) return;
    const frames = sec.querySelectorAll('.filmframe');
    const names = ['Jungle Deep', 'Jungle Primary', 'Jungle Secondary', 'Moss', 'Gold Dark', 'Gold', 'Gold Light', 'Ivory', 'Sand', 'Terracotta'];
    const bar = document.getElementById('palette-bar'), cur = document.getElementById('palette-current'), fname = document.getElementById('palette-frame-name'), label = document.querySelector('.palette__progress-label:not(.palette__progress-label--right)');
    let prog = 0, target = 0;
    const total = () => Math.max(0, strip.scrollWidth - innerWidth + 200);
    function set() { const t = total(); strip.style.transform = `translateX(${-prog * t}px)`; if (bar) bar.style.width = (prog * 100) + '%'; const i = Math.min(frames.length - 1, prog * frames.length | 0); if (cur) cur.textContent = String(i + 1).padStart(2, '0'); if (fname) fname.textContent = (names[i] || '').toUpperCase(); if (label) label.textContent = `FRAME ${String(i + 1).padStart(2, '0')} — ${(names[i] || '').toUpperCase()}`; }
    if (window.ScrollTrigger && window.gsap && !reduced) {
      ScrollTrigger.create({ trigger: sec, start: 'top top', end: () => '+=' + innerHeight * 2.5, pin: true, scrub: 1, onUpdate: s => target = s.progress, onLeaveBack: () => target = 0 });
    } else { sec.style.padding = '4rem 0'; strip.style.overflowX = 'auto'; }
    (function loop() { prog += (target - prog) * .09; set(); requestAnimationFrame(loop); })();
    addEventListener('resize', set);
  })();

  /* Sound chime + toast */
  (function sound() {
    const toggle = document.getElementById('soundToggle'), label = document.getElementById('soundLabel'), toast = document.getElementById('soundToast'), accept = document.getElementById('soundAccept'), decline = document.getElementById('soundDecline');
    if (!toggle) return;
    let on = false, played = false, ctx = null;
    function chime() {
      try { if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); const n = ctx.currentTime; [{ f: 440, g: .08, d: 0 }, { f: 659.25, g: .05, d: .04 }, { f: 220, g: .04, d: .1 }].forEach(t => { const o = ctx.createOscillator(), gn = ctx.createGain(); o.type = 'triangle'; o.frequency.value = t.f; gn.gain.setValueAtTime(0, n + t.d); gn.gain.linearRampToValueAtTime(t.g, n + t.d + .08); gn.gain.exponentialRampToValueAtTime(.0001, n + t.d + 2.8); o.connect(gn).connect(ctx.destination); o.start(n + t.d); o.stop(n + t.d + 3); }); } catch (_) {}
    }
    function enable() { on = true; toggle.classList.add('is-on'); label.textContent = 'Sound · On'; toast.classList.remove('is-shown'); if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (_) {} } if (ctx && ctx.state === 'suspended') ctx.resume(); setTimeout(chime, 200); }
    function disable() { on = false; toggle.classList.remove('is-on'); label.textContent = 'Sound · Off'; }
    accept && accept.addEventListener('click', enable);
    decline && decline.addEventListener('click', () => toast.classList.remove('is-shown'));
    toggle.addEventListener('click', () => on ? disable() : enable());
    setTimeout(() => toast.classList.add('is-shown'), 2400);
    setTimeout(() => toast.classList.remove('is-shown'), 14000);
    let attached = false;
    function attach() { if (attached) return; attached = true; addEventListener('scroll', () => { if (on && !played) { played = true; chime(); } }, { passive: true }); }
    attach();
  })();

  /* Contact mailto */
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form), name = (d.get('name') || '').toString().trim(), email = (d.get('email') || '').toString().trim(), msg = (d.get('message') || '').toString().trim();
    const subj = encodeURIComponent('Portfolio inquiry from ' + (name || 'a visitor')), body = encodeURIComponent(`${msg}\n\n— ${name}\n${email}`);
    location.href = `mailto:mareddysai.tejas@gmail.com?subject=${subj}&body=${body}`;
    const b = form.querySelector('button[type="submit"]'); if (b) b.innerHTML = '<span>Opening your mail app…</span>';
  });
})();
