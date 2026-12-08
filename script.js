/* ==========================================================================
   Dr. Ghosha Joshi — Academic Portfolio
   script.js  (vanilla JavaScript, no dependencies)
   --------------------------------------------------------------------------
   MODULES
   01. Config (edit the typing phrases here)
   02. Helpers
   03. Loader & page-ready
   04. Theme toggle (dark / light)
   05. Navigation (sticky, mobile menu, active highlighting)
   06. Scroll progress & back-to-top
   07. Typing animation
   08. Animated hero background (canvas)
   09. Scroll reveal, counters, skill bars
   10. Ripple effect
   11. Gallery lightbox
   12. Contact form
   13. Social-link placeholders
   ========================================================================== */
(function () {
  "use strict";

  /* 01. CONFIG ------------------------------------------------------------ */
  var CONFIG = {
    typingPhrases: [
      "Physiotherapist",
      "Sports Physiotherapist",
      "Sports Psychologist",
      "Assistant Professor",
      "Evidence-based Practitioner"
    ],
    contactEmail: "joshighosha3@gmail.com"
    // To use a form service (Formspree, Web3Forms ...) put its URL here:
    , formEndpoint: ""
  };

  /* 02. HELPERS ----------------------------------------------------------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var toastTimer;
  function toast(msg) {
    var t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove("show"); }, 3200);
  }

  /* 03. LOADER & PAGE-READY ------------------------------------------------ */
  function hideLoader() {
    var l = $("#loader"); if (!l || l.classList.contains("done")) return;
    l.classList.add("done"); document.body.classList.add("ready");
  }
  window.addEventListener("load", function () { setTimeout(hideLoader, 450); });
  setTimeout(hideLoader, 3500); // safety net if something loads slowly
  $("#year").textContent = new Date().getFullYear();

  /* 04. THEME TOGGLE ------------------------------------------------------- */
  var root = document.documentElement, themeIcon = $("#themeIcon");
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    themeIcon.className = t === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    var m = $('meta[name="theme-color"]'); if (m) m.content = t === "dark" ? "#08111f" : "#0b1f3a";
  }
  var saved = store("theme");
  applyTheme(saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
  $("#themeToggle").addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next); store("theme", next);
  });

  /* 05. NAVIGATION --------------------------------------------------------- */
  var nav = $("#nav"), links = $("#navLinks"), menuBtn = $("#menuBtn");
  function closeMenu() { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); document.body.classList.remove("no-scroll"); }
  menuBtn.addEventListener("click", function () {
    var open = links.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", String(open));
    document.body.classList.toggle("no-scroll", open && window.innerWidth <= 1100);
  });
  $$("a", links).forEach(function (a) { a.addEventListener("click", closeMenu); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeMenu(); closeLb(); } });

  // Active menu highlighting: the section nearest the top third of the viewport wins.
  var navAnchors = $$("a", links);
  var targets = navAnchors.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
  // Sections that are not in the menu map to the nearest menu item above them
  var aliasMap = { summary: "about", interests: "interests", books: "publications", patents: "publications", projects: "publications", grants: "publications",
    awards: "certifications", fdp: "certifications", workshops: "certifications", tools: "skills", mentorship: "skills", stats: "skills",
    gallery: "contact", testimonials: "contact", resume: "contact" };
  var allSections = $$("main > section");
  function updateActive() {
    var y = window.scrollY + window.innerHeight * 0.35, current = "hero";
    allSections.forEach(function (s) { if (s.offsetTop <= y) current = s.id; });
    var key = aliasMap[current] || current;
    navAnchors.forEach(function (a) {
      var on = a.getAttribute("href") === "#" + key;
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }

  /* 06. SCROLL PROGRESS & BACK-TO-TOP -------------------------------------- */
  var bar = $("#progress"), toTop = $("#toTop"), ticking = false;
  function onScroll() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? (window.scrollY / h) * 100 : 0) + "%";
    nav.classList.toggle("scrolled", window.scrollY > 30);
    toTop.classList.toggle("show", window.scrollY > 600);
    updateActive(); ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", updateActive);
  onScroll();
  toTop.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }); });

  /* 07. TYPING ANIMATION --------------------------------------------------- */
  var typingEl = $("#typing");
  if (reduceMotion) { typingEl.textContent = CONFIG.typingPhrases.join(" · "); }
  else (function type() {
    var i = 0, j = 0, del = false;
    function tick() {
      var phrase = CONFIG.typingPhrases[i];
      typingEl.textContent = phrase.slice(0, j);
      if (!del && j === phrase.length) { del = true; return setTimeout(tick, 1500); }
      if (del && j === 0) { del = false; i = (i + 1) % CONFIG.typingPhrases.length; }
      j += del ? -1 : 1;
      setTimeout(tick, del ? 38 : 80);
    }
    tick();
  })();

  /* 08. ANIMATED HERO BACKGROUND (floating nodes network) ------------------ */
  (function bg() {
    var c = $("#bgCanvas"); if (!c || !c.getContext || reduceMotion) return;
    var ctx = c.getContext("2d"), W, H, pts = [], N, running = true, dpr = Math.min(window.devicePixelRatio || 1, 2);
    function size() {
      W = c.clientWidth; H = c.clientHeight; c.width = W * dpr; c.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      N = Math.max(24, Math.min(70, Math.floor(W / 22)));
      pts = []; for (var i = 0; i < N; i++) pts.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .35, vy: (Math.random() - .5) * .35, r: Math.random() * 2 + 1 });
    }
    function draw() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      var dark = root.getAttribute("data-theme") === "dark", col = dark ? "120,200,255" : "30,100,200";
      for (var i = 0; i < N; i++) {
        var p = pts[i]; p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = "rgba(" + col + ",.55)"; ctx.fill();
        for (var k = i + 1; k < N; k++) {
          var q = pts[k], dx = p.x - q.x, dy = p.y - q.y, d = dx * dx + dy * dy;
          if (d < 13000) { ctx.strokeStyle = "rgba(" + col + "," + (0.16 * (1 - d / 13000)) + ")"; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); }
        }
      }
      requestAnimationFrame(draw);
    }
    size(); draw();
    window.addEventListener("resize", size);
    // pause when hero is off-screen to save battery
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) {
      var vis = e[0].isIntersecting; if (vis && !running) { running = true; draw(); } running = vis;
    }).observe(c);
  })();

  /* 09. SCROLL REVEAL, COUNTERS, SKILL BARS -------------------------------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-target")) || 0, start = null, dur = 1600;
    if (reduceMotion || target === 0) { el.textContent = target; return; }
    function step(ts) {
      if (!start) start = ts; var p = Math.min((ts - start) / dur, 1), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e); if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target; el.classList.add("in");
        $$(".count", el).forEach(countUp);
        $$(".fill", el).forEach(function (f) { f.style.width = f.getAttribute("data-level") + "%"; });
        io.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    $$(".reveal").forEach(function (el, i) { el.style.transitionDelay = (i % 3) * 90 + "ms"; io.observe(el); });
  } else { // very old browsers: show everything
    $$(".reveal").forEach(function (el) { el.classList.add("in"); });
    $$(".count").forEach(countUp);
    $$(".fill").forEach(function (f) { f.style.width = f.getAttribute("data-level") + "%"; });
  }

  /* 10. RIPPLE EFFECT ------------------------------------------------------ */
  document.addEventListener("click", function (e) {
    var host = e.target.closest(".btn, .icon-btn, .float-btn, .socials a"); if (!host || reduceMotion) return;
    var r = host.getBoundingClientRect(), s = Math.max(r.width, r.height), span = document.createElement("span");
    span.className = "ripple"; span.style.width = span.style.height = s + "px";
    span.style.left = e.clientX - r.left - s / 2 + "px"; span.style.top = e.clientY - r.top - s / 2 + "px";
    if (getComputedStyle(host).position === "static") host.style.position = "relative";
    host.appendChild(span); setTimeout(function () { span.remove(); }, 650);
  });

  /* 11. GALLERY LIGHTBOX --------------------------------------------------- */
  var items = $$(".gal-item"), lb = $("#lightbox"), lbImg = $("#lbImg"), lbCap = $("#lbCap"), idx = 0, lastFocus;
  function showLb(i) {
    idx = (i + items.length) % items.length; var it = items[idx], im = $("img", it);
    lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt; lbCap.textContent = it.getAttribute("data-cap") || "";
  }
  function openLb(i) { lastFocus = document.activeElement; showLb(i); lb.classList.add("open"); document.body.classList.add("no-scroll"); $("#lbClose").focus(); }
  function closeLb() { if (!lb.classList.contains("open")) return; lb.classList.remove("open"); document.body.classList.remove("no-scroll"); if (lastFocus) lastFocus.focus(); }
  items.forEach(function (it, i) { it.addEventListener("click", function () { openLb(i); }); });
  $("#lbClose").addEventListener("click", closeLb);
  $("#lbPrev").addEventListener("click", function () { showLb(idx - 1); });
  $("#lbNext").addEventListener("click", function () { showLb(idx + 1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (!lb.classList.contains("open")) return;
    if (e.key === "ArrowLeft") showLb(idx - 1); if (e.key === "ArrowRight") showLb(idx + 1);
  });

  /* 12. CONTACT FORM ------------------------------------------------------- */
  var form = $("#contactForm"), msg = $("#formMsg");
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var d = { name: form.name.value.trim(), email: form.email.value.trim(), subject: form.subject.value.trim(), message: form.message.value.trim() };
    if (!d.name || !/^\S+@\S+\.\S+$/.test(d.email) || !d.message) { msg.style.color = "#dc2626"; msg.textContent = "Please enter your name, a valid email and a message."; return; }
    msg.style.color = "";
    if (CONFIG.formEndpoint) { // optional: send to a form backend
      fetch(CONFIG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok) throw 0; msg.textContent = "Thank you! Your message has been sent."; form.reset(); })
        .catch(function () { msg.style.color = "#dc2626"; msg.textContent = "Could not send. Please email me directly."; });
      return;
    }
    // Default: open the visitor's email app with the message pre-filled
    var body = d.message + "\n\n— " + d.name + " (" + d.email + ")";
    window.location.href = "mailto:" + CONFIG.contactEmail + "?subject=" + encodeURIComponent(d.subject || "Message from your website") + "&body=" + encodeURIComponent(body);
    msg.textContent = "Opening your email app… if nothing happens, write to " + CONFIG.contactEmail;
  });

  /* 13. SOCIAL-LINK PLACEHOLDERS ------------------------------------------- */
  $$(".socials a").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (a.getAttribute("href") === "#") { e.preventDefault(); toast(a.getAttribute("data-ph") + " link is a placeholder — add your URL in index.html"); }
      else { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    });
  });
})();
