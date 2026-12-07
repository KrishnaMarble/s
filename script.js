const $ = (s) => document.querySelector(s);
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const WA = "https://wa.me/+917877583219?text=Hello,%20I'm%20interested%20in%20your%20products!";

/* Lite mode: only for very slow phones. Add ?lite=1 to the address to preview it, ?lite=0 to turn it off. */
const urlLite = new URLSearchParams(location.search).get("lite");
const conn = navigator.connection || {};
const weakDevice = (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "");
const lite = urlLite === "1" || (urlLite !== "0" && !!weakDevice);
if (lite) document.documentElement.classList.add("lite");

/* ---------- Images are read from index.html (<template> blocks) ---------- */
/* ---------- Photos are read from photos.js: one line per photo -> category | file | name | 3D link ---------- */
const imgSrc = (f) => (/^(https?:|\/|data:|images\/)/.test(f) ? f : "images/" + f);
const GALLERY = String(window.PHOTOS || "").split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("#"))
  .map((l) => l.split("|").map((s) => s.trim())).filter((p) => p[0] && p[1])
  .map(([cat, file, alt = "", ...rest]) => ({ category: cat.toLowerCase(), src: imgSrc(file), alt, link: rest.join("|").trim() }));
const CATS = [...document.querySelectorAll(".product-card")].map((c) => ({ id: c.dataset.id, label: c.querySelector("h3").textContent }));
let active = CATS[0].id;
/* the "collection in motion" cards: one photo from each category in turn, up to 8 */
const STREAM_ITEMS = [];
for (let r = 0; STREAM_ITEMS.length < 8; r++) {
  let added = false;
  for (const c of CATS) { const g = GALLERY.filter((x) => x.category === c.id)[r]; if (g && STREAM_ITEMS.length < 8) { STREAM_ITEMS.push(g); added = true; } }
  if (!added) break;
}
/* Own photos for "The yard" (category: yard) and the collection stream (category: stream, or stream-marble / stream-granite / ...).
   They never show in the gallery. If none are listed in photos.js, the old behaviour (photos picked from the gallery) is used. */
const YARD_ITEMS = GALLERY.filter((g) => g.category === "yard");
const STREAM_OWN = GALLERY.filter((g) => g.category === "stream" || g.category.startsWith("stream-"));
const dispCat = (g) => g.category.replace(/^stream-?/, "");   /* which Marble/Granite/... label a stream photo shows */
const STREAM = (STREAM_OWN.length ? STREAM_OWN : STREAM_ITEMS).map((g) => g.src);
/* desktop rail: your stream photos, or (default) grouped by category, two photos each, so the index reads Marble > Granite > Tiles > Sanitary */
const RAIL_ITEMS = STREAM_OWN.length ? STREAM_OWN : CATS.flatMap((c) => GALLERY.filter((x) => x.category === c.id).slice(0, 2));
const catLabel = (id) => (CATS.find((c) => c.id === id) || {}).label || "";

/* Liquid refraction (SVG filter inside backdrop-filter) only works in Chromium */
if (!lite && /Chrome\//.test(navigator.userAgent) && !/OPR\//.test(navigator.userAgent)) document.documentElement.classList.add("lg-refract");


/* Per-button refraction map: bends the backdrop at the edges like a glass bubble (Chromium) */
const SVGNS = "http://www.w3.org/2000/svg";
let lensRO = null, lensN = 0;
if (document.documentElement.classList.contains("lg-refract") && "ResizeObserver" in window) {
  const host = document.createElementNS(SVGNS, "svg");
  host.setAttribute("width", "0"); host.setAttribute("height", "0");
  host.style.cssText = "position:absolute;pointer-events:none";
  document.body.appendChild(host);
  lensRO = new ResizeObserver((entries) => entries.forEach(({ target: b }) => {
    if (!b.isConnected) { lensRO.unobserve(b); if (b._f) b._f.remove(); return; }
    const w = Math.round(b.offsetWidth), h = Math.round(b.offsetHeight);
    if (!w || !h) return;
    const bz = Math.round(h * 0.42), r = h / 2;
    const map = `<svg xmlns="${SVGNS}" width="${w}" height="${h}"><defs><linearGradient id="r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient><linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient></defs><rect width="${w}" height="${h}" fill="#000"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#r)"/><rect width="${w}" height="${h}" rx="${r}" fill="url(#b)" style="mix-blend-mode:difference"/><rect x="${bz}" y="${bz}" width="${w - 2 * bz}" height="${h - 2 * bz}" rx="${Math.max(0, r - bz)}" fill="#808080" style="filter:blur(${bz / 2}px)"/></svg>`;
    let f = b._f;
    if (!f) {
      f = document.createElementNS(SVGNS, "filter");
      f.id = "lg" + ++lensN;
      host.appendChild(f);
      b._f = f;
      b.style.setProperty("--lens", `url(#${f.id})`);
    }
    f.setAttribute("filterUnits", "userSpaceOnUse");
    f.setAttribute("x", "0"); f.setAttribute("y", "0");
    f.setAttribute("width", w); f.setAttribute("height", h);
    f.setAttribute("color-interpolation-filters", "sRGB");
    f.innerHTML = `<feImage href="data:image/svg+xml,${encodeURIComponent(map)}" x="0" y="0" width="${w}" height="${h}" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="${-Math.round(h * 0.9)}" xChannelSelector="R" yChannelSelector="B"/>`;
  }));
}

/* ---------- Glass buttons: any .glass-btn gets wrapper, label layer and shadow ---------- */
function glassify(root = document) {
  root.querySelectorAll(".glass-btn:not([data-g])").forEach((b) => {
    b.dataset.g = "1";
    if (!b.parentElement.classList.contains("glass-wrap")) {
      const w = document.createElement("span");
      w.className = "glass-wrap";
      b.before(w);
      w.append(b);
    }
    b.innerHTML = `<span class="glass-text"><span class="gl">${b.innerHTML}</span></span>`;
    b.addEventListener("pointermove", (e) => {
      const r = b.getBoundingClientRect();
      b.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
      b.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
    });
    lensRO && lensRO.observe(b);
  });
}
const gb = (label, href, cls = "size-sm", ext = true) =>
  `<a class="glass-btn ${cls}" href="${href}"${ext ? ' target="_blank" rel="noreferrer"' : ""}>${label}</a>`;

/* ---------- Loader ---------- */
const hideLoader = () => { const el = $("#loader"); el.classList.add("is-done"); el.setAttribute("aria-busy", "false"); };
addEventListener("load", () => setTimeout(hideLoader, 300));
setTimeout(hideLoader, 2500);

/* ---------- Reveal on scroll ---------- */
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
}), { rootMargin: "0px 0px -8% 0px" });
const reveal = () => document.querySelectorAll(".rv:not(.in)").forEach((el) => io.observe(el));

