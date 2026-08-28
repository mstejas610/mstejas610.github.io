(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Fade-up reveals */
  const fadeEls = document.querySelectorAll('.fade-up');
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('is-in'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    fadeEls.forEach(el => obs.observe(el));
  } else {
    fadeEls.forEach(el => el.classList.add('is-in'));
  }
  // Hero reveals fire on load
  document.querySelectorAll('.hero .fade-up').forEach(el => setTimeout(() => el.classList.add('is-in'), 100));

  /* Hamburger menu */
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('navmenu');
  if (toggle && menu) {
    const setMenu = (open) => {
      menu.classList.toggle('is-open', open);
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    toggle.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
    menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  }

  /* Trajectory row expand */
  document.querySelectorAll('.traj-row').forEach(row => {
    row.querySelector('.traj-row__main').addEventListener('click', () => {
      row.classList.toggle('is-open');
    });
  });

  /* Topbar condense on scroll */
  const topbar = document.getElementById('topbar');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      topbar.style.background = window.scrollY > 60 ? 'rgba(12,14,19,0.94)' : 'rgba(12,14,19,0.82)';
      ticking = false;
    });
  }, { passive: true });

  /* Smooth anchor scroll with sticky-nav offset */
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (target) {
        e.preventDefault();
        const y = target.getBoundingClientRect().top + window.scrollY - 60;
        window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
      }
    });
  });

  /* Contact form -> mailto (no backend, no tracking) */
  const form = document.getElementById('contactForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const name = (data.get('name') || '').toString().trim();
      const email = (data.get('email') || '').toString().trim();
      const msg = (data.get('message') || '').toString().trim();
      const subject = encodeURIComponent('Portfolio inquiry from ' + (name || 'a visitor'));
      const body = encodeURIComponent(`${msg}\n\n— ${name}\n${email}`);
      window.location.href = `mailto:mareddysai.tejas@gmail.com?subject=${subject}&body=${body}`;
      const btn = form.querySelector('button[type="submit"]');
      if (btn) btn.innerHTML = '<span>Opening your mail app…</span>';
    });
  }

  /* Pause hero breath when off-screen */
  const heroImg = document.querySelector('.hero__img-wrap');
  const heroSection = document.querySelector('.hero');
  if (heroImg && heroSection && !reduceMotion && 'IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach(e => { heroImg.style.animationPlayState = e.isIntersecting ? 'running' : 'paused'; });
    }, { threshold: 0 }).observe(heroSection);
  }
})();
