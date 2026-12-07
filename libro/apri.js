/* GRISHAVERSE GDR - apre il Libro della Piccola Scienza (#libro, #libro/ancora).
   Carica libro.css, libro.js e libro.html dalla stessa cartella solo quando servono. */
(function () {
  var W = window, d = document;
  if (W.GV_LIBRO_APRI) return;
  W.GV_LIBRO_APRI = 1;
  if (!W.GV_LIBRO_BASE) {
    var s = d.currentScript || d.querySelector('script[src*="libro/apri.js"]') || d.querySelector('script[src*="Grishaverse-GDR@"][src*="gv.js"]');
    W.GV_LIBRO_BASE = s ? s.src.replace(/(libro\/apri|gv)\.js.*$/, "") + "libro/" : "";
  }
  function need() {
    if (W.GVLibro || need.on) return;
    need.on = 1;
    var l = d.createElement("link");
    l.rel = "stylesheet";
    l.href = W.GV_LIBRO_BASE + "libro.css";
    d.head.appendChild(l);
    var j = d.createElement("script");
    j.src = W.GV_LIBRO_BASE + "libro.js";
    d.head.appendChild(j);
  }
  W.GVLibroApri = function (anchor) {
    if (W.GVLibro) return W.GVLibro.open(anchor);
    location.hash = "#libro" + (anchor ? "/" + anchor : "");
    need();
  };
  if (/^#libro/.test(location.hash)) need();
  W.addEventListener("hashchange", function () { if (/^#libro/.test(location.hash)) need(); });
  d.addEventListener("click", function (e) {
    if (W.GVLibro) return;
    var a = e.target.closest && e.target.closest('a[href*="#libro"]');
    if (!a) return;
    var h = a.getAttribute("href"), i = h.indexOf("#libro"), path = h.slice(0, i).replace(/^https?:\/\/[^/]+/, "");
    if (path && path !== location.pathname && path !== location.pathname + location.search) return;
    e.preventDefault();
    location.hash = h.slice(i);
    need();
  });
})();