/* ---------- Content ---------- */
const lazy = (src, alt = "") => `<img src="${src}" alt="${alt}" loading="lazy" decoding="async" />`;
$("#about-photos").innerHTML = (YARD_ITEMS.length ? YARD_ITEMS : STREAM_ITEMS).slice(0, 3).map((g, i) => `<div class="rv" style="--d:${i * 0.1}s">${lazy(g.src)}<span class="glass pill tag">${catLabel(g.category) || g.alt}</span></div>`).join("");
/* each product card uses the first photo of its category as its cover */
document.querySelectorAll(".product-card").forEach((card) => { const g = GALLERY.find((x) => x.category === card.dataset.id); if (g) card.querySelector("img").src = g.src; });

const goGallery = (id) => { active = id; renderGallery(); $("#gallery").scrollIntoView({ behavior: reduce ? "auto" : "smooth" }); };
$("#product-grid").addEventListener("click", (e) => { const c = e.target.closest(".product-card"); if (c) goGallery(c.dataset.id); });
$("#view-tiles").addEventListener("click", (e) => { e.preventDefault(); goGallery("tiles"); });

const MAPS_LINK = "https://maps.app.goo.gl/Er6TFkqhDbWHFDbE8";
/* address shown on the embedded map; to pin the exact spot, paste the "Embed a map" src from Google Maps here instead */
const MAP_EMBED = "https://www.google.com/maps?q=" + encodeURIComponent("Krishna Marble, Mahula Mor, Murshidabad, West Bengal") + "&z=15&output=embed";
$("#contact-actions").innerHTML = gb("WhatsApp", WA, "size-lg") + gb("Call", "tel:+919024180015", "size-lg", false) + gb("Maps", MAPS_LINK, "size-lg").replace("<a ", "<a data-map ");
$("#phones").innerHTML = [["90241 80015", "+919024180015"], ["83729 93438", "+918372993438"], ["95925 33079", "+919592533079"]]
  .map(([t, n]) => `<li>${gb(t, "tel:" + n, "size-sm", false)}</li>`).join("");
const ICON_FB = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8c-.3 0-1.3-.2-2.5-.2-2.6 0-4.3 1.6-4.3 4.4v2.5H7.3v3.3h2.8V22h3.4z"/></svg>`;
const ICON_IG = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".7" fill="currentColor"/></svg>`;
const iconBtn = (svg, href, label) => `<a class="glass-btn size-icon" href="${href}" target="_blank" rel="noreferrer" aria-label="${label}">${svg}</a>`;
$("#social").innerHTML = iconBtn(ICON_FB, "https://www.facebook.com/profile.php?id=61561349790791", "Facebook") + iconBtn(ICON_IG, "https://www.instagram.com/krishnamarbles.in/", "Instagram");

/* ---------- Gallery ---------- */
const items = () => GALLERY.filter((g) => g.category === active);
const grid = $("#gallery-grid"), filters = $("#filters");
filters.innerHTML = `<span class="seg-thumb glass on-light" aria-hidden="true"></span>` + CATS.map((c) => `<button class="seg-btn" type="button" data-f="${c.id}">${c.label}</button>`).join("");
const segThumb = filters.querySelector(".seg-thumb");
const moveThumb = () => {
  const b = filters.querySelector(`[data-f="${active}"]`);
  if (!b || !b.offsetWidth) return;
  segThumb.style.width = b.offsetWidth + "px";
  segThumb.style.transform = `translateX(${b.offsetLeft}px)`;
};
if ("ResizeObserver" in window) new ResizeObserver(moveThumb).observe(filters);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { moveThumb(); requestAnimationFrame(() => filters.classList.add("ready")); });
setTimeout(() => filters.classList.add("ready"), 600);
filters.addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (b) { active = b.dataset.f; renderGallery(); } });
grid.addEventListener("click", (e) => {
  const v = e.target.closest(".vr-slot a");
  if (v) { if (v.dataset.empty === "true") e.preventDefault(); return; }
  const b = e.target.closest(".shot-open");
  if (b) openLb(+b.dataset.i);
});
function renderGallery() {
  filters.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.f === active));
  moveThumb();
  grid.innerHTML = items().map((it, i) => {
    const vr = it.category === "tiles"
      ? `<div class="vr-slot"><a class="glass-btn size-sm" href="${it.link || "#"}" target="_blank" rel="noopener noreferrer" data-empty="${!it.link}" aria-label="View ${it.alt} in 3D">3D</a></div>` : "";
    return `<div class="shot" style="--i:${i}"><button class="shot-open" type="button" data-i="${i}" aria-label="Open ${it.alt}">${lazy(it.src, it.alt)}</button><div class="shot-bar"><span class="glass pill shot-tag"><span>${it.alt}</span></span>${vr}</div></div>`;
  }).join("");
  glassify(grid);
}
renderGallery();

