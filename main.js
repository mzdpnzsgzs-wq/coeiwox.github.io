/* =====================================================================
   Portfolio interactions — 내용 수정은 content.js 에서만 하면 됩니다.

   구조
   · 상단 메뉴: WORK / ABOUT / CONTACT (고정 헤더 + 스크롤 위치 표시)
   · WORK: ALL + 카테고리 필터, 반응형 그리드 (3 / 2 / 1열)
   · 상세: 목록 위에 겹쳐 열리는 레이어. 목록의 필터·스크롤 상태는 그대로 유지되며
           이전/다음 이동은 현재 필터 안에서만 순환합니다.
   · 주소: #project/작업명 — 새로고침·공유·브라우저 뒤로 가기를 지원합니다.
   ===================================================================== */
{
  const DATA = window.PORTFOLIO;
  const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";
  const T = { flip: 720, slide: 650, fadeOut: 300, filter: 200 };
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => mqReduce.matches;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const pad = (n) => String(n).padStart(2, "0");
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const nextFrame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const titleCase = (s) => String(s).toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
  const slugify = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9가-힣\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-") || "project";

  const header = $("#siteHeader");
  const main = $("#main");
  const detail = $("#detail");
  const workSec = $("#work");
  const workBar = $("#workBar");
  const grid = $("#grid");
  const headerH = () => header.offsetHeight;
  const barH = () => workBar.offsetHeight;

  /* ---------- Placeholder mode (검은 화면 + 흰 X) ---------- */
  const PH_MODE = !!(DATA.site && DATA.site.placeholder);
  const PH = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">' +
    '<rect width="100" height="100" fill="#000"/>' +
    '<text x="50" y="50" fill="#fff" font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="14" font-weight="300" text-anchor="middle" dominant-baseline="central">X</text></svg>');
  if (PH_MODE) document.documentElement.classList.add("ph");

  /* ---------- Flatten works ---------- */
  const works = [];
  const usedSlugs = new Set();
  DATA.categories.forEach((cat, ci) => {
    cat.works.forEach((w, wi) => {
      const isVideo = !!w.video;
      const images = isVideo ? [] : (w.images || []).filter(Boolean);
      let slug = slugify(w.slug || w.title);
      if (usedSlugs.has(slug)) slug += "-" + (works.length + 1);
      usedSlugs.add(slug);
      const item = {
        ...w, cat, ci, wi, idx: works.length, isVideo, images, slug,
        cover: w.thumb || (isVideo ? w.poster : images[0]) || "",
        heroSrc: isVideo ? w.poster : images[0],
        ratioSrc: isVideo ? w.poster : images[0]      // 상세 화면 비율은 원본 이미지 기준 유지
      };
      if (PH_MODE) {
        item.images = images.map(() => PH);
        item.cover = item.heroSrc = PH;
        if (isVideo) item.poster = PH;
      }
      works.push(item);
    });
  });
  const bySlug = new Map(works.map((w) => [w.slug, w]));
  const catIds = DATA.categories.map((c) => c.id);

  /* ---------- Render: nav ---------- */
  const A = DATA.about || {};
  const C = DATA.contact;
  /* 사이드 메뉴 항목: 섹션(WORK / ABOUT / CONTACT) + WORK 아래 카테고리 */
  const sideItems = [
    { key: "work", title: "WORK", level: 0, nav: "work" },
    ...DATA.categories.map((c) => ({ key: "cat:" + c.id, title: c.title, level: 1, filter: c.id })),
    { key: "about", title: A.title || "ABOUT", level: 0, nav: "about" },
    { key: "contact", title: C.title || "CONTACT", level: 0, nav: "contact" }
  ];
  $("#sideList").innerHTML = sideItems.map((it) => `
    <li class="lv${it.level}"><a href="#${it.nav || "work"}" data-key="${esc(it.key)}" ${it.nav ? `data-nav="${esc(it.nav)}"` : `data-side-filter="${esc(it.filter)}"`}>${esc(it.title)}</a></li>`).join("");
  $("#sideRail").innerHTML = sideItems.map((it) => `<span class="tick lv${it.level}" data-key="${esc(it.key)}"></span>`).join("");

  /* ---------- Render: hero (기존 그대로) ---------- */
  const S = DATA.site;
  $("#logo").textContent = S.logo;
  $("#heroKicker").textContent = S.kicker;
  $("#heroDisc").textContent = S.discipline;
  $("#heroYear").textContent = S.year;
  $("#heroName").innerHTML = S.nameLines.map((l) => `<span class="line"><span>${esc(l)}</span></span>`).join("");
  $("#heroName").setAttribute("aria-label", S.nameLines.join(" "));
  const heroImg = $("#heroImg");
  heroImg.alt = S.heroAlt || "";
  // 메인 비주얼: 타이틀 전체를 채우는 이미지 + 글자 쪽으로 갈수록 강해지는 블러 레이어
  // (b: 블러 세기, m0~m1: 블러가 유지되다 사라지는 구간 — 데스크톱은 왼쪽→오른쪽, 모바일은 위→아래)
  const BLUR_LAYERS = [
    { b: "4px",  m0: "38%", m1: "70%" },
    { b: "12px", m0: "28%", m1: "56%" },
    { b: "24px", m0: "16%", m1: "42%" }
  ];
  const HERO_BLACK = "data:image/svg+xml," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#000"/></svg>');
  const heroSrc = PH_MODE ? HERO_BLACK : S.heroImage;   // 자리표시 모드에서는 검은 이미지
  const heroLayers = [heroImg, ...BLUR_LAYERS.map((l) => {
    const im = document.createElement("img");
    im.className = "hero-blur"; im.alt = ""; im.setAttribute("aria-hidden", "true");
    im.style.cssText = `--b:${l.b};--m0:${l.m0};--m1:${l.m1}`;
    heroImg.parentNode.appendChild(im);
    return im;
  })];
  heroImg.addEventListener("load", () => heroLayers.forEach((im) => im.classList.add("is-loaded")), { once: true });
  const veil = document.createElement("div");
  veil.className = "hero-veil"; veil.setAttribute("aria-hidden", "true");
  heroImg.parentNode.appendChild(veil);
  heroLayers.forEach((im) => { im.src = heroSrc; });

  /* ---------- Render: filters + grid ---------- */
  const filters = [{ id: "all", title: "ALL", n: works.length },
    ...DATA.categories.map((c) => ({ id: c.id, title: c.title, n: c.works.length }))];
  $("#filterList").innerHTML = filters.map((f) => `
    <li><button class="filter wt" type="button" data-filter="${esc(f.id)}" data-label="${esc(f.title)}" aria-pressed="false">
      <span>${esc(f.title)}</span></button></li>`).join("");

  grid.innerHTML = works.map((w) => `
    <li class="card reveal" data-cat="${esc(w.cat.id)}" data-idx="${w.idx}">
      <a class="card-link" href="#project/${esc(w.slug)}" data-idx="${w.idx}">
        <span class="card-media"><img src="${esc(w.cover)}" alt="${esc(w.title)}" loading="lazy" decoding="async"></span>
        <span class="card-cap">
          <span class="card-no">${pad(w.idx + 1)}</span>
          <span class="card-title"><span class="u-line">${esc(w.title)}</span></span>
          <span class="card-cat">${esc(w.cat.title)}<i aria-hidden="true">—</i>${esc(w.year)}</span>
        </span>
      </a>
    </li>`).join("");
  const cards = $$(".card", grid);

  /* ---------- Render: about ---------- */
  const detailVals = (key) => works.flatMap((w) => (w.details || [])
    .filter(([k]) => String(k).toLowerCase() === key)
    .flatMap(([, v]) => String(v).split(",").map((s) => s.trim())));
  const uniq = (arr) => [...new Set(arr.filter(Boolean))];
  $("#aboutTitle .mask > span").textContent = A.title || "ABOUT";
  $("#aboutStatement").textContent = A.statement || "";
  const disciplines = A.disciplines || DATA.categories.map((c) => [titleCase(c.title), pad(c.works.length)]);
  const tools = A.tools || uniq(detailVals("tools"));
  const listHTML = (items) => `<ul>${items.map((it) => Array.isArray(it)
    ? `<li><span>${esc(it[0])}</span><span>${esc(it[1])}</span></li>`
    : `<li><span>${esc(it)}</span></li>`).join("")}</ul>`;
  const aboutRows = [
    ["DISCIPLINES", listHTML(disciplines)],
    ...(tools.length ? [["TOOLS", esc(tools.join(", "))]] : []),
    ...(A.rows || []).map(([k, v]) => [String(k).toUpperCase(), esc(v)])
  ];
  $("#aboutFacts").innerHTML = aboutRows.map(([k, v], i) =>
    `<div class="row reveal-up reveal" style="--d:${i * 0.08}s"><dt>${esc(k)}</dt><dd>${v}</dd></div>`).join("");

  /* ---------- Render: contact (기존 그대로) ---------- */
  $("#contactTitle .mask > span").textContent = C.title;
  $("#contactIntro").textContent = C.intro;
  $("#contactLinks").innerHTML = C.links.map((l, i) => `
    <li class="reveal" style="--d:${i * 0.08}s"><span class="k">${esc(l.label)}</span>
      <a class="u-line" href="${esc(l.href)}" target="${l.href.startsWith("mailto:") ? "_self" : "_blank"}" rel="noopener">${esc(l.text)}</a></li>`).join("");
  $("#footerText").textContent = C.footer;

  /* ---------- Intro motion ---------- */
  try { history.scrollRestoration = "manual"; } catch (e) {}
  const startIntro = () => requestAnimationFrame(() => document.body.classList.add("is-loaded"));
  const fontsReady = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, wait(600)]) : Promise.resolve();
  fontsReady.then(startIntro);

  /* ---------- Reveal on scroll ---------- */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("is-in"); revealIO.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.08 });
  $$(".reveal").forEach((el) => revealIO.observe(el));

  /* ---------- Smooth scroll (짧게) ---------- */
  let scrollAnim = null;
  const easeOut = (t) => 1 - Math.pow(1 - t, 4);
  function smoothScrollTo(y) {
    cancelAnimationFrame(scrollAnim);
    y = Math.max(0, Math.min(y, document.documentElement.scrollHeight - window.innerHeight));
    const start = window.scrollY, dist = y - start;
    if (reduced() || Math.abs(dist) < 2) { window.scrollTo(0, y); return; }
    const dur = Math.min(900, Math.max(450, Math.abs(dist) * 0.25));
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
    if (!el || id === "top") return 0;
    // WORK: 필터 바가 헤더 바로 아래에 붙는 위치
    // ABOUT / CONTACT: 섹션 제목 위에 적당한 여백만 남기고 이동
    const padTop = parseFloat(getComputedStyle(el).paddingTop);
    const extra = id === "work" ? padTop : Math.max(0, padTop - Math.min(64, window.innerHeight * 0.07));
    return el.getBoundingClientRect().top + window.scrollY - headerH() + extra;
  };
  function goSection(id, { instant = false } = {}) {
    const y = sectionTop(id);
    if (instant) window.scrollTo(0, y); else smoothScrollTo(y);
    try { history.replaceState(null, "", id === "top" ? location.pathname + location.search : "#" + id); } catch (e) {}
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest("[data-nav]");
    if (!a) return;
    e.preventDefault();
    const id = a.dataset.nav;
    if (state.open) closeDetail({ quick: true }).then(() => goSection(id));
    else goSection(id);
  });
  $("#exploreBtn").addEventListener("click", (e) => { e.preventDefault(); goSection("work"); });

  /* ---------- Side menu ---------- */
  const sideNav = $("#sideNav");
  const sideRail = $("#sideRail");
  const setSideOpen = (on) => { sideNav.classList.toggle("is-open", on); sideRail.setAttribute("aria-expanded", String(on)); };
  // 터치 기기: 선을 탭하면 열고 닫음 (마우스는 CSS hover 로 열림)
  sideRail.addEventListener("click", () => setSideOpen(!sideNav.classList.contains("is-open")));
  document.addEventListener("click", (e) => { if (!e.target.closest("#sideNav")) setSideOpen(false); });
  sideNav.addEventListener("click", (e) => {
    const a = e.target.closest("[data-side-filter], [data-nav]");
    if (!a) return;
    setSideOpen(false);
    a.blur();
    if (!a.dataset.sideFilter) return;          // 섹션 링크는 아래 [data-nav] 핸들러가 처리
    e.preventDefault();
    const go = async () => { await setFilter(a.dataset.sideFilter); goSection("work"); };
    if (state.open) closeDetail({ quick: true }).then(go); else go();
  });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !state.open) setSideOpen(false); });
  $("#toTop").addEventListener("click", () => goSection("top"));

  /* ---------- Filter ---------- */
  const FILTER_KEY = "portfolio:filter";
  let filter = "all";
  let list = works.slice();               // 현재 필터에 보이는 작업물 (이전/다음 순서 기준)
  const filterTitle = (id) => (id === "all" ? "ALL PROJECTS" : (DATA.categories.find((c) => c.id === id) || {}).title);

  function renderFilterState() {
    $$(".filter").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    $("#workCount").textContent = `${pad(list.length)} ${list.length === 1 ? "PROJECT" : "PROJECTS"}`;
  }
  function layoutCards() {
    let n = 0;
    cards.forEach((li) => {
      const on = filter === "all" || li.dataset.cat === filter;
      li.hidden = !on;
      if (on) {
        li.style.setProperty("--d", `${(n % 3) * 0.06}s`);
        $(".card-no", li).textContent = pad(n + 1);
        n++;
      }
    });
  }
  const isBarStuck = () => workBar.getBoundingClientRect().top <= headerH() + 1 && window.scrollY > 0;

  async function setFilter(id, { animate = true } = {}) {
    if (!["all", ...catIds].includes(id)) id = "all";
    if (id === filter && animate) return;
    filter = id;
    list = filter === "all" ? works.slice() : works.filter((w) => w.cat.id === filter);
    try { sessionStorage.setItem(FILTER_KEY, filter); } catch (e) {}
    renderFilterState();
    if (typeof setActive === "function") setActive(curSection);
    if (!animate || reduced()) { layoutCards(); return; }
    const jump = isBarStuck();             // 목록 중간에서 바꾸면 목록 시작으로 (화면이 숨겨진 동안 이동)
    grid.classList.add("is-fading");
    await wait(T.filter);
    layoutCards();
    if (jump) window.scrollTo(0, sectionTop("work"));
    // 바로 보이는 카드는 즉시 노출
    cards.forEach((li) => {
      if (li.hidden) return;
      const r = li.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { li.classList.add("is-in"); revealIO.unobserve(li); }
    });
    grid.classList.remove("is-fading");
  }
  $("#filterList").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filter]");
    if (b) setFilter(b.dataset.filter);
  });

  /* ---------- Scroll spy + header line ---------- */
  const spySections = $$("[data-spy]");
  let curSection = "work";
  let curCat = null;   // 스크롤 위치에 따라 지금 화면에 보이는 카테고리
  function setActive(id, cat = curCat) {
    curSection = id; curCat = cat;
    // WORK 구간: 필터를 골라 두었으면 그 카테고리, ALL 이면 스크롤 위치의 카테고리를 표시
    const key = id !== "work" ? id
      : filter !== "all" ? "cat:" + filter
      : cat ? "cat:" + cat : "work";
    $$("[data-key]", sideNav).forEach((el) => {
      const on = el.dataset.key === key;
      el.classList.toggle("is-active", on);
      if (el.tagName === "A") { if (on) el.setAttribute("aria-current", "true"); else el.removeAttribute("aria-current"); }
    });
  }
  let spyTick = false;
  function spy() {
    spyTick = false;
    if (state.open) { header.classList.add("is-scrolled"); setActive("work"); return; }
    const stuck = isBarStuck() && workSec.getBoundingClientRect().bottom > headerH() + barH();
    workBar.classList.toggle("is-stuck", stuck);
    header.classList.toggle("is-scrolled", window.scrollY > 8 && !stuck);
    const line = headerH() + window.innerHeight * 0.4;
    let cur = "work";
    spySections.forEach((s) => { if (s.getBoundingClientRect().top <= line) cur = s.dataset.spy; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) cur = "contact";
    // 작업물 목록이 화면에 들어오면, 읽는 위치(화면 위쪽 1/3)에 걸린 카드의 카테고리를 찾음
    let cat = null;
    if (cur === "work" && grid.getBoundingClientRect().top <= headerH() + barH() + window.innerHeight * 0.3) {
      const readLine = headerH() + barH() + window.innerHeight * 0.3;
      for (const li of cards) {
        if (li.hidden) continue;
        if (li.getBoundingClientRect().top <= readLine) cat = li.dataset.cat; else break;
      }
    }
    setActive(cur, cat);
  }
  window.addEventListener("scroll", () => { if (!spyTick) { spyTick = true; requestAnimationFrame(spy); } }, { passive: true });
  window.addEventListener("resize", spy);

  /* =====================================================================
     Detail view (shared-element / FLIP transition)
     ===================================================================== */
  const state = { open: false, busy: false, cur: -1, scrollY: 0, g: null, player: null, pushed: false };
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
  const workRatio = (w) => (w.isVideo ? Promise.resolve(w.ratio || 16 / 9) : loadRatio(w.ratioSrc || w.heroSrc));

  const icon = {
    left: `<svg class="chev" width="7" height="12" viewBox="0 0 7 12" aria-hidden="true"><path d="M6 1L1 6l5 5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    right: `<svg class="chev" width="7" height="12" viewBox="0 0 7 12" aria-hidden="true"><path d="M1 1l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    gPrev: `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M17 4L7 14l10 10" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    gNext: `<svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true"><path d="M11 4l10 10-10 10" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    play: `<svg class="i-play" viewBox="0 0 44 44" aria-hidden="true"><path d="M14 9.5v25L34 22z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
    pause: `<svg class="i-pause" viewBox="0 0 44 44" aria-hidden="true"><path d="M16 10v24M28 10v24" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>`,
    sound: `<svg class="i-sound" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M13 7.2a4 4 0 010 5.6M15.2 5a7 7 0 010 10" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    muted: `<svg class="i-muted" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5h3l4-3.5v12l-4-3.5H3z" fill="none" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/><path d="M13 8l4 4M17 8l-4 4" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`,
    full: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5V3h4.5M12.5 3H17v4.5M17 12.5V17h-4.5M7.5 17H3v-4.5" fill="none" stroke="currentColor" stroke-width="1.1"/></svg>`
  };


  const neighbours = (w) => {
    let pos = list.indexOf(w);
    if (pos < 0) pos = 0;
    const n = list.length;
    return { pos, n, prev: list[(pos - 1 + n) % n], next: list[(pos + 1) % n] };
  };

  function detailHTML(w, ratio) {
    const { pos, n, prev, next } = neighbours(w);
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
      <div class="d-frame${multi ? " is-gallery" : ""}" id="dFrame" ${multi ? `aria-roledescription="carousel" aria-label="${esc(w.title)} 상세 이미지"` : ""}>
        ${w.images.map((src, i) => `<img class="slide${i === 0 ? " is-current" : ""}" src="${esc(src)}" alt="${esc(w.title)} ${i + 1}" ${i > 1 ? 'loading="lazy"' : ""} draggable="false">`).join("")}
      </div>
      ${multi ? `<button class="g-arrow g-prev" type="button" aria-label="이전 이미지">${icon.gPrev}</button>
                 <button class="g-arrow g-next" type="button" aria-label="다음 이미지">${icon.gNext}</button>` : ""}`;

    const single = n < 2;
    return `
    <div class="d-inner">
      <div class="d-top">
        <button class="back fx" type="button" id="backBtn">${icon.left}<span>BACK TO PROJECTS</span></button>
        <span class="d-crumb fx">${esc(filterTitle(filter))} — ${pad(pos + 1)} / ${pad(n)}</span>
        ${single ? "<span></span>" : `<span class="d-step fx">
          <button type="button" data-go="${prev.idx}" aria-label="이전 프로젝트: ${esc(prev.title)}">${icon.left}<span>PREV</span></button>
          <span class="sep" aria-hidden="true">/</span>
          <button type="button" data-go="${next.idx}" aria-label="다음 프로젝트: ${esc(next.title)}"><span>NEXT</span>${icon.right}</button>
        </span>`}
      </div>
      <div class="d-stage" id="dStage">
        <div class="d-media" style="--r:${ratio}">${media}</div>
        <div class="d-count" aria-live="polite">${multi ? `<span class="cur">01</span><span class="sep">/</span><span>${pad(w.images.length)}</span>` : ""}</div>
      </div>
      <div class="d-info">
        <div class="d-left">
          <h2 class="d-title"><span class="mask"><span>${esc(w.title)}</span></span></h2>
          <dl class="d-meta fx" style="--d:.15s">
            <dt>CATEGORY</dt><dd>${esc(w.cat.title)}</dd>
            <dt>YEAR</dt><dd>${esc(w.year)}</dd>
          </dl>
        </div>
        <div class="d-right">
          <p class="d-over-h fx" style="--d:.2s">PROJECT OVERVIEW</p>
          <p class="d-over fx" style="--d:.26s">${esc(w.overview)}</p>
          ${w.details && w.details.length ? `<dl class="d-details fx" style="--d:.32s">${w.details.map(([k, v]) => `<dt>${esc(String(k).toUpperCase())}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
        </div>
      </div>
      ${single ? "" : `<nav class="d-pager fx" style="--d:.38s" aria-label="Project navigation">
        <button type="button" class="pn-prev" data-go="${prev.idx}">
          <span class="pn-thumb"><img src="${esc(prev.cover)}" alt="" loading="lazy"></span>
          <span class="pn-txt"><span class="k">${icon.left}PREVIOUS PROJECT</span><span class="t u-line">${esc(prev.title)}</span></span>
        </button>
        <button type="button" class="pn-next" data-go="${next.idx}">
          <span class="pn-txt"><span class="k">NEXT PROJECT${icon.right}</span><span class="t u-line">${esc(next.title)}</span></span>
          <span class="pn-thumb"><img src="${esc(next.cover)}" alt="" loading="lazy"></span>
        </button>
      </nav>`}
    </div>`;
  }

  function mountDetail(w, ratio) {
    detail.innerHTML = detailHTML(w, ratio);
    detail.scrollTop = 0;
    $("#backBtn", detail).addEventListener("click", requestClose);
    $$("[data-go]", detail).forEach((b) => b.addEventListener("click", () => switchProject(+b.dataset.go)));
    state.g = null; state.player = null;
    if (w.isVideo) state.player = setupPlayer($("#dFrame", detail));
    else setupGallery(w);
    setActive("work");
    document.title = `${w.title} — ${S.logo}`;
  }

  /* clone for the FLIP flight */
  function makeClone(rect, fromSrc, toSrc, { zoom = false } = {}) {
    const el = document.createElement("div");
    el.className = "flip-clone";
    Object.assign(el.style, { left: rect.left + "px", top: rect.top + "px", width: rect.width + "px", height: rect.height + "px" });
    const a = document.createElement("img"); a.src = fromSrc; a.alt = "";
    if (zoom) a.style.transform = "scale(1.035)";
    el.appendChild(a);
    let b = null;
    if (toSrc && toSrc !== fromSrc) { b = document.createElement("img"); b.src = toSrc; b.alt = ""; b.style.opacity = 0; el.appendChild(b); }
    document.body.appendChild(el);
    return { el, a, b };
  }
  const box = (r) => ({ left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
  function fly(c, from, to, delay = 0) {
    const opts = { duration: T.flip, easing: EASE, delay, fill: "both" };
    const anims = [c.el.animate([box(from), box(to)], opts)];
    if (c.a.style.transform) anims.push(c.a.animate([{ transform: "scale(1.035)" }, { transform: "scale(1)" }], opts));
    if (c.b) anims.push(c.b.animate([{ opacity: 0 }, { opacity: 1 }], { ...opts, duration: T.flip * 0.7, delay: delay + T.flip * 0.15 }));
    return Promise.all(anims.map((a) => a.finished.catch(() => {})));
  }

  const showDetailContent = () => requestAnimationFrame(() => detail.classList.add("is-shown"));
  const focusBack = () => { const b = $("#backBtn", detail); if (b) b.focus({ preventScroll: true }); };
  const cardMedia = (w) => $(`.card[data-idx="${w.idx}"] .card-media`, grid);
  const projectHash = (w) => "#project/" + encodeURIComponent(w.slug);

  async function openDetail(idx, trigger, { push = true } = {}) {
    if (state.busy || state.open) return;
    state.busy = true;
    const w = works[idx];
    // 현재 필터 밖의 작업물(공유 링크 등)이면 ALL 로 전환
    if (!list.includes(w)) await setFilter("all", { animate: false });
    state.cur = idx; state.scrollY = window.scrollY;
    cancelAnimationFrame(scrollAnim);
    if (push) { try { history.pushState({ detail: w.slug }, "", projectHash(w)); state.pushed = true; } catch (e) {} }
    else state.pushed = false;

    const link = trigger && trigger.closest(".card-link");
    const hovered = !!(link && link.matches(":hover"));
    const from = trigger ? trigger.getBoundingClientRect() : null;
    const ratio = await workRatio(w);

    document.documentElement.classList.add("detail-open");
    mountDetail(w, ratio);
    detail.classList.add("is-open");
    state.open = true;
    header.classList.add("is-scrolled");
    main.inert = true;
    main.classList.add("is-hidden");

    const frame = $("#dFrame", detail);
    if (reduced() || !from) {
      frame.classList.add("is-ready", "is-enter");
      showDetailContent();
      state.busy = false; if (from) focusBack(); return;
    }
    const to = frame.getBoundingClientRect();
    const clone = makeClone(from, w.cover, w.heroSrc, { zoom: hovered });
    trigger.classList.add("is-ghost");
    await fly(clone, from, to, 60);
    frame.classList.add("is-ready");
    await nextFrame();
    clone.el.remove();
    trigger.classList.remove("is-ghost");
    showDetailContent();
    state.busy = false;
    focusBack();
  }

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

  /* 목록 복귀 시: 원래 스크롤 위치 유지. 이전/다음으로 다른 작업물에 왔다면
     그 썸네일이 화면 안에 들어오는 만큼만 최소로 보정 */
  function restoreListScroll(card) {
    window.scrollTo(0, state.scrollY);
    if (!card) return;
    const r = card.getBoundingClientRect();
    const topLimit = headerH() + barH() + 16;
    const bottomLimit = window.innerHeight - 16;
    let dy = 0;
    if (r.top < topLimit) dy = r.top - topLimit;
    else if (r.bottom > bottomLimit) dy = Math.min(r.bottom - bottomLimit, r.top - topLimit);
    if (dy) window.scrollTo(0, window.scrollY + dy);
  }

  async function closeDetail({ quick = false } = {}) {
    if (!state.open || state.busy) return;
    state.busy = true;
    const w = works[state.cur];
    if (state.player) state.player.stop();

    const frame = $("#dFrame", detail);
    const { rect: from, src } = visibleMediaRect(frame, w);

    document.documentElement.classList.remove("detail-open");
    main.inert = false;
    const card = cardMedia(w);
    if (!quick) restoreListScroll(card);
    else window.scrollTo(0, state.scrollY);

    const to = card ? card.getBoundingClientRect() : null;
    const visible = to && to.bottom > headerH() && to.top < window.innerHeight;
    if (card) card.closest(".card").classList.add("is-in");

    detail.classList.remove("is-shown");
    detail.classList.add("is-leaving");

    if (quick || reduced() || !visible) {
      detail.animate([{ opacity: 1 }, { opacity: 0 }], { duration: reduced() ? 1 : 350, easing: EASE, fill: "forwards" });
      main.classList.remove("is-hidden");
      await wait(reduced() ? 0 : 350);
    } else {
      const clone = makeClone(from, src, w.cover);
      frame.style.visibility = "hidden";
      card.classList.add("is-ghost");
      main.style.transitionDelay = ".15s";
      main.classList.remove("is-hidden");
      await fly(clone, from, to);
      card.classList.remove("is-ghost");
      clone.el.remove();
      main.style.transitionDelay = "";
    }
    detail.getAnimations().forEach((a) => a.cancel());
    detail.classList.remove("is-open", "is-leaving", "is-shown");
    detail.innerHTML = "";
    document.title = DEFAULT_TITLE;
    state.open = false; state.g = null; state.player = null; state.busy = false; state.pushed = false;
    spy();
    if (card && !quick) card.closest(".card-link").focus({ preventScroll: true });
  }

  /* BACK TO PROJECTS / Esc: 브라우저 기록과 함께 닫기 */
  function requestClose() {
    if (!state.open || state.busy) return;
    if (state.pushed && history.state && history.state.detail) { history.back(); return; }
    closeDetail();
    try { history.replaceState(null, "", "#work"); } catch (e) {}
  }

  async function switchProject(idx, { updateHistory = true } = {}) {
    if (state.busy || idx === state.cur) return;
    state.busy = true;
    if (state.player) state.player.stop();
    const w = works[idx];
    if (updateHistory) { try { history.replaceState({ detail: w.slug }, "", projectHash(w)); } catch (e) {} }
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
    const link = e.target.closest(".card-link");
    if (!link || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    openDetail(+link.dataset.idx, $(".card-media", link));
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
    let i = 0, running = [];
    stage.classList.add("has-gallery");

    function go(dir) {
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
    frame.addEventListener("click", () => { if (swiped) { swiped = false; return; } go(1); });
    prevBtn.addEventListener("click", (e) => { e.stopPropagation(); go(-1); });
    nextBtn.addEventListener("click", (e) => { e.stopPropagation(); go(1); });
    frame.addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") return; tracking = true; sx = e.clientX; sy = e.clientY; });
    frame.addEventListener("pointerup", (e) => {
      if (!tracking) return; tracking = false;
      const dx = e.clientX - sx, dy = e.clientY - sy;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) { swiped = true; go(dx < 0 ? 1 : -1); setTimeout(() => (swiped = false), 400); }
    });
    frame.addEventListener("pointercancel", () => (tracking = false));
    state.g = { go };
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
    if (e.target.closest && e.target.closest(".vp")) { if (e.key === "Escape") requestClose(); return; }
    if (e.key === "Escape") {
      requestClose();
    } else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && state.g) {
      e.preventDefault();
      state.g.go(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  // keep the page and the video quiet when the tab is hidden
  document.addEventListener("visibilitychange", () => { if (document.hidden && state.player) state.player.stop(); });

  /* ---------- Routing (#project/slug) ---------- */
  const DEFAULT_TITLE = document.title;
  const projectFromHash = () => {
    const m = location.hash.match(/^#project\/(.+)$/);
    return m ? bySlug.get(decodeURIComponent(m[1])) : null;
  };
  function route() {
    if (state.busy) { setTimeout(route, 80); return; }
    const w = projectFromHash();
    if (w) {
      if (state.open) { if (w.idx !== state.cur) switchProject(w.idx, { updateHistory: false }); }
      else openDetail(w.idx, null, { push: false });
    } else if (state.open) {
      closeDetail();
    }
  }
  window.addEventListener("popstate", route);

  /* ---------- Init ---------- */
  let initialFilter = "all";
  try { initialFilter = sessionStorage.getItem(FILTER_KEY) || "all"; } catch (e) {}
  setFilter(initialFilter, { animate: false });

  const initHash = location.hash.slice(1);
  if (projectFromHash()) {
    fontsReady.then(route);
  } else if (["work", "about", "contact"].includes(initHash)) {
    fontsReady.then(() => window.scrollTo(0, sectionTop(initHash)));
  } else {
    window.scrollTo(0, 0);
  }
  spy();
}
