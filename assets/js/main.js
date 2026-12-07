(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var hasGsap = typeof window.gsap !== "undefined" && typeof window.ScrollTrigger !== "undefined";
  var lenis = null;

  /* ---------- Rolagem suave (Lenis) ---------- */
  if (!reduced && typeof window.Lenis !== "undefined") {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true });
    if (hasGsap) {
      lenis.on("scroll", window.ScrollTrigger.update);
      gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
      gsap.ticker.lagSmoothing(0);
    } else {
      (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    }
  }

  function scrollToTarget(el) {
    if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.2 });
    else el.scrollIntoView({ behavior: reduced ? "auto" : "smooth" });
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      if (id.length < 2) return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      closeMenu();
      scrollToTarget(target);
      history.replaceState(null, "", id);
    });
  });

  /* ---------- Barra de progresso ---------- */
  var bar = document.getElementById("progressBar");
  function updateProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? window.scrollY / max : 0;
    bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }
  window.addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* ---------- Menu em pílula ---------- */
  var nav = document.getElementById("pillNav");
  var indicator = document.getElementById("pillIndicator");
  var menuBtn = document.getElementById("menuBtn");
  var navLinks = Array.prototype.slice.call(nav.querySelectorAll("a"));

  function moveIndicator(link) {
    if (!link) { indicator.style.opacity = "0"; return; }
    indicator.style.opacity = "1";
    indicator.style.width = link.offsetWidth + "px";
    indicator.style.transform = "translateX(" + link.offsetLeft + "px)";
  }

  function setActive(id) {
    var active = null;
    navLinks.forEach(function (l) {
      var on = l.getAttribute("href") === "#" + id;
      l.classList.toggle("is-active", on);
      if (on) { active = l; l.setAttribute("aria-current", "true"); } else { l.removeAttribute("aria-current"); }
    });
    moveIndicator(active);
  }

  var sectionIds = navLinks.map(function (l) { return l.getAttribute("href").slice(1); });
  function detectSection() {
    var mid = window.innerHeight * 0.45;
    var current = null;
    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      var r = el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) current = id;
    });
    setActive(current);
  }
  window.addEventListener("scroll", detectSection, { passive: true });
  window.addEventListener("resize", detectSection);
  detectSection();

  function closeMenu() {
    nav.classList.remove("is-open");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.textContent = "Menu";
  }
  menuBtn.addEventListener("click", function () {
    var open = !nav.classList.contains("is-open");
    nav.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Fechar" : "Menu";
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMenu(); });

  /* ---------- Hero: a lanterna ---------- */
  var hero = document.getElementById("topo");
  var lx = 0.62, ly = 0.42, tx = lx, ty = ly;
  var lanternRunning = false;

  function renderLantern() {
    lx += (tx - lx) * 0.12;
    ly += (ty - ly) * 0.12;
    hero.style.setProperty("--x", (lx * 100).toFixed(2) + "%");
    hero.style.setProperty("--y", (ly * 100).toFixed(2) + "%");
  }

  if (!reduced) {
    var start = performance.now();
    var pointerActive = false;
    var idleTimer = null;

    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width;
      ty = (e.clientY - r.top) / r.height;
      pointerActive = true;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(function () { pointerActive = false; }, 2600);
    });

    var heroVisible = true;
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      if (heroVisible && !lanternRunning) loop();
    }).observe(hero);

    function loop() {
      if (!heroVisible) { lanternRunning = false; return; }
      lanternRunning = true;
      if (!pointerActive) {
        // Sem mouse por perto, a luz passeia devagar pela mesa
        var t = (performance.now() - start) / 1000;
        tx = 0.6 + Math.sin(t * 0.35) * 0.22;
        ty = 0.42 + Math.sin(t * 0.52 + 1.2) * 0.14;
      }
      renderLantern();
      requestAnimationFrame(loop);
    }
    loop();
  }

  /* ---------- Terminal ---------- */
  var termLines = [
    { p: "whoami", o: "Jean Roberto Pasquini" },
    { p: "cat cargo.txt", o: "Desenvolvedor .NET na Palini Alves" },
    { p: "ls ~/depois-do-expediente", o: "lumineed/  algoritmos/  ia/" },
    { p: "./lumineed --demo", o: "disponível no itch.io" }
  ];
  var termBody = document.getElementById("termBody");

  function addLine(prompt, text, cls) {
    var div = document.createElement("div");
    if (cls) div.className = cls;
    if (prompt) {
      var s = document.createElement("span"); s.className = "prompt"; s.textContent = "$ ";
      div.appendChild(s);
    }
    var t = document.createElement("span"); t.textContent = text;
    div.appendChild(t);
    termBody.appendChild(div);
    return t;
  }
  function addCursor() { var c = document.createElement("span"); c.className = "cursor-blink"; termBody.appendChild(c); }

  if (termBody && getComputedStyle(termBody.parentElement).display !== "none") {
    if (reduced) {
      termLines.forEach(function (l) { addLine(true, l.p); addLine(false, l.o, "out"); });
      addCursor();
    } else {
      var idx = 0;
      var next = function () {
        if (idx >= termLines.length) { addCursor(); return; }
        var line = termLines[idx];
        var span = addLine(true, "");
        var i = 0;
        (function type() {
          span.textContent = line.p.slice(0, i);
          if (i++ < line.p.length) { setTimeout(type, 45); return; }
          setTimeout(function () { addLine(false, line.o, "out"); idx++; setTimeout(next, 420); }, 220);
        })();
      };
      setTimeout(next, 1400);
    }
  }

  /* ---------- Contadores ---------- */
  var nf = new Intl.NumberFormat("pt-BR");
  function countUp(el) {
    var target = parseInt(el.getAttribute("data-count"), 10);
    var suffix = el.getAttribute("data-suffix") || "";
    if (reduced) { el.textContent = nf.format(target) + suffix; return; }
    var t0 = performance.now(), dur = 1400;
    (function step(now) {
      var p = Math.min(1, (now - t0) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = nf.format(Math.round(target * eased)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { countUp(en.target); cio.unobserve(en.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { cio.observe(c); });
  }

  /* ---------- LinkedIn: setas e arrastar ---------- */
  var track = document.getElementById("liTrack");
  function cardStep() {
    var card = track.querySelector(".post");
    return card ? card.getBoundingClientRect().width + 20 : 320;
  }
  document.getElementById("liPrev").addEventListener("click", function () { track.scrollBy({ left: -cardStep(), behavior: reduced ? "auto" : "smooth" }); });
  document.getElementById("liNext").addEventListener("click", function () { track.scrollBy({ left: cardStep(), behavior: reduced ? "auto" : "smooth" }); });

  (function dragScroll() {
    var down = false, moved = false, sx = 0, sl = 0;
    track.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      down = true; moved = false; sx = e.clientX; sl = track.scrollLeft;
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; track.classList.add("is-dragging"); }
      if (moved) track.scrollLeft = sl - dx;
    });
    window.addEventListener("pointerup", function () {
      if (!down) return;
      down = false;
      setTimeout(function () { track.classList.remove("is-dragging"); }, 0);
    });
    track.addEventListener("click", function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
    track.addEventListener("dragstart", function (e) { e.preventDefault(); });
  })();

  /* ---------- Lightbox: trailer e galerias ---------- */
  var lightbox = document.getElementById("lightbox");
  var frame = document.getElementById("lightboxFrame");
  var closeBtn = document.getElementById("lightboxClose");
  var prevBtn = document.getElementById("lightboxPrev");
  var nextBtn = document.getElementById("lightboxNext");
  var countEl = document.getElementById("lightboxCount");
  var captionEl = document.getElementById("lightboxCaption");
  var lastFocus = null;
  var group = [];
  var index = 0;

  function openBox() {
    lastFocus = document.activeElement;
    lightbox.hidden = false;
    document.documentElement.style.overflow = "hidden";
    if (lenis) lenis.stop();
    closeBtn.focus();
  }

  function openTrailer() {
    group = [];
    frame.className = "lightbox-frame";
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/ITyIRCkPgJc?autoplay=1&rel=0" title="Trailer da demo do Lumineed" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    countEl.textContent = "Trailer da demo";
    captionEl.textContent = "";
    prevBtn.hidden = nextBtn.hidden = true;
    openBox();
  }

  function showImage(i) {
    index = (i + group.length) % group.length;
    var btn = group[index];
    var img = btn.querySelector("img");
    frame.className = "lightbox-frame is-image";
    frame.innerHTML = "";
    var big = document.createElement("img");
    big.src = img.currentSrc || img.src;
    big.alt = img.alt;
    if (img.classList.contains("pixel")) big.className = "pixel";
    frame.appendChild(big);
    captionEl.textContent = btn.getAttribute("data-caption") || img.alt;
    countEl.textContent = group.length > 1 ? (index + 1) + " de " + group.length : "";
    prevBtn.hidden = nextBtn.hidden = group.length < 2;
  }

  function openGallery(btn) {
    var name = btn.getAttribute("data-gallery");
    group = Array.prototype.slice.call(document.querySelectorAll('[data-gallery="' + name + '"]'));
    showImage(group.indexOf(btn));
    openBox();
  }

  function closeBox() {
    if (lightbox.hidden) return;
    lightbox.hidden = true;
    frame.innerHTML = "";
    document.documentElement.style.overflow = "";
    if (lenis) lenis.start();
    if (lastFocus) lastFocus.focus();
  }

  document.getElementById("trailerBtn").addEventListener("click", openTrailer);
  document.getElementById("trailerThumb").addEventListener("click", openTrailer);
  document.querySelectorAll("[data-gallery]").forEach(function (btn) {
    btn.addEventListener("click", function () { openGallery(btn); });
  });
  prevBtn.addEventListener("click", function () { showImage(index - 1); });
  nextBtn.addEventListener("click", function () { showImage(index + 1); });
  closeBtn.addEventListener("click", closeBox);
  lightbox.addEventListener("click", function (e) {
    if (e.target === lightbox || e.target === frame) closeBox();
  });
  document.addEventListener("keydown", function (e) {
    if (lightbox.hidden) return;
    if (e.key === "Escape") closeBox();
    if (group.length > 1 && e.key === "ArrowRight") showImage(index + 1);
    if (group.length > 1 && e.key === "ArrowLeft") showImage(index - 1);
    if (e.key === "Tab") {
      // Mantém o foco dentro do lightbox
      var focusables = [closeBtn, prevBtn, nextBtn].filter(function (b) { return !b.hidden; });
      var pos = focusables.indexOf(document.activeElement);
      e.preventDefault();
      focusables[(pos + (e.shiftKey ? -1 : 1) + focusables.length) % focusables.length].focus();
    }
  });

  // Arrastar para o lado no celular troca a imagem
  (function swipe() {
    var sx = null;
    frame.addEventListener("touchstart", function (e) { sx = e.touches[0].clientX; }, { passive: true });
    frame.addEventListener("touchend", function (e) {
      if (sx === null || group.length < 2) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) showImage(index + (dx < 0 ? 1 : -1));
      sx = null;
    });
  })();

  /* ---------- Stack: um item aberto por vez + órbita ---------- */
  var details = Array.prototype.slice.call(document.querySelectorAll("#stackList details"));
  var orbit = document.getElementById("orbit");
  var chips = Array.prototype.slice.call(orbit.querySelectorAll(".chip"));
  var orbitLabel = document.getElementById("orbitLabel");

  function syncOrbit() {
    var open = details.filter(function (d) { return d.open; })[0];
    var tools = open ? open.getAttribute("data-tools").split(" ") : [];
    orbit.classList.toggle("has-active", !!open);
    chips.forEach(function (c) {
      var on = tools.indexOf(c.getAttribute("data-tool")) !== -1;
      c.classList.toggle("is-on", on);
      c.setAttribute("aria-pressed", String(on));
    });
    var text = open ? open.querySelector("summary").textContent : "Ferramentas";
    if (orbitLabel.textContent === text) return;
    orbitLabel.classList.add("is-swapping");
    setTimeout(function () { orbitLabel.textContent = text; orbitLabel.classList.remove("is-swapping"); }, 200);
  }

  details.forEach(function (d) {
    d.addEventListener("toggle", function () {
      if (d.open) details.forEach(function (o) { if (o !== d) o.open = false; });
      syncOrbit();
      if (hasGsap) window.ScrollTrigger.refresh();
    });
  });

  chips.forEach(function (c) {
    c.addEventListener("click", function () {
      var tool = c.getAttribute("data-tool");
      var target = details.filter(function (d) { return d.getAttribute("data-tools").split(" ").indexOf(tool) !== -1; })[0];
      if (target) target.open = true;
    });
  });
  syncOrbit();

  /* ---------- Lumineed: o logo e o fundo seguem o mouse ---------- */
  if (!reduced && finePointer) {
    var lumTitleEl = document.getElementById("lumTitle");
    var lumBgImg = document.querySelector("#lumBg img");
    var stage = document.getElementById("lumStage");
    var mx = 0, my = 0, cx = 0, cy = 0, lumRaf = null;
    stage.addEventListener("pointermove", function (e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      if (!lumRaf) lumRaf = requestAnimationFrame(lumTick);
    });
    function lumTick() {
      cx += (mx - cx) * 0.08;
      cy += (my - cy) * 0.08;
      lumTitleEl.style.translate = (cx * 34).toFixed(1) + "px " + (cy * 24).toFixed(1) + "px";
      lumBgImg.style.translate = (cx * -22).toFixed(1) + "px " + (cy * -14).toFixed(1) + "px";
      lumRaf = (Math.abs(mx - cx) + Math.abs(my - cy) > 0.001) ? requestAnimationFrame(lumTick) : null;
    }
  }

  /* =========================================================
     Animações com GSAP
     ========================================================= */
  if (!hasGsap) return;
  gsap.registerPlugin(ScrollTrigger);

  // Divide o nome em letras para a entrada
  document.querySelectorAll(".hero-name .line").forEach(function (line) {
    var text = line.textContent;
    line.textContent = "";
    text.split("").forEach(function (ch) {
      var s = document.createElement("span");
      s.className = "ch";
      s.textContent = ch;
      line.appendChild(s);
    });
  });

  var mm = gsap.matchMedia();

  mm.add({
    motion: "(prefers-reduced-motion: no-preference)",
    desktop: "(min-width: 901px)"
  }, function (ctx) {
    var c = ctx.conditions;
    if (!c.motion) return;

    // Abertura: o único momento orquestrado da página
    var intro = gsap.timeline({ defaults: { ease: "power4.out" } });
    intro
      .from(".hero-photo", { scale: 1.12, duration: 2.4, ease: "power2.out" }, 0)
      .fromTo(hero, { "--r": "0px" }, { "--r": "300px", duration: 1.8, ease: "power2.out" }, 0.1)
      .from(".hero-name .ch", { yPercent: 110, duration: 1.1, stagger: 0.045 }, 0.25)
      .from(".hero-foot > *", { y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.12 }, 0.9)
      .from(".terminal, .topbar", { autoAlpha: 0, duration: 0.8 }, 1.1);

    // O nome sobe mais devagar que a página ao sair do hero
    gsap.to(".hero-inner", {
      yPercent: -18, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true }
    });

    // Retrato revelado de baixo para cima
    gsap.fromTo("#portrait", { clipPath: "inset(100% 0% 0% 0% round 18px)" }, {
      clipPath: "inset(0% 0% 0% 0% round 18px)", ease: "power2.out",
      scrollTrigger: { trigger: "#sobre", start: "top 80%", end: "top 25%", scrub: 0.6 }
    });

    // Trajetória: trilho horizontal preso na tela (só no desktop)
    if (c.desktop) {
      var trackEl = document.getElementById("trajTrack");
      var distance = function () { return Math.max(0, trackEl.scrollWidth - window.innerWidth + 40); };
      gsap.to(trackEl, {
        x: function () { return -distance(); },
        ease: "none",
        scrollTrigger: {
          trigger: "#trajPin",
          start: "top top",
          end: function () { return "+=" + distance(); },
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true
        }
      });
      gsap.from("#trajTrack li", {
        autoAlpha: 0.25, ease: "none", stagger: 0.1,
        scrollTrigger: { trigger: "#trajPin", start: "top 60%", end: "top top", scrub: true }
      });
    }

    // Lumineed: o painel sobe e o fundo escurece e desfoca
    gsap.fromTo("#lumBg img", { scale: 1.06, filter: "brightness(1) blur(0px)" }, {
      scale: 1.16, filter: "brightness(0.42) blur(7px)", ease: "none",
      scrollTrigger: { trigger: "#lumPanel", start: "top bottom", end: "top 25%", scrub: true }
    });
    gsap.to("#lumTitle", {
      yPercent: -30, autoAlpha: 0, ease: "none",
      scrollTrigger: { trigger: "#lumPanel", start: "top 95%", end: "top 35%", scrub: true }
    });
    gsap.from("#lumPanel", {
      y: 120, ease: "power2.out",
      scrollTrigger: { trigger: "#lumPanel", start: "top bottom", end: "top 40%", scrub: true }
    });

  });

  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