/* ---------- Lightbox ---------- */
const lightbox = $("#lightbox"), lbImg = $("#lb-img");
let lb = null;
const showLb = () => {
  const list = items(), it = list[lb];
  lbImg.src = it.src; lbImg.alt = it.alt;
  $("#lb-name").textContent = it.alt;
  $("#lb-count").textContent = `${lb + 1} / ${list.length}`;
  /* tiles get a 3D button here too, same link as the one on the gallery tile */
  const a3 = $("#lb-3d");
  $("#lb-3d-wrap").style.display = it.category === "tiles" ? "" : "none";
  a3.href = it.link || "#"; a3.dataset.empty = String(!it.link);
};
function openLb(i) { lb = i; showLb(); lightbox.hidden = false; document.body.classList.add("lock"); $(".lb-x").focus(); }
function closeLb() { lightbox.hidden = true; lb = null; document.body.classList.remove("lock"); }
function step(d) { if (lb == null) return; const n = items().length; lb = (lb + d + n) % n; showLb(); }
$(".lb-x").onclick = closeLb;
$("#lb-3d").addEventListener("click", (e) => { if (e.currentTarget.dataset.empty === "true") e.preventDefault(); });
$(".lb-prev").onclick = () => step(-1);
$(".lb-next").onclick = () => step(1);
lightbox.addEventListener("click", (e) => { if (e.target === lightbox) closeLb(); });
/* swipe: left/right = next/previous photo, down = close */
{
  const fig = $(".lb-fig"); let sx = 0, sy = 0, on = false;
  const reset = () => { fig.style.transition = ""; fig.style.translate = ""; };
  lightbox.addEventListener("touchstart", (e) => { if (e.touches.length !== 1 || e.target.closest(".glass-btn")) return; sx = e.touches[0].clientX; sy = e.touches[0].clientY; on = true; }, { passive: true });
  lightbox.addEventListener("touchmove", (e) => { if (!on) return; const dx = e.touches[0].clientX - sx; fig.style.transition = "none"; fig.style.translate = dx * 0.5 + "px 0"; }, { passive: true });
  lightbox.addEventListener("touchend", (e) => {
    if (!on) return; on = false;
    const t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    reset();
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) step(dx < 0 ? 1 : -1);
    else if (dy > 110 && dy > Math.abs(dx) * 1.3) closeLb();
  }, { passive: true });
  lightbox.addEventListener("touchcancel", () => { on = false; reset(); }, { passive: true });
}
addEventListener("keydown", (e) => {
  if (lb == null) return;
  if (e.key === "Escape") closeLb();
  else if (e.key === "ArrowLeft") step(-1);
  else if (e.key === "ArrowRight") step(1);
});

/* ---------- Map box: the Maps button opens Google Maps inside the page ---------- */
{
  const box = $("#mapbox"), frame = $("#map-iframe"); let opener = null;
  const openMap = (from) => {
    opener = from || null;
    if (!frame.getAttribute("src")) frame.src = MAP_EMBED;   /* loaded on first open only */
    box.hidden = false; document.body.classList.add("lock"); $(".map-x").focus();
  };
  const closeMap = () => { box.hidden = true; document.body.classList.remove("lock"); if (opener) opener.focus(); };
  $("#contact-actions").addEventListener("click", (e) => { const a = e.target.closest("[data-map]"); if (a) { e.preventDefault(); openMap(a); } });
  $(".map-x").addEventListener("click", closeMap);
  box.addEventListener("click", (e) => { if (e.target === box) closeMap(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) closeMap(); });
}

/* ---------- Header + mobile menu ---------- */
glassify();
const menu = $("#mobile-nav"), menuBtn = $("#menu-btn"), header = $("#header");
const setMenu = (open) => {
  menu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", open);
  menuBtn.querySelector(".gl").textContent = open ? "✕" : "☰";
  if (open) header.classList.remove("hide");
};
menuBtn.addEventListener("click", () => setMenu(menu.hidden));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("pointerdown", (e) => { if (!menu.hidden && !menu.contains(e.target) && !header.contains(e.target)) setMenu(false); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && !menu.hidden) setMenu(false); });

