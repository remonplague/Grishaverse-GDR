/* =====================================================================
   GRISHAVERSE GDR - Il Libro della Piccola Scienza
   Il manuale come libro: un capitolo per pagina, frecce e tasti per sfogliare,
   indice laterale, link interni che scivolano al paragrafo e lo fanno brillare,
   glossario al passaggio del mouse, ricerca, prova dei dadi, classi filtrabili,
   costruttore di schede. Si apre su qualunque pagina con #libro oppure #libro/ancora.
   Il testo del libro sta in libro.html, nella stessa cartella.
   ===================================================================== */
(function () {
  "use strict";
  var W = window, d = document;
  if (W.GVLibro) return;

  var BASE = W.GV_LIBRO_BASE || (function () {
    var s = d.querySelector('script[src*="libro/libro.js"]');
    return s ? s.src.replace(/libro\.js.*$/, "") : "";
  })();
  var KEY = "gv:libro-pos";
  var root, stage, pages, side, bar, where, tip, results, sinput, chapters = [], cur = -1, data = null, loaded = false, loading = false;
  var pending = null, lastFocus = null, spy = null, index = null;

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function fold(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  var reduce = W.matchMedia && W.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ICO = {
    toc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h11M4 18h16" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    x: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    l: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    r: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>',
    find: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="1.3"/></svg>',
    ecl: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" fill="currentColor"/><circle cx="15.4" cy="10" r="6.3" fill="var(--page)"/></svg>'
  };

  /* ------------------------------------------------------------ struttura */
  function build() {
    if (root) return;
    root = d.createElement("div");
    root.className = "lb-wrap";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-label", "Il Libro della Piccola Scienza");
    root.hidden = true;
    root.innerHTML =
      '<div class="lb-top">' +
      '<button type="button" class="lb-ib lb-toc-btn" aria-label="Indice" aria-expanded="false">' + ICO.toc + '<span>Indice</span></button>' +
      '<div class="lb-title"><span class="lb-ecl">' + ICO.ecl + '</span><b>Il Libro della Piccola Scienza</b><span class="lb-where"></span></div>' +
      '<label class="lb-search"><span class="lb-sr">Cerca nel libro</span>' + ICO.find + '<input type="search" placeholder="Cerca nel libro" autocomplete="off"></label>' +
      '<button type="button" class="lb-ib lb-close" aria-label="Chiudi il libro"><span>Chiudi</span>' + ICO.x + '</button>' +
      '</div>' +
      '<div class="lb-progress" aria-hidden="true"><i></i></div>' +
      '<div class="lb-body">' +
      '<nav class="lb-side" aria-label="Indice del libro"></nav>' +
      '<main class="lb-stage" tabindex="-1"><div class="lb-pages"><p class="lb-loading">Le pagine si stanno aprendo&hellip;</p></div></main>' +
      '</div>' +
      '<div class="lb-pager">' +
      '<button type="button" class="lb-ib lb-prev">' + ICO.l + '<span></span></button>' +
      '<span class="lb-count"></span>' +
      '<button type="button" class="lb-ib lb-next"><span></span>' + ICO.r + '</button>' +
      '</div>' +
      '<div class="lb-results" hidden role="listbox" aria-label="Risultati della ricerca"></div>' +
      '<div class="lb-tip" role="tooltip" hidden></div>';
    d.body.appendChild(root);
    stage = $(".lb-stage", root);
    pages = $(".lb-pages", root);
    side = $(".lb-side", root);
    bar = $(".lb-progress i", root);
    where = $(".lb-where", root);
    tip = $(".lb-tip", root);
    results = $(".lb-results", root);
    sinput = $(".lb-search input", root);

    $(".lb-close", root).addEventListener("click", close);
    $(".lb-prev", root).addEventListener("click", function () { go(cur - 1, -1); });
    $(".lb-next", root).addEventListener("click", function () { go(cur + 1, 1); });
    $(".lb-toc-btn", root).addEventListener("click", function () {
      var on = !root.classList.contains("toc-open");
      root.classList.toggle("toc-open", on);
      this.setAttribute("aria-expanded", on ? "true" : "false");
    });
    root.addEventListener("click", onClick);
    root.addEventListener("mouseover", onOver);
    root.addEventListener("mouseout", onOut);
    stage.addEventListener("scroll", onScroll, { passive: true });
    sinput.addEventListener("input", debounce(search, 140));
    sinput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var a = $("a", results); if (a) { e.preventDefault(); a.click(); } }
      if (e.key === "ArrowDown") { var b = $("a", results); if (b) { e.preventDefault(); b.focus(); } }
    });
    results.addEventListener("keydown", function (e) {
      var as = $$("a", results), i = as.indexOf(d.activeElement);
      if (e.key === "ArrowDown" && i < as.length - 1) { e.preventDefault(); as[i + 1].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? as[i - 1] : sinput).focus(); }
    });
    // scorrimento laterale col dito
    var tx = 0, ty = 0;
    stage.addEventListener("touchstart", function (e) { var t = e.touches[0]; tx = t.clientX; ty = t.clientY; }, { passive: true });
    stage.addEventListener("touchend", function (e) {
      var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 45 && !e.target.closest("pre, .lb-tw, input, .lb-builder")) go(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
    }, { passive: true });
  }

  function debounce(fn, ms) { var t; return function () { var a = arguments, s = this; clearTimeout(t); t = setTimeout(function () { fn.apply(s, a); }, ms); }; }

  /* ------------------------------------------------------------ caricamento */
  function load(cb) {
    if (loaded) return cb();
    pending = cb;
    if (loading) return;
    loading = true;
    fetch(BASE + "libro.html").then(function (r) { if (!r.ok) throw new Error(r.status); return r.text(); }).then(function (html) {
      pages.innerHTML = html;
      var dj = $("#lb-data", pages);
      try { data = JSON.parse(dj.textContent); } catch (e) { data = {}; }
      chapters = $$(".lb-ch", pages);
      chapters.forEach(function (c) { c.hidden = true; c.setAttribute("tabindex", "-1"); });
      buildSide();
      widgets();
      resume();
      loaded = true;
      var f = pending; pending = null; if (f) f();
    }).catch(function () {
      pages.innerHTML = '<p class="lb-loading">Le pagine non si aprono: la Faglia ha inghiottito il libro. Riprova tra poco.</p>';
      loading = false;
    });
  }

  function buildSide() {
    side.innerHTML = '<ol>' + chapters.map(function (c, i) {
      var subs = $$("h3[id]", c).map(function (h) {
        return '<li><a href="#' + h.id + '">' + esc(h.textContent) + "</a></li>";
      }).join("");
      var n = c.getAttribute("data-num");
      return '<li class="lb-side-ch" data-i="' + i + '"><a href="#' + c.id + '"><span>' + (n || "&#9679;") + "</span>" + esc(c.getAttribute("data-title")) + "</a>" + (subs ? "<ol>" + subs + "</ol>" : "") + "</li>";
    }).join("") + "</ol>";
  }

  function resume() {
    var last = store(KEY);
    if (!last || last === "ch-copertina") return;
    var el = d.getElementById(last), cover = $(".lb-cover-in", pages);
    if (!el || !cover) return;
    var h = el.matches("h3, h4") ? el.textContent : (el.closest(".lb-ch") || el).getAttribute("data-title");
    var p = d.createElement("p");
    p.className = "lb-resume";
    p.innerHTML = '<a class="lb-btn" href="#' + last + '">Riprendi da: ' + esc(h) + "</a>";
    cover.appendChild(p);
  }

  /* ------------------------------------------------------------ apertura e navigazione */
  function open(anchor) {
    build();
    if (root.hidden) {
      lastFocus = d.activeElement;
      root.hidden = false;
      d.documentElement.classList.add("lb-open");
      requestAnimationFrame(function () { root.classList.add("is-in"); });
      d.addEventListener("keydown", onKey);
    }
    load(function () { goAnchor(anchor || "ch-copertina", true); });
  }

  function close() {
    if (!root || root.hidden) return;
    root.classList.remove("is-in", "toc-open");
    hideTip(); results.hidden = true;
    d.removeEventListener("keydown", onKey);
    setTimeout(function () { root.hidden = true; d.documentElement.classList.remove("lb-open"); }, reduce ? 0 : 320);
    if (/^#libro/.test(location.hash)) history.replaceState(null, "", location.pathname + location.search);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  function go(i, dir, then) {
    if (i < 0 || i >= chapters.length || !loaded) return;
    if (i === cur) { if (then) then(); return; }
    var old = chapters[cur], nu = chapters[i];
    dir = dir || (i > cur ? 1 : -1);
    if (old) { old.hidden = true; old.classList.remove("lb-in-r", "lb-in-l"); }
    nu.hidden = false;
    if (!reduce) { nu.classList.remove("lb-in-r", "lb-in-l"); void nu.offsetWidth; nu.classList.add(dir > 0 ? "lb-in-r" : "lb-in-l"); }
    cur = i;
    stage.scrollTop = 0;
    updateChrome();
    watch();
    if (then) then(); else { hash(nu.id); store(KEY, nu.id); }
  }

  function goAnchor(id, instant) {
    if (results) results.hidden = true;
    hideTip();
    var el = d.getElementById(id);
    if (!el || !pages.contains(el)) el = chapters[0];
    var ch = el.closest(".lb-ch"), i = chapters.indexOf(ch);
    var cls = el.closest(".lb-class");
    if (cls && !cls.classList.contains("is-open")) toggleCard(cls, true);
    go(i, null, function () {
      if (el !== ch) {
        var top = el.getBoundingClientRect().top - stage.getBoundingClientRect().top + stage.scrollTop - 34;
        stage.scrollTo({ top: top, behavior: instant || reduce ? "auto" : "smooth" });
        glow(cls && el === cls ? cls : el);
      } else stage.scrollTop = 0;
      hash(id); store(KEY, id);
    });
    root.classList.remove("toc-open");
  }

  function glow(el) {
    el.classList.remove("lb-glow"); void el.offsetWidth; el.classList.add("lb-glow");
    setTimeout(function () { el.classList.remove("lb-glow"); }, 2400);
  }

  function hash(id) {
    var h = id === "ch-copertina" ? "#libro" : "#libro/" + id;
    if (location.hash !== h) history.replaceState(null, "", location.pathname + location.search + h);
  }

  function updateChrome() {
    var c = chapters[cur], prev = chapters[cur - 1], next = chapters[cur + 1];
    var n = c.getAttribute("data-num");
    where.textContent = n ? n + " · " + c.getAttribute("data-title") : "";
    var pb = $(".lb-prev", root), nb = $(".lb-next", root);
    pb.disabled = !prev; nb.disabled = !next;
    $("span", pb).textContent = prev ? (prev.getAttribute("data-num") ? prev.getAttribute("data-num") + " · " : "") + prev.getAttribute("data-title") : "";
    $("span", nb).textContent = next ? next.getAttribute("data-num") + " · " + next.getAttribute("data-title") : "";
    $(".lb-count", root).textContent = (cur + 1) + " / " + chapters.length;
    $$(".lb-side-ch", side).forEach(function (li) { li.classList.toggle("is-cur", +li.getAttribute("data-i") === cur); });
    onScroll();
  }

  function onScroll() {
    if (!loaded || cur < 0) return;
    var max = stage.scrollHeight - stage.clientHeight, f = max > 0 ? stage.scrollTop / max : 1;
    bar.style.width = ((cur + f) / chapters.length * 100).toFixed(2) + "%";
  }

  function watch() {
    if (spy) spy.disconnect();
    if (!("IntersectionObserver" in W)) return;
    var hs = $$("h3[id]", chapters[cur]);
    spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        $$(".lb-side a.is-here", side).forEach(function (a) { a.classList.remove("is-here"); });
        var a = $('.lb-side a[href="#' + e.target.id + '"]', side);
        if (a) { a.classList.add("is-here"); store(KEY, e.target.id); }
      });
    }, { root: stage, rootMargin: "0px 0px -70% 0px" });
    hs.forEach(function (h) { spy.observe(h); });
  }

  function onKey(e) {
    if (root.hidden) return;
    var typing = /INPUT|TEXTAREA|SELECT/.test((e.target || {}).tagName || "");
    if (e.key === "Escape") {
      if (!tip.hidden) return hideTip();
      if (!results.hidden) { results.hidden = true; return; }
      if (root.classList.contains("toc-open")) { root.classList.remove("toc-open"); return; }
      return close();
    }
    if (typing) return;
    if (e.key === "ArrowRight") { e.preventDefault(); go(cur + 1, 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur - 1, -1); }
    if (e.key === "/") { e.preventDefault(); sinput.focus(); }
  }

  /* ------------------------------------------------------------ clic */
  function onClick(e) {
    var t = e.target;
    var a = t.closest("a[href]");
    if (a && root.contains(a)) {
      var href = a.getAttribute("href");
      if (href.charAt(0) === "#" && href.length > 1) {
        e.preventDefault();
        results.hidden = true; hideTip();
        goAnchor(decodeURIComponent(href.slice(1).replace(/^libro\//, "")));
        return;
      }
    }
    var h = t.closest(".lb-class-h");
    if (h) { toggleCard(h.parentNode); return; }
    var f = t.closest(".lb-filter button");
    if (f) { filter(f.getAttribute("data-f")); return; }
    var c = t.closest("[data-copy]");
    if (c) { copy(c); return; }
    var b = t.closest("[data-build]");
    if (b) { builderPick(b.getAttribute("data-build")); goAnchor("costruttore"); return; }
    var g = t.closest("dfn.lb-g");
    if (g) { showTip(g, true); return; }
    if (!t.closest(".lb-tip")) hideTip();
    if (!t.closest(".lb-results, .lb-search")) results.hidden = true;
  }

  function toggleCard(card, force) {
    var on = force === undefined ? !card.classList.contains("is-open") : force;
    card.classList.toggle("is-open", on);
    var h = $(".lb-class-h", card); if (h) h.setAttribute("aria-expanded", on ? "true" : "false");
  }

  function copy(btn) {
    var box = btn.closest(".lb-tpl, .lb-out"), pre = box && $("pre, textarea", box);
    if (!pre) return;
    var text = pre.value !== undefined && pre.tagName === "TEXTAREA" ? pre.value : pre.textContent;
    var done = function () { var o = btn.textContent; btn.textContent = "Copiato"; btn.classList.add("is-done"); setTimeout(function () { btn.textContent = o; btn.classList.remove("is-done"); }, 1600); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, function () { fallback(text); done(); });
    else { fallback(text); done(); }
  }
  function fallback(text) {
    var t = d.createElement("textarea"); t.value = text; t.style.position = "fixed"; t.style.opacity = "0";
    root.appendChild(t); t.select(); try { d.execCommand("copy"); } catch (e) {} t.remove();
  }

  /* ------------------------------------------------------------ filtro delle classi */
  function filter(ord, q) {
    var box = $("#elenco-classi", pages) ? $("#ch-classi", pages) : pages;
    $$(".lb-filter button", box).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-f") === (ord || "")); });
    var inp = $(".lb-filter input", box);
    q = fold(q !== undefined ? q : inp ? inp.value : "");
    var shown = 0;
    $$("#ch-classi .lb-class", pages).forEach(function (c) {
      var okO = !ord || c.getAttribute("data-ord") === ord;
      var okQ = !q || fold(c.textContent).indexOf(q) > -1;
      c.hidden = !(okO && okQ);
      if (!c.hidden) shown++;
      if (q && okO && okQ) toggleCard(c, true);
    });
    $$("#ch-classi .lb-ordh", pages).forEach(function (h) {
      var o = h.getAttribute("data-ordh");
      h.hidden = !$$('#ch-classi .lb-class[data-ord="' + o + '"]', pages).some(function (c) { return !c.hidden; });
    });
    var em = $("#ch-classi .lb-empty", pages); if (em) em.hidden = shown > 0;
    filter.ord = ord || "";
  }

  /* ------------------------------------------------------------ glossario */
  var tipFor = null, tipHide = null;
  function onOver(e) {
    var g = e.target.closest && e.target.closest("dfn.lb-g");
    if (g) { clearTimeout(tipHide); showTip(g); }
    else if (e.target.closest && e.target.closest(".lb-tip")) clearTimeout(tipHide);
  }
  function onOut(e) {
    var g = e.target.closest && e.target.closest("dfn.lb-g, .lb-tip");
    if (g && !(e.relatedTarget && e.relatedTarget.closest && e.relatedTarget.closest("dfn.lb-g, .lb-tip"))) tipHide = setTimeout(hideTip, 260);
  }
  function showTip(g) {
    var k = g.getAttribute("data-g"), v = data && data.gloss && data.gloss[k];
    if (!v) return;
    tipFor = g;
    tip.innerHTML = "<b>" + esc(v[0]) + "</b><span>" + esc(v[1]) + "</span>" +
      '<a href="#gl-' + k + '">Nel glossario</a>' + (v[2] ? ' &middot; <a href="#' + v[2] + '">Leggi</a>' : "");
    tip.hidden = false;
    var r = g.getBoundingClientRect(), w = Math.min(300, W.innerWidth - 24);
    tip.style.width = w + "px";
    var left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, W.innerWidth - w - 12));
    var top = r.bottom + 10;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
    var th = tip.offsetHeight;
    if (top + th > W.innerHeight - 12) tip.style.top = Math.max(12, r.top - th - 10) + "px";
  }
  function hideTip() { if (tip) tip.hidden = true; tipFor = null; }

  /* ------------------------------------------------------------ ricerca */
  function buildIndex() {
    index = [];
    chapters.forEach(function (c) {
      var title = (c.getAttribute("data-num") ? c.getAttribute("data-num") + " · " : "") + c.getAttribute("data-title");
      $$("h3[id]", c).forEach(function (h) {
        var txt = h.textContent, n = h.nextElementSibling, body = [];
        while (n && n.tagName !== "H3") { if (!n.classList.contains("lb-class")) body.push(n.textContent); n = n.nextElementSibling; }
        index.push({ id: h.id, t: txt, ch: title, b: body.join(" ").replace(/\s+/g, " ") });
      });
      $$(".lb-class[id]", c).forEach(function (k) {
        index.push({ id: k.id, t: $(".lb-class-n", k).firstChild.textContent.trim(), ch: title, b: k.textContent.replace(/\s+/g, " ") });
      });
      $$(".lb-gloss > div[id]", c).forEach(function (k) {
        index.push({ id: k.id, t: $("dt", k).textContent, ch: title, b: $("dd", k).textContent });
      });
    });
  }
  function search() {
    var q = fold(sinput.value.trim());
    if (q.length < 2) { results.hidden = true; return; }
    if (!index) buildIndex();
    var words = q.split(/\s+/), hits = [];
    index.forEach(function (it) {
      var ft = fold(it.t), fb = fold(it.b), score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i];
        if (ft.indexOf(w) > -1) score += 10;
        else if (fb.indexOf(w) > -1) score += 1;
        else return;
      }
      hits.push({ it: it, s: score, fb: fb });
    });
    hits.sort(function (a, b) { return b.s - a.s; });
    if (!hits.length) { results.innerHTML = '<p class="lb-noresult">Niente, nemmeno nella Faglia.</p>'; results.hidden = false; return; }
    results.innerHTML = hits.slice(0, 12).map(function (h) {
      var p = h.fb.indexOf(words[0]), from = Math.max(0, p - 50), snip = p > -1 ? h.it.b.substr(from, 150) : h.it.b.substr(0, 120);
      var hl = esc(snip);
      words.forEach(function (w) {
        if (w.length < 2) return;
        var re = new RegExp("(" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")", "ig");
        hl = hl.replace(re, "<mark>$1</mark>");
      });
      return '<a href="#' + h.it.id + '" role="option"><b>' + esc(h.it.t) + "</b><small>" + esc(h.it.ch) + "</small><span>" + (from > 0 ? "&hellip;" : "") + hl + "&hellip;</span></a>";
    }).join("");
    results.hidden = false;
  }

  /* ------------------------------------------------------------ widget */
  function widgets() {
    $$('[data-w="dice"]', pages).forEach(dice);
    $$('[data-w="builder"]', pages).forEach(builder);
    var inp = $("#ch-classi .lb-filter input", pages);
    if (inp) inp.addEventListener("input", debounce(function () { filter(filter.ord || "", inp.value); }, 120));
  }

  /* -- i dadi */
  var POS = {
    controllata: ["Non ci riesci: puoi riprovare in posizione rischiosa, o lasciar perdere.", "Ci riesci, con una piccola complicazione o con effetto ridotto.", "Ci riesci."],
    rischiosa: ["Va male: una ferita, una complicazione, una posizione peggiore, un'occasione persa.", "Ci riesci, ma paghi una conseguenza.", "Ci riesci."],
    disperata: ["Va molto male: una ferita grave, una complicazione seria, un'occasione persa per sempre. (Segna 1 esperienza.)", "Ci riesci, ma paghi una conseguenza seria. (Segna 1 esperienza.)", "Ci riesci. (Segna 1 esperienza.)"]
  };
  function face(n) {
    var P = { 1: [[12, 12]], 2: [[7, 7], [17, 17]], 3: [[7, 7], [12, 12], [17, 17]], 4: [[7, 7], [17, 7], [7, 17], [17, 17]], 5: [[7, 7], [17, 7], [12, 12], [7, 17], [17, 17]], 6: [[7, 6], [17, 6], [7, 12], [17, 12], [7, 18], [17, 18]] };
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="1.5" width="21" height="21" rx="1" fill="none" stroke="currentColor" stroke-width="1"/>' +
      P[n].map(function (p) { return '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="1.9" fill="currentColor"/>'; }).join("") + "</svg>";
  }
  function dice(box) {
    var st = { n: 2, pos: "rischiosa" };
    box.innerHTML =
      '<div class="lb-dice-ctl"><div class="lb-seg" role="group" aria-label="Pallini nell\'azione"><span>Pallini</span>' +
      [0, 1, 2, 3, 4].map(function (n) { return '<button type="button" data-n="' + n + '">' + n + "</button>"; }).join("") +
      '</div><div class="lb-seg" role="group" aria-label="Posizione"><span>Posizione</span>' +
      ["controllata", "rischiosa", "disperata"].map(function (p) { return '<button type="button" data-p="' + p + '">' + p + "</button>"; }).join("") +
      '</div><div class="lb-seg" role="group" aria-label="Dadi in più"><span>In più</span>' +
      '<button type="button" data-x="aiuto" aria-pressed="false">aiuto</button><button type="button" data-x="sforzo" aria-pressed="false">sforzo</button><button type="button" data-x="patto" aria-pressed="false">patto</button></div>' +
      '<button type="button" class="lb-btn is-gold lb-roll">Tira</button></div>' +
      '<div class="lb-dice-out" aria-live="polite"><div class="lb-dice-row"></div><p class="lb-dice-res">Scegli e tira.</p><p class="lb-dice-cost"></p></div>';
    var x = { aiuto: false, sforzo: false, patto: false };
    function paint() {
      $$("[data-n]", box).forEach(function (b) { b.classList.toggle("is-on", +b.getAttribute("data-n") === st.n); });
      $$("[data-p]", box).forEach(function (b) { b.classList.toggle("is-on", b.getAttribute("data-p") === st.pos); });
      $$("[data-x]", box).forEach(function (b) { var on = x[b.getAttribute("data-x")]; b.classList.toggle("is-on", on); b.setAttribute("aria-pressed", on ? "true" : "false"); });
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-n")) st.n = +b.getAttribute("data-n");
      if (b.hasAttribute("data-p")) st.pos = b.getAttribute("data-p");
      if (b.hasAttribute("data-x")) x[b.getAttribute("data-x")] = !x[b.getAttribute("data-x")];
      if (b.classList.contains("lb-roll")) roll();
      paint();
    });
    function roll() {
      var extra = (x.aiuto ? 1 : 0) + (x.sforzo ? 1 : 0) + (x.patto ? 1 : 0);
      var total = st.n + extra, zero = total === 0, k = zero ? 2 : total;
      var vals = []; for (var i = 0; i < k; i++) vals.push(1 + Math.floor(Math.random() * 6));
      var row = $(".lb-dice-row", box), res = $(".lb-dice-res", box), cost = $(".lb-dice-cost", box);
      var ticks = reduce ? 0 : 7, t = 0;
      res.textContent = "…"; cost.textContent = "";
      (function spin() {
        if (t < ticks) {
          row.innerHTML = vals.map(function () { return '<span class="lb-die is-spin">' + face(1 + Math.floor(Math.random() * 6)) + "</span>"; }).join("");
          t++; return setTimeout(spin, 70);
        }
        var keep = zero ? Math.min.apply(null, vals) : Math.max.apply(null, vals), sixes = vals.filter(function (v) { return v === 6; }).length;
        var kept = false;
        row.innerHTML = vals.map(function (v) {
          var on = !kept && v === keep; if (on) kept = true;
          return '<span class="lb-die' + (on ? " is-kept" : "") + '">' + face(v) + "</span>";
        }).join("");
        var lvl = keep === 6 ? 2 : keep >= 4 ? 1 : 0, crit = !zero && sixes >= 2;
        res.innerHTML = "<b>" + (crit ? "Critico" : keep === 6 ? "Successo pieno" : keep >= 4 ? "Successo parziale" : "Esito negativo") + "</b> " +
          (crit ? "Ci riesci con un effetto superiore." : POS[st.pos][lvl]) + (zero ? " <i>(zero pallini: tieni il dado più basso)</i>" : "");
        var c = [];
        if (x.aiuto) c.push("chi ti aiuta prende 1 stress");
        if (x.sforzo) c.push("prendi 2 stress");
        if (x.patto) c.push("il guaio del patto succede comunque");
        cost.textContent = c.length ? "E poi: " + c.join("; ") + "." : "";
      })();
    }
    paint();
  }

  /* -- il costruttore di schede */
  var B = null;
  function builderPick(id) { if (B) B.pick(id); }
  function builder(box) {
    if (!data || !data.classi) return;
    var C = {}; data.classi.forEach(function (c) { C[c.id] = c; });
    var st = { cls: "", add: {}, ab: "", friend: "", rival: "", her: "", bg: "", vice: "", name: "", nick: "" };
    var groups = {}; data.classi.forEach(function (c) { (groups[c.ordNome] = groups[c.ordNome] || []).push(c); });
    function opts(list, ph) { return '<option value="">' + ph + "</option>" + list.map(function (v) { return '<option value="' + esc(v) + '">' + esc(v) + "</option>"; }).join(""); }
    box.innerHTML =
      '<div class="lb-b-grid">' +
      '<label><span>Nome</span><input data-k="name" type="text" placeholder="Lukian Starkov"></label>' +
      '<label><span>Soprannome</span><input data-k="nick" type="text" placeholder="facoltativo"></label>' +
      '<label class="is-wide"><span>Classe</span><select data-k="cls"><option value="">Scegli una classe</option>' +
      Object.keys(groups).map(function (g) { return '<optgroup label="' + esc(g) + '">' + groups[g].map(function (c) { return '<option value="' + c.id + '">' + esc(c.nome) + "</option>"; }).join("") + "</optgroup>"; }).join("") +
      '</select></label>' +
      '<label><span>Eredità</span><select data-k="her">' + opts(data.eredita, "Da dove viene") + "</select></label>" +
      '<label><span>Retroterra</span><select data-k="bg">' + opts(data.retro, "Che cosa faceva") + "</select></label>" +
      '<label><span>Vizio</span><select data-k="vice">' + opts(data.vizi, "Che cosa lo rimette in piedi") + "</select></label>" +
      "</div>" +
      '<p class="lb-b-note" data-unique hidden>Classe unica: nel mondo ce n\'è una sola, e la assegna lo staff. Chiedete in Bacheca prima di scrivere la scheda.</p>' +
      '<div class="lb-b-dots"><div class="lb-b-head"><b>Pallini</b><span class="lb-b-left"></span><span class="lb-b-models"></span></div><div class="lb-b-acts"></div></div>' +
      '<div class="lb-b-grid"><label class="is-wide"><span>Abilità speciale</span><select data-k="ab"><option value="">Scegli prima la classe</option></select></label>' +
      '<label><span>Amico stretto</span><select data-k="friend"><option value="">—</option></select></label>' +
      '<label><span>Rivale</span><select data-k="rival"><option value="">—</option></select></label></div>' +
      '<div class="lb-out"><div class="lb-tpl-h"><span>La tua scheda</span><span class="lb-b-check"></span><button type="button" class="lb-btn" data-copy>Copia</button></div><textarea readonly rows="14" aria-label="La scheda compilata"></textarea>' +
      '<p class="lb-b-go"><a class="lb-btn is-gold" data-new target="_top">Apri una nuova scheda</a></p></div>';
    var rev = (W.WG_CONFIG && W.WG_CONFIG.sheetSections && W.WG_CONFIG.sheetSections[1]) || "";
    var go = $("[data-new]", box);
    if (rev) go.href = "/?act=Post&CODE=00&f=" + rev; else go.remove();

    box.addEventListener("input", function (e) { var k = e.target.getAttribute("data-k"); if (!k) return; st[k] = e.target.value; if (k === "cls") reset(); paint(); });
    box.addEventListener("change", function (e) { var k = e.target.getAttribute("data-k"); if (!k) return; st[k] = e.target.value; if (k === "cls") reset(); paint(); });
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var a = b.getAttribute("data-a");
      if (a) { var dlt = +b.getAttribute("data-d"); st.add[a] = Math.max(0, (st.add[a] || 0) + dlt); paint(); }
      var m = b.getAttribute("data-m");
      if (m !== null && st.cls) { var md = C[st.cls].modelli[+m]; st.add = JSON.parse(JSON.stringify(md[1])); st.ab = md[2]; $('[data-k="ab"]', box).value = st.ab; paint(); }
    });
    function reset() {
      st.add = {}; st.ab = ""; st.friend = ""; st.rival = "";
      var c = C[st.cls];
      $('[data-k="ab"]', box).innerHTML = c ? '<option value="">Scegli un\'abilità</option>' + c.abilita.map(function (a) { return '<option>' + esc(a) + "</option>"; }).join("") : '<option value="">Scegli prima la classe</option>';
      ["friend", "rival"].forEach(function (k) { $('[data-k="' + k + '"]', box).innerHTML = '<option value="">—</option>' + (c ? c.contatti.map(function (a) { return "<option>" + esc(a) + "</option>"; }).join("") : ""); });
      $(".lb-b-models", box).innerHTML = c ? "Modelli: " + c.modelli.map(function (m, i) { return '<button type="button" class="lb-chip" data-m="' + i + '">' + esc(m[0]) + "</button>"; }).join("") : "";
      $("[data-unique]", box).hidden = !(c && c.unico);
    }
    function paint() {
      var c = C[st.cls], start = c ? c.start : {}, used = 0;
      Object.keys(st.add).forEach(function (k) { used += st.add[k]; });
      var left = 4 - used;
      $(".lb-b-left", box).textContent = c ? (left >= 0 ? "da distribuire: " + left : "troppi: " + -left) : "scegli una classe";
      $(".lb-b-left", box).classList.toggle("is-bad", left < 0);
      $(".lb-b-acts", box).innerHTML = data.azioni.map(function (g) {
        return '<div class="lb-b-att"><h6>' + esc(g[1]) + "</h6>" + g[2].map(function (a) {
          var s = start[a[0]] || 0, x = st.add[a[0]] || 0, tot = s + x;
          var dots = ""; for (var i = 0; i < 4; i++) dots += '<i class="' + (i < s ? "is-start" : i < tot ? "is-add" : "") + '"></i>';
          return '<div class="lb-b-act' + (tot > 2 ? " is-bad" : "") + '"><span>' + esc(a[1]) + '</span><span class="lb-b-d" aria-label="' + tot + ' pallini">' + dots + "</span>" +
            '<button type="button" data-a="' + a[0] + '" data-d="-1" aria-label="Togli un pallino a ' + esc(a[1]) + '"' + (!c || x < 1 ? " disabled" : "") + ">&minus;</button>" +
            '<button type="button" data-a="' + a[0] + '" data-d="1" aria-label="Aggiungi un pallino a ' + esc(a[1]) + '"' + (!c || left < 1 || tot >= 2 ? " disabled" : "") + ">+</button></div>";
        }).join("") + "</div>";
      }).join("");
      var probs = [];
      if (!c) probs.push("manca la classe");
      else {
        if (left > 0) probs.push("restano " + left + " pallini");
        if (left < 0) probs.push("troppi pallini");
        if (!st.ab) probs.push("manca l'abilità");
      }
      if (!st.name) probs.push("manca il nome");
      $(".lb-b-check", box).textContent = probs.length ? probs.join(" · ") : "pronta";
      $(".lb-b-check", box).classList.toggle("is-ok", !probs.length);
      $("textarea", box).value = sheet(c, start);
    }
    function sheet(c, start) {
      var ord = c ? (c.ordine === "otkazatsya" ? "Otkazat'sya" : c.ordine === "evocatori" ? "Etherealki" : c.ordNome) : "";
      var t = data.scheda;
      function set(f, v) { t = t.replace(new RegExp("^" + f + ":.*$", "m"), f + ": " + v); }
      set("Nome", st.name || "");
      set("Soprannome", st.nick || "");
      if (c) { set("Classe", c.nome); set("Ordine", ord); }
      if (st.her) set("Nazione", st.her);
      if (st.bg) set("Background", st.bg);
      if (st.vice) set("Vizio", st.vice);
      data.azioni.forEach(function (g) { g[2].forEach(function (a) { set(a[1], (start[a[0]] || 0) + (st.add[a[0]] || 0)); }); });
      set("Abilità speciali", st.ab || "");
      t = t.replace("- Nome | amico stretto", "- " + (st.friend || "Nome") + " | amico stretto").replace("- Nome | rivale", "- " + (st.rival || "Nome") + " | rivale");
      return t;
    }
    B = { pick: function (id) { var s = $('[data-k="cls"]', box); s.value = id; st.cls = id; reset(); paint(); } };
    paint();
  }

  /* ------------------------------------------------------------ porte d'ingresso */
  function route() {
    var m = /^#libro(?:\/(.+))?$/.exec(location.hash);
    if (m) open(m[1] ? decodeURIComponent(m[1]) : null);
  }
  W.addEventListener("hashchange", route);
  d.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || (root && root.contains(a))) return;
    var h = a.getAttribute("href"), i = h.indexOf("#libro");
    if (i < 0) return;
    var path = h.slice(0, i);
    if (path && path.replace(/^https?:\/\/[^/]+/, "") !== location.pathname && path.replace(/^https?:\/\/[^/]+/, "") !== location.pathname + location.search) return;
    e.preventDefault();
    var m = /^#libro(?:\/(.+))?$/.exec(h.slice(i));
    open(m && m[1] ? decodeURIComponent(m[1]) : null);
  });

  W.GVLibro = { open: open, close: close };
  route();
})();
