/* =====================================================================
   Portfolio interactions — 내용 수정은 content.js 에서만 하면 됩니다.
   ===================================================================== */
{
  const DATA = window.PORTFOLIO;
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const T = { flip: 1000, slide: 850, fadeOut: 450 };
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => mqReduce.matches;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  const header = $("#siteHeader");
  const main = $("#main");
  const detail = $("#detail");
  const headerH = () => header.offsetHeight;

  /* ---------- Flatten works ---------- */
  const works = [];
  DATA.categories.forEach((cat, ci) => {
    cat.works.forEach((w, wi) => {
      const isVideo = !!w.video;
      const images = isVideo ? [] : (w.images || []).filter(Boolean);
      works.push({
        ...w, cat, ci, wi, idx: works.length, isVideo, images,
        cover: w.thumb || (isVideo ? w.poster : images[0]) || "",
        heroSrc: isVideo ? w.poster : images[0]
      });
    });
  });

  /* ---------- Render: nav, hero, sections, contact ---------- */
  const navItems = [{ id: "info", title: "INFO" }, ...DATA.categories.map((c) => ({ id: c.id, title: c.title }))];
  $("#navList").innerHTML = navItems.map((n) => `<li><a href="#${esc(n.id)}" data-nav="${esc(n.id)}">${esc(n.title)}</a></li>`).join("");

  const S = DATA.site;
  $("#logo").textContent = S.logo;
  $("#heroKicker").textContent = S.kicker;
  $("#heroDisc").textContent = S.discipline;
  $("#heroYear").textContent = S.year;
  $("#heroName").innerHTML = S.nameLines.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join("");
  $("#heroName").setAttribute("aria-label", S.nameLines.join(" "));
  const heroImg = $("#heroImg");
  heroImg.alt = S.heroAlt || "";
  heroImg.addEventListener("load", () => heroImg.classList.add("is-loaded"), { once: true });
  heroImg.src = S.heroImage;

  $("#works").innerHTML = DATA.categories.map((cat, ci) => {
    const list = works.filter((w) => w.ci === ci);
    return `
    <section class="works-sec" id="${esc(cat.id)}" data-spy="${esc(cat.id)}" aria-labelledby="h-${esc(cat.id)}">
      <header class="sec-head reveal">
        <h2 class="sec-title" id="h-${esc(cat.id)}"><span class="mask"><span>${esc(cat.title)}</span></span></h2>
        <p class="sec-count">${pad(list.length)} ${list.length === 1 ? "WORK" : "WORKS"}</p>
      </header>
      <div class="sec-rule reveal"></div>
      <ul class="grid">
        ${list.map((w, i) => `
        <li class="card reveal" style="--d:${(i % 3) * 0.09}s">
          <button class="card-media" type="button" data-idx="${w.idx}" aria-label="${esc(w.title)}, ${esc(w.year)} — VIEW MORE">
            <img src="${esc(w.cover)}" alt="" loading="lazy" decoding="async">
            <span class="card-ov" aria-hidden="true"><span class="card-vm">VIEW MORE</span></span>
          </button>
          <p class="card-cap"><span>${esc(w.title)}</span><span>${esc(w.year)}</span></p>
        </li>`).join("")}
      </ul>
    </section>`;
  }).join("");

  const C = DATA.contact;
  $("#contactTitle .mask > span").textContent = C.title;
  $("#contactIntro").textContent = C.intro;
  $("#contactLinks").innerHTML = C.links.map((l, i) => `
    <li class="reveal" style="--d:${i * 0.08}s"><span class="k">${esc(l.label)}</span>
      <a class="u-line" href="${esc(l.href)}" target="${l.href.startsWith("mailto:") ? "_self" : "_blank"}" rel="noopener">${esc(l.text)}</a></li>`).join("");
  $("#footerText").textContent = C.footer;

  /* ---------- Intro motion ---------- */
  try { history.scrollRestoration = "manual"; } catch (e) {}
  window.scrollTo(0, 0);
  const startIntro = () => requestAnimationFrame(() => document.body.classList.add("is-loaded"));
  (document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, wait(600)]) : Promise.resolve()).then(startIntro);

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* ---------- Smooth scroll ---------- */
  let scrollAnim = null;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  function smoothScrollTo(y) {
    cancelAnimationFrame(scrollAnim);
    const start = window.scrollY, dist = y - start;
    if (reduced() || Math.abs(dist) < 2) { window.scrollTo(0, y); return; }
    const dur = Math.min(1400, Math.max(700, Math.abs(dist) * 0.35));
    const t0 = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, start + dist * easeOut(t));
      if (t < 1) scrollAnim = requestAnimationFrame(step);
    };
    scrollAnim = requestAnimationFrame(step);
  }
  ["wheel", "touchstart", "keydown"].forEach((ev) => window.addEventListener(ev, () => cancelAnimationFrame(scrollAnim), { passive: true }));
  const sectionTop = (id) => {
    const el = document.getElementById(id);
    if (!el || id === "info") return 0;
    return el.getBoundingClientRect().top + window.scrollY - headerH() + 1;
  };
  function goSection(id) {
    smoothScrollTo(sectionTop(id));
    try { history.replaceState(null, "", "#" + id); } catch (e) {}
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-nav]");
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.nav;
    if (state.open) closeDetail({ quick: true }).then(() => goSection(id));
    else goSection(id);
  });
  $("#scrollCue").addEventListener("click", (e) => { e.preventDefault(); goSection(DATA.categories[0].id); });
  $("#toTop").addEventListener("click", () => goSection("info"));

  /* ---------- Scroll spy + header line ---------- */
  const spyLinks = $$(".nav a");
  const spySections = $$("[data-spy]");
  function setActive(id) {
    spyLinks.forEach((a) => {
      const on = a.dataset.nav === id;
      a.classList.toggle("is-active", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
  }
  let spyTick = false;
  function spy() {
    spyTick = false;
    header.classList.toggle("is-scrolled", window.scrollY > 8 || state.open);
    if (state.open) return;
    const line = headerH() + window.innerHeight * 0.35;
    let cur = "info";
    spySections.forEach((s) => { if (s.getBoundingClientRect().top <= line) cur = s.dataset.spy; });
    // at the very bottom (contact), keep the last category highlighted
    setActive(cur);
  }
  window.addEventListener("scroll", () => { if (!spyTick) { spyTick = true; requestAnimationFrame(spy); } }, { passive: true });
  window.addEventListener("resize", spy);

  /* =====================================================================
     Detail view (shared-element / FLIP transition)
     ===================================================================== */
  const state = { open: false, busy: false, cur: -1, scrollY: 0, g: null, player: null };
  const ratioCache = new Map();

  function loadRatio(src) {
    if (ratioCache.has(src)) return Promise.resolve(ratioCache.get(src));
    return new Promise((resolve) => {
      const img = new Image();
      const done = () => {
        const r = img.naturalWidth && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 4 / 3;
        ratioCache.set(src, r); resolve(r);
      };
      img.onload = done; img.onerror = done; img.src = src;
      setTimeout(done, 2500);
    });
  }
  const workRatio = (w) => (w.isVideo ? Promise.resolve(w.ratio || 16 / 9) : loadRatio(w.heroSrc));

  const icon = {
    left: `<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M21 7H1.5M7 1L1 7l6 6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    right: `<svg width="22" height="14" viewBox="0 0 22 14" aria-hidden="true"><path d="M1 7h19.5M15 1l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    gPrev: `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M18 3L7 14l11 11" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    gNext: `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M10 3l11 11-11 11" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    play: `<svg class="i-play" viewBox="0 0 44 44" aria-hidden="true"><path d="M14 9.5v25L34 22z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
    pause: `<svg class="i-pause" viewBox="0 0 44 44" aria-hidden="true"><path d="M16 10v24M28 10v24" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
    sound: `<svg class="i-sound" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M13 7.2a4 4 0 010 5.6M15.2 5a7 7 0 010 10" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    muted: `<svg class="i-muted" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M13 8l4 4M17 8l-4 4" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    full: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`
  };

  function detailHTML(w, ratio) {
    const total = works.length;
    const prev = works[(w.idx - 1 + total) % total];
    const next = works[(w.idx + 1) % total];
    const catList = works.filter((x) => x.ci === w.ci);
    const multi = w.images.length > 1;
    const media = w.isVideo ? `
      <div class="d-frame vp" id="dFrame">
        <video preload="metadata" playsinline poster="${esc(w.poster)}" src="${esc(w.video)}"></video>
        <div class="vp-shade vp-ui"></div>
        <button class="vp-center vp-ui" type="button" aria-label="재생">${icon.play}${icon.pause}</button>
        <div class="vp-bottom vp-ui">
          <div class="vp-bar" role="slider" tabindex="0" aria-label="재생 위치" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
            <div class="vp-track"><div class="vp-buf"></div><div class="vp-fill"></div><div class="vp-knob"></div></div>
          </div>
          <div class="vp-row">
            <span class="vp-time"><span class="vp-cur">00:00</span> / <span class="vp-dur">00:00</span></span>
            <span class="vp-btns">
              <button type="button" class="vp-mute" aria-label="음소거">${icon.sound}${icon.muted}</button>
              <button type="button" class="vp-fs" aria-label="전체 화면">${icon.full}</button>
            </span>
          </div>
        </div>
      </div>` : `
      <div class="d-frame${multi ? " is-gallery" : ""}" id="dFrame" ${multi ? `tabindex="0" role="button" aria-label="이미지 갤러리 — 클릭하여 탐색"` : ""}>
        ${w.images.map((src, i) => `<img class="slide${i === 0 ? " is-current" : ""}" src="${esc(src)}" alt="${esc(w.title)} ${i + 1}" ${i > 1 ? 'loading="lazy"' : ""} draggable="false">`).join("")}
        ${multi ? `<span class="explore" aria-hidden="true"><span>CLICK TO EXPLORE</span></span>` : ""}
      </div>
      ${multi ? `<button class="g-arrow g-prev" type="button" aria-label="이전 이미지" tabindex="-1">${icon.gPrev}</button>
                 <button class="g-arrow g-next" type="button" aria-label="다음 이미지" tabindex="-1">${icon.gNext}</button>` : ""}`;

    return `
    <div class="d-inner">
      <div class="d-top">
        <button class="back fx" type="button" id="backBtn">${icon.left}<span>BACK TO WORKS</span></button>
        <span class="d-crumb fx">${esc(w.cat.title)} — ${pad(w.wi + 1)} / ${pad(catList.length)}</span>
      </div>
      <div class="d-stage" id="dStage">
        <div class="d-media" style="--r:${ratio}">${media}</div>
        <div class="d-count" aria-live="polite">${multi ? `<span class="cur">01</span><span class="sep">/</span><span>${pad(w.images.length)}</span>` : ""}</div>
      </div>
      <div class="d-info">
        <div class="d-left">
          <h2 class="d-title"><span class="mask"><span>${esc(w.title)}</span></span></h2>
          <dl class="d-meta fx" style="--d:.2s">
            <dt>CATEGORY</dt><dd>${esc(w.cat.title)}</dd>
            <dt>YEAR</dt><dd>${esc(w.year)}</dd>
          </dl>
        </div>
        <div class="d-right">
          <p class="d-over-h fx" style="--d:.28s">PROJECT OVERVIEW</p>
          <p class="d-over fx" style="--d:.36s">${esc(w.overview)}</p>
          ${w.details && w.details.length ? `<dl class="d-details fx" style="--d:.46s">${w.details.map(([k, v]) => `<dt>${esc(String(k).toUpperCase())}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
        </div>
      </div>
      <nav class="d-pager fx" style="--d:.55s" aria-label="Project navigation">
        <button type="button" class="pn-prev" data-go="${prev.idx}"><span class="k">${icon.left}PREVIOUS PROJECT</span><span class="t u-line">${esc(prev.title)}</span></button>
        <button type="button" class="pn-next" data-go="${next.idx}"><span class="k">NEXT PROJECT${icon.right}</span><span class="t u-line">${esc(next.title)}</span></button>
      </nav>
    </div>`;
  }

  function mountDetail(w, ratio) {
    detail.innerHTML = detailHTML(w, ratio);
    detail.scrollTop = 0;
    $("#backBtn", detail).addEventListener("click", () => closeDetail());
    $$("[data-go]", detail).forEach((b) => b.addEventListener("click", () => switchProject(+b.dataset.go)));
    state.g = null; state.player = null;
    if (w.isVideo) state.player = setupPlayer($("#dFrame", detail));
    else setupGallery(w);
    setActive(w.cat.id);
  }

  /* clone for the FLIP flight */
  function makeClone(rect, fromSrc, toSrc, { zoom = false, overlay = false } = {}) {
    const el = document.createElement("div");
    el.className = "flip-clone";
    Object.assign(el.style, { left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px" });
    const a = document.createElement("img"); a.src = fromSrc; a.alt = "";
    if (zoom) a.style.transform = "scale(1.04)";
    el.appendChild(a);
    let b = null;
    if (toSrc && toSrc !== fromSrc) { b = document.createElement("img"); b.src = toSrc; b.alt = ""; b.style.opacity = 0; el.appendChild(b); }
    let ov = null;
    if (overlay) { ov = document.createElement("div"); ov.className = "ov"; el.appendChild(ov); }
    document.body.appendChild(el);
    return { el, a, b, ov };
  }
  const box = (r) => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  function fly(c, from, to, delay = 0) {
    const opts = { duration: T.flip, easing: EASE, delay, fill: "both" };
    const anims = [c.el.animate([box(from), box(to)], opts)];
    if (c.a.style.transform) anims.push(c.a.animate([{ transform: "scale(1.04)" }, { transform: "scale(1)" }], opts));
    if (c.b) anims.push(c.b.animate([{ opacity: 0 }, { opacity: 1 }], { ...opts, duration: T.flip * 0.7, delay: delay + T.flip * 0.15 }));
    if (c.ov) anims.push(c.ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 400, easing: EASE, delay, fill: "both" }));
    return Promise.all(anims.map((a) => a.finished.catch(() => {})));
  }

  function showDetailContent() {
    requestAnimationFrame(() => detail.classList.add("is-shown"));
  }

  async function openDetail(idx, trigger) {
    if (state.busy || state.open) return;
    state.busy = true;
    const w = works[idx];
    state.cur = idx; state.scrollY = window.scrollY; state.trigger = trigger;
    cancelAnimationFrame(scrollAnim);

    const hovered = trigger.matches(":hover");
    const from = trigger.getBoundingClientRect();
    const ratio = await workRatio(w);

    document.documentElement.classList.add("detail-open");
    mountDetail(w, ratio);
    detail.classList.add("is-open");
    state.open = true;
    header.classList.add("is-scrolled");
    main.inert = true;
    main.classList.add("is-hidden");

    const frame = $("#dFrame", detail);
    if (reduced()) {
      frame.classList.add("is-ready");
      showDetailContent();
      state.busy = false; focusBack(); return;
    }
    const to = frame.getBoundingClientRect();
    const clone = makeClone(from, w.cover, w.heroSrc, { zoom: hovered, overlay: hovered });
    trigger.classList.add("is-ghost");
    await fly(clone, from, to, 120);
    frame.classList.add("is-ready");
    await nextFrame();
    clone.el.remove();
    trigger.classList.remove("is-ghost");
    showDetailContent();
    state.busy = false;
    focusBack();
  }
  const focusBack = () => { const b = $("#backBtn", detail); if (b) b.focus({ preventScroll: true }); };

  /* rect of the image as it is actually drawn inside the frame (object-fit: contain) */
  function visibleMediaRect(frame, w) {
    const fr = frame.getBoundingClientRect();
    if (w.isVideo) return { rect: fr, src: w.poster };
    const cur = $(".slide.is-current", frame) || $(".slide", frame);
    const nr = cur && cur.naturalWidth ? cur.naturalWidth / cur.naturalHeight : fr.width / fr.height;
    let width = fr.width, height = fr.width / nr;
    if (height > fr.height) { height = fr.height; width = height * nr; }
    return {
      rect: { left: fr.left + (fr.width - width) / 2, top: fr.top + (fr.height - height) / 2, width, height },
      src: cur ? cur.getAttribute("src") : w.cover
    };
  }

  async function closeDetail({ quick = false } = {}) {
    if (!state.open || state.busy) return;
    state.busy = true;
    const w = works[state.cur];
    if (state.player) state.player.stop();
    if (state.g) state.g.setExplore(false);

    const frame = $("#dFrame", detail);
    const { rect: from, src } = visibleMediaRect(frame, w);

    // restore list underneath at the exact previous scroll position
    document.documentElement.classList.remove("detail-open");
    window.scrollTo(0, state.scrollY);
    main.inert = false;

    const card = $(`.card-media[data-idx="${w.idx}"]`);
    const to = card ? card.getBoundingClientRect() : null;
    const visible = to && to.bottom > headerH() && to.top < window.innerHeight;

    detail.classList.remove("is-shown");
    detail.classList.add("is-leaving");

    if (quick || reduced() || !visible) {
      detail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced() ? 1 : 500, easing: EASE, fill: "forwards" });
      main.classList.remove("is-hidden");
      await wait(reduced() ? 0 : 500);
    } else {
      const clone = makeClone(from, src, w.cover);
      frame.style.visibility = "hidden";
      card.classList.add("is-ghost");
      main.style.transitionDelay = ".25s";
      main.classList.remove("is-hidden");
      await fly(clone, from, to);
      card.classList.remove("is-ghost");
      clone.el.remove();
      main.style.transitionDelay = "";
    }
    detail.getAnimations().forEach((a) => a.cancel());
    detail.classList.remove("is-open", "is-leaving", "is-shown");
    detail.innerHTML = "";
    state.open = false; state.g = null; state.player = null; state.busy = false;
    spy();
    if (card && !quick) card.focus({ preventScroll: true });
  }

  async function switchProject(idx) {
    if (state.busy || idx === state.cur) return;
    state.busy = true;
    if (state.player) state.player.stop();
    const w = works[idx];
    detail.classList.add("is-switching");
    const [ratio] = await Promise.all([workRatio(w), wait(reduced() ? 0 : T.fadeOut)]);
    detail.classList.remove("is-shown");
    state.cur = idx;
    mountDetail(w, ratio);
    detail.classList.remove("is-switching");
    const frame = $("#dFrame", detail);
    frame.classList.add("is-ready", "is-enter");
    await nextFrame();
    detail.classList.add("is-shown");
    state.busy = false;
    focusBack();
  }

  document.addEventListener("click", (e) => {
    const t = e.target.closest(".card-media");
    if (t) openDetail(+t.dataset.idx, t);
  });

  /* ---------- Gallery ---------- */
  function setupGallery(w) {
    const frame = $("#dFrame", detail);
    const stage = $("#dStage", detail);
    const slides = $$(".slide", frame);
    const n = slides.length;
    if (n < 2) return;
    const curEl = $(".d-count .cur", detail);
    const prevBtn = $(".g-prev", detail), nextBtn = $(".g-next", detail);
    let i = 0, exploring = false, running = [];

    function setExplore(on) {
      exploring = on;
      frame.classList.toggle("is-exploring", on);
      stage.classList.toggle("is-exploring-wrap", on);
      $(".d-media", detail).classList.toggle("is-exploring", on);
      [prevBtn, nextBtn].forEach((b) => (b.tabIndex = on ? 0 : -1));
      frame.setAttribute("aria-label", on ? "이미지 갤러리 — 클릭하여 닫기" : "이미지 갤러리 — 클릭하여 탐색");
    }
    function go(dir) {
      if (!exploring) setExplore(true);
      running.forEach((a) => a.finish());
      const a = slides[i];
      i = (i + dir + n) % n;
      const b = slides[i];
      a.classList.remove("is-current"); b.classList.add("is-current");
      curEl.textContent = pad(i + 1);
      if (reduced()) return;
      const o = { duration: T.slide, easing: EASE };
      running = [
        a.animate([{ opacity: 1, transform: "translateX(0)" }, { opacity: 0, transform: `translateX(${-dir * 7}%)` }], o),
        b.animate([{ opacity: 0, transform: `translateX(${dir * 7}%)` }, { opacity: 1, transform: "translateX(0)" }], o)
      ];
      // preload the following image
      const nx = slides[(i + dir + n) % n]; if (nx.loading === "lazy") nx.loading = "eager";
    }

    let swiped = false, sx = 0, sy = 0, tracking = false;
    frame.addEventListener("click", () => { if (swiped) { swiped = false; return; } setExplore(!exploring); });
    frame.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setExplore(!exploring); } });
    prevBtn.addEventListener("click", (e) => { e.stopPropagation(); go(-1); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); go(1); });
    frame.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; tracking = true; sx = e.clientX; sy = e.clientY; });
    frame.addEventListener("pointerup", (e) => {
      if (!tracking) return; tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; go(dx < 0 ? 1 : -1); setTimeout(() => (swiped = false), 400); }
    });
    frame.addEventListener("pointercancel", () => (tracking = false));
    state.g = { go, setExplore, get exploring() { return exploring; } };
  }

  /* ---------- Video player ---------- */
  function setupPlayer(root) {
    const v = $("video", root);
    const center = $(".vp-center", root), bar = $(".vp-bar", root);
    const fill = $(".vp-fill", root), knob = $(".vp-knob", root), buf = $(".vp-buf", root);
    const tCur = $(".vp-cur", root), tDur = $(".vp-dur", root);
    const muteBtn = $(".vp-mute", root), fsBtn = $(".vp-fs", root);
    const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
    let idleT = 0, raf = 0, dragging = false;

    const dur = () => (isFinite(v.duration) ? v.duration : 0);
    function paint() {
      const d = dur(), p = d ? v.currentTime / d : 0;
      fill.style.width = p * 100 + "%"; knob.style.left = p * 100 + "%";
      tCur.textContent = fmt(v.currentTime);
      bar.setAttribute("aria-valuenow", Math.round(p * 100));
      bar.setAttribute("aria-valuetext", `${fmt(v.currentTime)} / ${fmt(d)}`);
    }
    const loop = () => { paint(); if (!v.paused) raf = requestAnimationFrame(loop); };
    const toggle = () => { if (v.paused || v.ended) v.play().catch(() => {}); else v.pause(); };

    v.addEventListener("loadedmetadata", () => { tDur.textContent = fmt(dur()); paint(); });
    v.addEventListener("durationchange", () => (tDur.textContent = fmt(dur())));
    v.addEventListener("timeupdate", () => { if (!dragging) paint(); });
    v.addEventListener("progress", () => { try { if (v.buffered.length && dur()) buf.style.width = (v.buffered.end(v.buffered.length - 1) / dur()) * 100 + "%"; } catch (e) {} });
    v.addEventListener("play", () => { root.classList.add("is-playing"); center.setAttribute("aria-label", "일시정지"); cancelAnimationFrame(raf); loop(); wake(); });
    v.addEventListener("pause", () => { root.classList.remove("is-playing", "is-idle"); center.setAttribute("aria-label", "재생"); clearTimeout(idleT); paint(); });
    v.addEventListener("ended", () => { root.classList.remove("is-playing", "is-idle"); });
    v.addEventListener("volumechange", () => { root.classList.toggle("is-muted", v.muted); muteBtn.setAttribute("aria-label", v.muted ? "음소거 해제" : "음소거"); });

    center.addEventListener("click", (e) => { e.stopPropagation(); toggle(); });
    v.addEventListener("click", toggle);
    muteBtn.addEventListener("click", () => (v.muted = !v.muted));
    fsBtn.addEventListener("click", () => {
      const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
      if (fsEl) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (root.requestFullscreen) root.requestFullscreen().catch(() => {});
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
      else if (v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    });

    // idle auto-hide while playing
    function wake() {
      root.classList.remove("is-idle");
      clearTimeout(idleT);
      if (!v.paused) idleT = setTimeout(() => { if (!v.paused && !dragging) root.classList.add("is-idle"); }, 2200);
    }
    root.addEventListener("pointermove", wake);
    root.addEventListener("pointerenter", wake);
    root.addEventListener("pointerleave", () => { if (!v.paused && !dragging) { clearTimeout(idleT); idleT = setTimeout(() => root.classList.add("is-idle"), 700); } });
    root.addEventListener("focusin", wake);
    root.addEventListener("touchstart", wake, { passive: true });

    // seek: click + drag
    function seekAt(x) {
      const r = bar.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (x - r.left) / r.width));
      if (dur()) v.currentTime = p * dur();
      fill.style.width = p * 100 + "%"; knob.style.left = p * 100 + "%";
      tCur.textContent = fmt(p * dur());
    }
    bar.addEventListener("pointerdown", (e) => { dragging = true; bar.classList.add("is-drag"); bar.setPointerCapture(e.pointerId); seekAt(e.clientX); e.stopPropagation(); });
    bar.addEventListener("pointermove", (e) => { if (dragging) seekAt(e.clientX); });
    const endDrag = () => { if (!dragging) return; dragging = false; bar.classList.remove("is-drag"); wake(); };
    bar.addEventListener("pointerup", endDrag);
    bar.addEventListener("pointercancel", endDrag);
    bar.addEventListener("click", (e) => e.stopPropagation());
    bar.addEventListener("keydown", (e) => {
      const d = dur(); if (!d) return;
      if (e.key === "ArrowRight") v.currentTime = Math.min(d, v.currentTime + 5);
      else if (e.key === "ArrowLeft") v.currentTime = Math.max(0, v.currentTime - 5);
      else if (e.key === "Home") v.currentTime = 0;
      else if (e.key === "End") v.currentTime = d;
      else return;
      e.preventDefault(); e.stopPropagation(); paint(); wake();
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === " " && e.target.closest(".vp-bar")) { e.preventDefault(); toggle(); }
    });

    return {
      stop() {
        v.pause(); cancelAnimationFrame(raf); clearTimeout(idleT);
        const fsEl = document.fullscreenElement || document.webkitFullscreenElement;
        if (fsEl && root.contains(fsEl) || fsEl === root) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      }
    };
  }

  /* ---------- Keyboard ---------- */
  document.addEventListener("keydown", (e) => {
    if (!state.open) return;
    if (e.target.closest && e.target.closest(".vp")) { if (e.key === "Escape") closeDetail(); return; }
    if (e.key === "Escape") {
      if (state.g && state.g.exploring) state.g.setExplore(false);
      else closeDetail();
    } else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && state.g) {
      e.preventDefault();
      state.g.go(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  // keep the page and the video quiet when the tab is hidden
  document.addEventListener("visibilitychange", () => { if (document.hidden && state.player) state.player.stop(); });

  spy();
}