/* ---------- Collection: desktop rail of square slabs, phone lanes ---------- */
const railEl = $("#rail"), pin = $("#stream"), hero = $("#home");
const railName = $("#rail-name"), railIdx = $("#rail-index"), railBar = $(".rail-bar");
railIdx.innerHTML = CATS.map((c) => `<span data-c="${c.id}">${c.label}</span>`).join("");
const slabs = RAIL_ITEMS.map((g) => {
  const fig = document.createElement("figure");
  fig.className = "slab";
  fig.innerHTML = `${lazy(g.src)}<i class="dim"></i><span class="chip">${catLabel(dispCat(g)) || g.alt}</span>`;
  railEl.appendChild(fig);
  return { el: fig, g };
});
let slabS = 0, cardH = 0, railCur = -1;
/* p = 0..1 across the pinned scroll. Slab i sits at distance d from the centre; the centre one is flat and bright, the others turn in, shrink and dim. */
function placeRail(p) {
  const n = slabs.length;
  if (!n || !slabS) return;
  const step = slabS * 1.08, f = p * (n - 1), near = Math.round(f);
  for (let i = 0; i < n; i++) {
    const d = i - f, ad = Math.abs(d);
    const sc = 1 - Math.min(ad, 2.4) * 0.12;
    const ry = -Math.max(-1, Math.min(1, d)) * 34;
    const z = -Math.min(ad, 2.5) * 90;
    const el = slabs[i].el;
    el.style.opacity = ad <= 1 ? 1 : Math.max(0, 1 - (ad - 1) * 0.5).toFixed(3);
    el.style.setProperty("--dim", Math.min(0.62, ad * 0.38).toFixed(3));
    el.style.zIndex = 100 - Math.round(ad * 10);
    el.style.transform = `translate3d(calc(-50% + ${(d * step).toFixed(1)}px), -50%, ${z.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
  }
  if (near !== railCur) {
    railCur = near;
    const g = slabs[near].g;
    railName.textContent = g.alt;
    railIdx.querySelectorAll("span").forEach((s) => s.classList.toggle("on", s.dataset.c === dispCat(g)));
  }
  railBar.style.setProperty("--p", p.toFixed(4));
}
/* phone lanes: 10 square cards per lane so the column is always longer than the screen; no wrapping or popping */
const lanesEl = $("#lanes"), lanes = [];
for (let l = 0; l < 2; l++) {
  const lane = document.createElement("div");
  lane.className = "lane";
  for (let k = 0; k < 10; k++) {
    const fig = document.createElement("figure");
    fig.className = "card";
    fig.innerHTML = lazy(STREAM[(k + l * 3) % STREAM.length]);
    lane.appendChild(fig);
  }
  lanesEl.appendChild(lane);
  lanes.push(lane);
}
const portrait = matchMedia("(max-aspect-ratio: 11/10)");
function placeLanes(p) {
  const T = innerHeight * 0.6, h = (cardH || 170) / 2 + 6;
  lanes[0].style.transform = `translate3d(0, ${(-30 - T * p).toFixed(1)}px, 0)`;
  lanes[1].style.transform = `translate3d(0, ${(-30 - h - T + T * p).toFixed(1)}px, 0)`; /* right lane sits half a card higher so rows zig-zag */
}
function place(p) { if (portrait.matches) placeLanes(p); else placeRail(p); }
portrait.addEventListener("change", () => { measure(); place(cur); });

/* ---------- Phones: category cards auto-slide in a seamless loop (Marble > Granite > Tiles > Sanitary > Marble ...) ----------
   The row holds three identical sets of cards; it eases forward one card at a time and, whenever it is idle, silently
   jumps back by one set so it never reaches an end. Touch the row to swipe by hand (snapping); it carries on by itself afterwards. */
const catRow = $("#product-grid"), catDots = $("#cat-dots"), phoneMQ = matchMedia("(max-width: 699px)");
const catOrig = [...catRow.children], CN = catOrig.length;
catDots.innerHTML = catOrig.map(() => "<span></span>").join("");
let catOn = false, catUnit = 0, catSet = 0, catManual = false, catView = false, catTimer = 0, catResume = 0, catAnim = 0;
const CAT_HOLD = 1100, CAT_MOVE = 600;   /* pause on each card, then the slide itself (ms) */
const catMeasure = () => { const k = catRow.children; catUnit = k[1].offsetLeft - k[0].offsetLeft; catSet = catUnit * CN; };
const catNorm = () => { const x = catRow.scrollLeft; if (x >= catSet * 1.5) catRow.scrollLeft = x - catSet; else if (x < catSet * 0.5) catRow.scrollLeft = x + catSet; };
function catDot() {
  if (!catUnit) return;
  const i = Math.round(catRow.scrollLeft / catUnit) % CN;
  catDots.querySelectorAll("span").forEach((d, k) => d.classList.toggle("on", k === i));
}
function catSchedule() { clearTimeout(catTimer); if (catOn && !reduce) catTimer = setTimeout(catGo, CAT_HOLD); }
function catGo() {
  if (!catOn || catManual || !catView || document.hidden) { catSchedule(); return; }
  catNorm();
  const from = catRow.scrollLeft, to = (Math.round(from / catUnit) + 1) * catUnit, t0 = performance.now();
  const tick = (now) => {
    if (catManual || !catOn) { catAnim = 0; return; }
    const k = Math.min(1, (now - t0) / CAT_MOVE), e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
    catRow.scrollLeft = from + (to - from) * e;
    if (k < 1) catAnim = requestAnimationFrame(tick); else { catAnim = 0; catSchedule(); }
  };
  catAnim = requestAnimationFrame(tick);
}
function catBump() {
  clearTimeout(catResume);
  catResume = setTimeout(() => {
    catManual = false;
    if (!reduce) catRow.classList.remove("snap");
    catRow.scrollLeft = Math.round(catRow.scrollLeft / catUnit) * catUnit;
    catNorm(); catSchedule();
  }, 2200);
}
function catTouch() {
  catManual = true; cancelAnimationFrame(catAnim); catAnim = 0; clearTimeout(catTimer);
  catRow.classList.add("snap"); catBump();
}
["touchstart", "touchmove", "touchend"].forEach((t) => catRow.addEventListener(t, catTouch, { passive: true }));
catRow.addEventListener("scroll", () => { catDot(); if (catManual) catBump(); }, { passive: true });
new IntersectionObserver((es) => { catView = es[0].isIntersecting; }).observe(catRow);
function catEnable() {
  if (catOn) return; catOn = true;
  catOrig.forEach((c) => { c.classList.remove("rv"); c.classList.add("in"); c.style.removeProperty("--d"); });
  const mk = () => catOrig.map((c) => { const k = c.cloneNode(true); k.dataset.clone = "1"; k.tabIndex = -1; k.setAttribute("aria-hidden", "true"); return k; });
  catRow.prepend(...mk()); catRow.append(...mk());
  if (reduce) catRow.classList.add("snap");
  catMeasure(); catRow.scrollLeft = catSet; catDot(); catSchedule();
}
function catDisable() {
  if (!catOn) return; catOn = false;
  clearTimeout(catTimer); clearTimeout(catResume); cancelAnimationFrame(catAnim); catManual = false;
  catRow.querySelectorAll("[data-clone]").forEach((k) => k.remove());
  catRow.classList.remove("snap"); catRow.scrollLeft = 0;
}
phoneMQ.addEventListener("change", () => (phoneMQ.matches ? catEnable() : catDisable()));
addEventListener("resize", () => { if (!catOn) return; const i = Math.round(catRow.scrollLeft / (catUnit || 1)); catMeasure(); catRow.scrollLeft = i * catUnit; });
if (phoneMQ.matches) catEnable();

/* ---------- Scroll: one passive handler, rAF loop sleeps when idle ---------- */
const tones = [...document.querySelectorAll("[data-tone]")];
const floatBox = $("#float-actions"), totopWrap = $("#totop-wrap");
$("#to-top").addEventListener("click", () => scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }));
let cur = 0, tgt = 0, raf = 0, pinTop = 0, pinLen = 1, vh = innerHeight, lastY = scrollY, ticking = false;
const stage = $(".stream-stage");
const measure = () => { vh = innerHeight; pinTop = pin.offsetTop; pinLen = Math.max(1, pin.offsetHeight - stage.offsetHeight); slabS = slabs[0] ? slabs[0].el.offsetWidth : 0; cardH = lanes[0].firstElementChild.offsetHeight; };
function loop() {
  cur += (tgt - cur) * 0.1;
  const done = Math.abs(tgt - cur) < 0.0005;
  if (done) cur = tgt;
  place(cur);
  raf = done ? 0 : requestAnimationFrame(loop);
}
function onScroll() {
  ticking = false;
  const y = scrollY;
  if (y < vh * 1.2) {
    hero.style.setProperty("--p", (y * 0.25).toFixed(1));
    hero.style.setProperty("--o", Math.max(0, 1 - y / (vh * 0.7)).toFixed(3));
  }
  lastY = y;
  const probe = header.getBoundingClientRect().top + 24;
  let light = false;
  for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= probe && r.bottom > probe) { light = s.dataset.tone === "light"; break; } }
  header.classList.toggle("tone-light", light);
  /* floating buttons: pick the glass look from whichever section is behind the bottom-right corner */
  const py = vh - 50; let fl = false;
  for (const s of tones) { const r = s.getBoundingClientRect(); if (r.top <= py && r.bottom > py) { fl = s.dataset.tone === "light"; break; } }
  floatBox.classList.toggle("tone-light", fl);
  totopWrap.classList.toggle("show", y > vh * 0.9);
  tgt = Math.min(1, Math.max(0, (y - pinTop) / pinLen));
  if (reduce) { cur = tgt; place(cur); } else if (!raf) raf = requestAnimationFrame(loop);
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
addEventListener("resize", () => { measure(); place(cur); onScroll(); });
addEventListener("load", () => { measure(); onScroll(); });
measure(); place(0); onScroll(); reveal();

/* ---------- WebGL liquid glass over the hero photo (header + hero buttons) ----------
   A shader draws the hero image and then renders each button / the header bar as a
   glass shape (SDF): edge refraction, colour dispersion, blur, rim light that follows the mouse.
   Anywhere WebGL can't run, the CSS glass is used instead. */
(function () {
  const hero = $("#home"), img = $(".hero-bg"), bar = $("#header"), row = $(".header-row");
  if (!hero || !img) return;
  if (document.documentElement.classList.contains("lite")) return;
  const cv = document.createElement("canvas");
  cv.className = "hero-gl";
  cv.setAttribute("aria-hidden", "true");
  const gl = cv.getContext("webgl", { alpha: false, antialias: false });
  if (!gl) return;

  const VS = "attribute vec2 position;void main(){gl_Position=vec4(position,0.,1.);}";
  const FS = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uRes,uImg,uMouse;
uniform float uPar,uZoom,uTime,uDpr;
uniform int uN;
uniform vec4 uRect[8],uPrm[8],uTn[8];   // rect: x,y,w,h | prm: radius,blur,bezel,strength | tint: rgb,a
uniform sampler2D uTex;

vec3 bg(vec2 p){
  vec2 c=uRes*.5;
  vec2 q=(p-vec2(0.,uPar)-c)/uZoom+c;
  float s=max(uRes.x/uImg.x,uRes.y/uImg.y);
  vec2 sz=uImg*s;
  vec3 col=texture2D(uTex,(q-(uRes-sz)*.5)/sz).rgb;
  float y=p.y/uRes.y;
  float v=mix(mix(.45,.15,smoothstep(0.,.46,y)),.55,smoothstep(.46,1.,y));
  return col*(1.-v*.9)+vec3(.06,.07,.08)*v*.1;
}
vec3 blurBg(vec2 p,float r){
  vec3 c=bg(p)*.12;
  for(int i=0;i<8;i++){float a=float(i)*.785398;vec2 d=vec2(cos(a),sin(a));c+=bg(p+d*r*.5)*.055+bg(p+d*r)*.055;}
  return c;
}
float sdf(vec2 q,vec2 b,float r){vec2 d=abs(q)-b+r;return length(max(d,0.))+min(max(d.x,d.y),0.)-r;}

void main(){
  vec2 p=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y);
  vec3 col=bg(p);
  for(int i=0;i<8;i++){
    if(i>=uN)break;
    vec4 R=uRect[i],P=uPrm[i],T=uTn[i];
    vec2 hb=R.zw*.5,ctr=R.xy+hb,q=p-ctr;
    float rad=min(P.x,min(hb.x,hb.y));
    float d=sdf(q,hb,rad);
    if(d>1.)continue;
    float cov=clamp(.5-d,0.,1.);
    float dep=max(-d,0.);
    vec2 n=normalize(vec2(sdf(q+vec2(1.,0.),hb,rad)-sdf(q-vec2(1.,0.),hb,rad),sdf(q+vec2(0.,1.),hb,rad)-sdf(q-vec2(0.,1.),hb,rad))+vec2(1e-5));
    float th=max(P.z,1.);
    float t=clamp(dep/th,0.,1.);
    float wob=1.+.16*sin(atan(n.y,n.x)*3.+uTime*1.6);
    float disp=P.w*th*pow(1.-t,2.2)*wob;
    vec2 o=-n*disp;
    vec3 g;
    if(P.w<.3){g=blurBg(p+o,P.y);}
    else{g=vec3(blurBg(p+o,P.y).r,blurBg(p+o*1.07,P.y).g,blurBg(p+o*1.14,P.y).b);}
    vec2 L=uMouse.x>-9000.?normalize(uMouse-ctr+vec2(1e-3)):normalize(vec2(-.6,-.8));
    float edge=exp(-dep/(1.5*uDpr));
    float soft=exp(-dep/(th*.7));
    float a=max(dot(n,L),0.),b=max(dot(n,-L),0.);
    float rim=edge*(pow(a,2.)*.95+pow(b,2.)*.55+.2);
    float glow=soft*(pow(a,1.5)*.26+pow(b,1.5)*.14+.05);
    g=mix(g,T.rgb,T.a)+rim+glow;
    g+=.08*(1.-clamp((q.y+hb.y)/(2.*hb.y),0.,1.));
    col=mix(col,g,cov);
  }
  gl_FragColor=vec4(col,1.);
}`;
  const sh = (t, s) => {
    const o = gl.createShader(t);
    gl.shaderSource(o, s); gl.compileShader(o);
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) { console.warn("Glass shader:", gl.getShaderInfoLog(o)); return null; }
    return o;
  };
  const vs = sh(gl.VERTEX_SHADER, VS), fs = sh(gl.FRAGMENT_SHADER, FS);
  if (!vs || !fs) return;
  const pg = gl.createProgram();
  gl.attachShader(pg, vs); gl.attachShader(pg, fs); gl.linkProgram(pg);
  if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return;
  gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const pos = gl.getAttribLocation(pg, "position");
  gl.enableVertexAttribArray(pos);
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pg, n);
  const u = { res: U("uRes"), img: U("uImg"), mouse: U("uMouse"), par: U("uPar"), zoom: U("uZoom"), time: U("uTime"), dpr: U("uDpr"), n: U("uN"), rect: U("uRect"), prm: U("uPrm"), tn: U("uTn"), tex: U("uTex") };

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const els = [...bar.querySelectorAll(".glass-btn"), ...hero.querySelectorAll(".glass-btn")];
  let ready = false, vis = true, dead = false, raf = 0, t0 = 0, mx = -1e4, my = 0;
  const size = () => { cv.width = Math.round(hero.clientWidth * dpr); cv.height = Math.round(hero.clientHeight * dpr); };
  new ResizeObserver(size).observe(hero);
  size();
  addEventListener("pointermove", (e) => { mx = e.clientX; my = e.clientY; }, { passive: true });
  new IntersectionObserver((es) => { vis = es[0].isIntersecting; if (vis && ready && !raf && !dead) raf = requestAnimationFrame(frame); }).observe(hero);

  const setLive = (on) => { bar.classList.toggle("gl-live", on); els.forEach((e) => e.classList.toggle("gl-live", on)); };
  function frame(now) {
    raf = 0;
    if (dead) return;
    if (!vis || document.hidden) { setLive(false); return; }
    if (!t0) t0 = now;
    const hr = hero.getBoundingClientRect();
    const R = new Float32Array(32), P = new Float32Array(32), T = new Float32Array(32);
    let n = 0;
    const put = (x, y, w, h, p, t) => { R.set([x, y, w, h], n * 4); P.set(p, n * 4); T.set(t, n * 4); n++; };
    const br = bar.getBoundingClientRect(), rr = row.getBoundingClientRect();
    const barLive = menu.hidden && rr.top >= hr.top - 1 && rr.bottom < hr.bottom;
    bar.classList.toggle("gl-live", barLive);
    if (barLive) put((br.left - hr.left) * dpr, (rr.top - hr.top) * dpr, br.width * dpr, rr.height * dpr, [(rr.height / 2) * dpr, 10 * dpr, 20 * dpr, 0.3], [1, 1, 1, 0]);
    for (const el of els) {
      const r = el.getBoundingClientRect();
      const live = n < 8 && r.width > 0 && r.top >= hr.top && r.bottom <= hr.bottom && r.bottom > 0 && r.top < innerHeight;
      el.classList.toggle("gl-live", live);
      /* strength is the last number in the second array: raise for a stronger bubble edge */
      if (live) put((r.left - hr.left) * dpr, (r.top - hr.top) * dpr, r.width * dpr, r.height * dpr, [(r.height / 2) * dpr, 1.4 * dpr, Math.min(r.height * 0.46, 24) * dpr, 0.9], [1, 1, 1, 0.05]);
    }
    const k = Math.min(1, (now - t0) / 2400);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(u.res, cv.width, cv.height);
    gl.uniform2f(u.img, img.naturalWidth, img.naturalHeight);
    gl.uniform2f(u.mouse, mx < -9000 ? -1e4 : (mx - hr.left) * dpr, (my - hr.top) * dpr);
    gl.uniform1f(u.par, scrollY * 0.25 * dpr);
    gl.uniform1f(u.zoom, 1.06 + 0.12 * Math.pow(1 - k, 3));
    gl.uniform1f(u.time, now / 1000);
    gl.uniform1f(u.dpr, dpr);
    gl.uniform1i(u.n, n);
    gl.uniform4fv(u.rect, R); gl.uniform4fv(u.prm, P); gl.uniform4fv(u.tn, T);
    gl.uniform1i(u.tex, 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (!hero.classList.contains("gl-on")) hero.classList.add("gl-on");
    raf = requestAnimationFrame(frame);
  }
  addEventListener("lite", () => { dead = true; cancelAnimationFrame(raf); raf = 0; setLive(false); bar.classList.remove("gl-live"); hero.classList.remove("gl-on"); cv.remove(); });
  const upload = () => {
    if (dead) return;
    try {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    } catch (err) {
      console.info("WebGL glass off (open the site through a local server, not file://):", err.message);
      return;
    }
    img.after(cv);
    ready = true;
    raf = requestAnimationFrame(frame);
  };
  if (img.complete && img.naturalWidth) upload();
  else img.addEventListener("load", upload, { once: true });
})();

