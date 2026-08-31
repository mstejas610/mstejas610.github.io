(() => {
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];

  // theme
  const root = document.documentElement;
  const saved = localStorage.getItem("theme");
  if (saved) root.setAttribute("data-theme", saved);
  const toggle = $("#themeToggle");
  function setTheme(t){ root.setAttribute("data-theme", t); localStorage.setItem("theme", t); }
  toggle?.addEventListener("click", () => {
    const cur = root.getAttribute("data-theme");
    if (cur === "dark") setTheme("light");
    else if (cur === "light") setTheme("dark");
    else {
      const prefersDark = matchMedia("(prefers-color-scheme: dark)").matches;
      setTheme(prefersDark ? "light" : "dark");
    }
  });

  // mobile drawer
  const burger = $("#burger");
  const drawer = $("#mobileDrawer");
  burger?.addEventListener("click", () => {
    const open = drawer.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
  });
  drawer?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => {
    drawer.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
  }));

  // cmdk
  const overlay = $("#cmdkOverlay");
  const trigger = $("#cmdkTrigger");
  const input = $("#cmdkInput");
  const list = $("#cmdkList");
  let activeIndex = 0;
  function openCmdk(){
    overlay.classList.add("is-open");
    overlay.setAttribute("aria-hidden","false");
    input.value = "";
    filterList("");
    activeIndex = 0; updateActive();
    setTimeout(()=> input.focus(), 30);
    document.body.style.overflow = "hidden";
  }
  function closeCmdk(){
    overlay.classList.remove("is-open");
    overlay.setAttribute("aria-hidden","true");
    document.body.style.overflow = "";
  }
  function filterList(q){
    const term = q.trim().toLowerCase();
    $$("button", list).forEach(btn => {
      const text = btn.textContent.toLowerCase();
      btn.style.display = term && !text.includes(term) ? "none" : "";
    });
    activeIndex = 0; updateActive();
  }
  function visibleButtons(){
    return $$("button", list).filter(b => b.style.display !== "none");
  }
  function updateActive(){
    const vis = visibleButtons();
    vis.forEach((b,i)=> b.classList.toggle("is-active", i===activeIndex));
  }
  function activateCurrent(){
    const vis = visibleButtons();
    const btn = vis[activeIndex];
    if(!btn) return;
    const action = btn.dataset.action;
    if(action === "scroll"){
      const sel = btn.dataset.target;
      const el = document.querySelector(sel);
      if(el) el.scrollIntoView({behavior:"smooth", block:"start"});
    } else if(action === "link"){
      const href = btn.dataset.href;
      if(href.startsWith("mailto:") || href.startsWith("#")) location.href = href;
      else window.open(href, "_blank", "noopener");
    }
    closeCmdk();
  }

  trigger?.addEventListener("click", openCmdk);
  overlay?.addEventListener("click", (e) => { if(e.target === overlay) closeCmdk(); });
  input?.addEventListener("input", (e) => filterList(e.target.value));
  input?.addEventListener("keydown", (e) => {
    const vis = visibleButtons();
    if(e.key === "ArrowDown"){ e.preventDefault(); activeIndex = Math.min(vis.length-1, activeIndex+1); updateActive(); }
    if(e.key === "ArrowUp"){ e.preventDefault(); activeIndex = Math.max(0, activeIndex-1); updateActive(); }
    if(e.key === "Enter"){ e.preventDefault(); activateCurrent(); }
    if(e.key === "Escape") closeCmdk();
  });
  list?.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if(!btn) return;
    const vis = visibleButtons();
    activeIndex = vis.indexOf(btn);
    activateCurrent();
  });
  document.addEventListener("keydown", (e) => {
    if((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"){ e.preventDefault(); overlay.classList.contains("is-open") ? closeCmdk() : openCmdk(); }
    if(e.key === "Escape" && overlay.classList.contains("is-open")) closeCmdk();
    if(e.key === "/" && !overlay.classList.contains("is-open") && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA"){
      e.preventDefault(); openCmdk();
    }
  });

  // contact form mailto
  const form = $("#contactForm");
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get("name")||"").trim();
    const email = String(fd.get("email")||"").trim();
    const msg = String(fd.get("message")||"").trim();
    const subject = encodeURIComponent("Portfolio inquiry from " + (name || "a visitor"));
    const body = encodeURIComponent(`${msg}\n\n— ${name}\n${email}`);
    location.href = `mailto:mareddysai.tejas@gmail.com?subject=${subject}&body=${body}`;
    const btn = form.querySelector('button[type="submit"]');
    if(btn) btn.innerHTML = "<span>Opening your mail app…</span>";
  });

  // subtle reveal on scroll
  const obs = new IntersectionObserver((entries)=>{
    entries.forEach(ent=>{
      if(ent.isIntersecting) ent.target.classList.add("is-in");
    });
  }, {threshold:.08});
  $$(".section, .proj, .xp-card, .ach__item").forEach(el=>{
    el.style.opacity = "0"; el.style.transform = "translateY(6px)"; el.style.transition = "opacity .45s ease, transform .45s ease";
    obs.observe(el);
  });
  // add is-in via style update
  const style = document.createElement("style");
  style.textContent = ".is-in{opacity:1 !important; transform:none !important}";
  document.head.appendChild(style);
})();
