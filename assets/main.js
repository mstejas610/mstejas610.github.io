(() => {
  document.documentElement.classList.add('js');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

  /* Hero kinetic wordmark */
  (function heroKinetic() {
    if (reduced) return;
    const letters = document.querySelectorAll('.hero__name span');
    if (!letters.length || !window.gsap) return;
    const motions = [{ y: -120, opacity: 0, rotate: -8 }, { y: 120, opacity: 0, rotate: 6 }, { x: -100, opacity: 0, rotate: -4 }, { x: 100, opacity: 0, rotate: 5 }, { scale: 0, opacity: 0, rotate: 180 }, { y: -80, opacity: 0, rotate: 12 }];
    letters.forEach((l, i) => { const m = motions[i % motions.length]; gsap.from(l, { ...m, duration: 1.4, ease: 'expo.out', delay: .3 + i * .07, clearProps: 'transform' }); });
    gsap.from('.hero__byline', { opacity: 0, y: 20, duration: 1.2, ease: 'power3.out', delay: 1.4 });
    gsap.from('.hero__meta-top span, .hero__meta-bottom span', { opacity: 0, duration: 1, ease: 'power2.out', stagger: .1, delay: 1.8 });
  })();

  /* Spreads cross-fade */
  (function spreads() {
    const els = document.querySelectorAll('.spread');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-in')); return; }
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
    if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-in')); return; }
    const obs = new IntersectionObserver(entries => { entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); } }); }, { threshold: .18, rootMargin: '0px 0px -8% 0px' });
    els.forEach(el => obs.observe(el));
  })();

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
    if (!reduced) (function loop() { prog += (target - prog) * .09; set(); requestAnimationFrame(loop); })();
    else set();
    addEventListener('resize', set);
  })();

  /* Contact mailto */
  const form = document.getElementById('contactForm');
  if (form) form.addEventListener('submit', e => {
    e.preventDefault();
    const d = new FormData(form), name = (d.get('name') || '').toString().trim(), email = (d.get('email') || '').toString().trim(), msg = (d.get('message') || '').toString().trim();
    const subj = encodeURIComponent('Portfolio inquiry from ' + (name || 'a visitor')), body = encodeURIComponent(`${msg}\n\n— ${name}\n${email}`);
    location.href = `mailto:mareddysai.tejas@gmail.com?subject=${subj}&body=${body}`;
  });
})();