/* ---------- Glass panels: the gloss follows the pointer (a card/photo/tile passes it on to the glass inside) ---------- */
addEventListener("pointermove", (e) => {
  const host = e.target.closest && e.target.closest(".glass, .product-card, .about-photos > div, .shot");
  if (!host) return;
  const g = host.classList.contains("glass") ? host : host.querySelector(".glass");
  if (!g) return;
  const r = g.getBoundingClientRect();
  g.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
  g.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
}, { passive: true });

/* ---------- Product cards: 3D tilt toward the pointer (mouse only; off on touch, reduced motion and lite mode) ---------- */
if (!reduce && !lite && matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.querySelectorAll(".product-card").forEach((card) => {
    let rect = null;
    card.addEventListener("pointerenter", () => { if (document.documentElement.classList.contains("lite")) return; rect = card.getBoundingClientRect(); card.style.transition = "transform .25s ease-out"; });
    card.addEventListener("pointermove", (e) => {
      if (!rect) return;
      const x = (e.clientX - rect.left) / rect.width - 0.5, y = (e.clientY - rect.top) / rect.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${(-y * 7).toFixed(2)}deg) rotateY(${(x * 7).toFixed(2)}deg) translateY(-4px)`;
      card.style.setProperty("--px", (x * 2).toFixed(2)); card.style.setProperty("--py", (y * 2).toFixed(2));
    });
    card.addEventListener("pointerleave", () => {
      rect = null; card.style.transition = "transform .8s var(--ease)"; card.style.transform = "";
      card.style.setProperty("--px", 0); card.style.setProperty("--py", 0);
    });
  });
}

/* ---------- Slow-device check: if the page really runs below ~24 fps, switch to lite mode (once) ---------- */
if (!lite && urlLite !== "0") {
  addEventListener("load", () => setTimeout(() => {
    if (document.hidden) return;
    let prev = 0; const d = [];
    const tick = (t) => {
      if (prev) d.push(t - prev);
      prev = t;
      if (d.length < 60) { requestAnimationFrame(tick); return; }
      d.sort((a, b) => a - b);
      if (d[30] > 42) { document.documentElement.classList.add("lite"); document.documentElement.classList.remove("lg-refract"); dispatchEvent(new Event("lite")); }
    };
    requestAnimationFrame(tick);
  }, 1800));
}

/* ---------- Bengali / English toggle ---------- */
const BN = {
  "About": "আমাদের কথা", "Products": "পণ্য", "Gallery": "গ্যালারি", "Contact": "যোগাযোগ",
  "Krishna Marble": "কৃষ্ণা মার্বেল",
  "Murshidabad, West Bengal": "মুর্শিদাবাদ, পশ্চিমবঙ্গ",
  "Stone that": "যে পাথর", "holds a room.": "ঘরকে সাজিয়ে তোলে।",
  "Marble, granite, tiles and sanitary ware, from the yard in Mahula Mor.": "মার্বেল, গ্রানাইট, টাইলস ও স্যানিটারি সামগ্রী — সরাসরি মহুলা মোড়ের আমাদের ইয়ার্ড থেকে।",
  "See the stone": "পাথর দেখুন", "View tiles": "টাইলস দেখুন",
  "Marble, granite, tiles, sanitary": "মার্বেল, গ্রানাইট, টাইলস, স্যানিটারি",
  "The collection, in motion.": "আমাদের সংগ্রহ, চোখের সামনে।",
  "The yard": "আমাদের ইয়ার্ড",
  "Krishna Marble is a showroom, not a slogan.": "কৃষ্ণা মার্বেল শুধু কথার কথা নয়, একটি শোরুম।",
  "From Mahula Mor we supply marble, granite, tiles and sanitary pieces for homes across Murshidabad. You walk the slabs, choose the vein, and we cut to the room.": "মহুলা মোড় থেকে আমরা মুর্শিদাবাদ জুড়ে বাড়িতে মার্বেল, গ্রানাইট, টাইলস ও স্যানিটারি সামগ্রী সরবরাহ করি। আপনি নিজে স্ল্যাব দেখে পছন্দের শিরা বেছে নিন, আমরা ঘরের মাপে কেটে দিই।",
  "What we keep": "আমাদের সংগ্রহ", "Four lines. Clear.": "চারটি বিভাগ। সহজ।",
  "Marble": "মার্বেল", "Granite": "গ্রানাইট", "Tiles": "টাইলস", "Sanitary": "স্যানিটারি",
  "Quiet, luminous slabs for floors, walls and counters.": "মেঝে, দেয়াল ও কাউন্টারের জন্য শান্ত, উজ্জ্বল স্ল্যাব।",
  "Dense, durable stone for kitchens and busy floors.": "রান্নাঘর ও ব্যস্ত মেঝের জন্য ঘন, টেকসই পাথর।",
  "Ceramic, vitrified and stone-look floor and wall tiles.": "সিরামিক, ভিট্রিফায়েড ও পাথরের মতো দেখতে মেঝে ও দেয়ালের টাইলস।",
  "Basins, closets and fittings that sit cleanly against stone.": "বেসিন, কমোড ও ফিটিংস, যা পাথরের সঙ্গে সুন্দরভাবে মানায়।",
  "Photos from the yard": "ইয়ার্ডের ছবি",
  "White marble floor": "সাদা মার্বেলের মেঝে", "Marble veining": "মার্বেলের শিরা", "Marble stair hall": "মার্বেলের সিঁড়িঘর",
  "Granite kitchen": "গ্রানাইটের রান্নাঘর", "Dark stone kitchen": "গাঢ় পাথরের রান্নাঘর", "Open kitchen": "খোলা রান্নাঘর",
  "Tiled living floor": "টাইলের লিভিং রুমের মেঝে", "Tiled hall": "টাইলের হলঘর", "Tiled sitting room": "টাইলের বসার ঘর", "Bathroom wall tiles": "বাথরুমের দেয়ালের টাইলস",
  "Marble bathroom": "মার্বেলের বাথরুম", "Stone shower": "পাথরের শাওয়ার", "Modern bath fittings": "আধুনিক বাথ ফিটিংস",
  "Visit": "আসুন", "Come see the stone in daylight.": "দিনের আলোয় পাথর দেখে যান।",
  "Mahula Mor, Murshidabad, West Bengal. WhatsApp a photo of the room, or walk the yard.": "মহুলা মোড়, মুর্শিদাবাদ, পশ্চিমবঙ্গ। ঘরের ছবি হোয়াটসঅ্যাপ করুন, অথবা সরাসরি ইয়ার্ডে আসুন।",
  "Mahula Mor, Murshidabad, West Bengal": "মহুলা মোড়, মুর্শিদাবাদ, পশ্চিমবঙ্গ",
  "Call": "কল করুন", "Maps": "ম্যাপ", "Find us": "আমাদের খুঁজুন", "Open in Google Maps": "গুগল ম্যাপে খুলুন",
  "© 2026 Krishna Marble. All rights reserved.": "© ২০২৬ কৃষ্ণা মার্বেল। সর্বস্বত্ব সংরক্ষিত।",
};
const EN = Object.fromEntries(Object.entries(BN).map(([e, b]) => [b, e]));
const SKIP = new Set(["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT"]);
const orig = new WeakMap();
let lang = "en";
try { lang = localStorage.getItem("km-lang") === "bn" ? "bn" : "en"; } catch (e) {}
function xlate(root) {
  const nodes = [];
  if (root.nodeType === 3) nodes.push(root);
  else { const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) nodes.push(n); }
  for (const n of nodes) {
    if (!n.parentElement || SKIP.has(n.parentElement.tagName)) continue;
    const raw = n.nodeValue, t = raw.trim();
    if (!t) continue;
    let o = orig.get(n);
    if (o === undefined) { o = EN[t] || t; if (!BN[o]) continue; orig.set(n, o); }
    const want = lang === "bn" ? BN[o] : o;
    if (t !== want) n.nodeValue = raw.replace(t, want);
  }
}
const langBtn = $("#lang-btn");
function applyLang(l) {
  lang = l;
  document.documentElement.lang = l === "bn" ? "bn" : "en";
  xlate(document.body);
  langBtn.querySelector(".gl").textContent = l === "bn" ? "English" : "বাংলা";
  try { localStorage.setItem("km-lang", l); } catch (e) {}
}
/* anything added later (gallery tiles, lightbox name, …) is translated as it appears */
new MutationObserver((ms) => {
  if (lang !== "bn") return;
  for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1 || n.nodeType === 3) xlate(n);
}).observe(document.body, { childList: true, subtree: true });
langBtn.addEventListener("click", () => applyLang(lang === "bn" ? "en" : "bn"));
if (lang === "bn") applyLang("bn");
