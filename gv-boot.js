/* Grishaverse GDR - avvio (grishaverseprove.forumfree.it). Codice di Skylark. Tutti i diritti riservati.
   Si carica per primo dal riquadro "in cima": prepara i dati salvati, il tema (Sole o Ombra)
   e l'ingresso riservato: la Faglia d'Ombra, che si apre solo davanti alla luce. */
(function () {
  /* I dati salvati nel browser prendono il prefisso "gv:", cosi' non si mescolano con quelli
     di altri forum sulle pagine condivise di msg.forumfree.it */
  try {
    var P = /^(wg|al|olf)[-_]/, S = Storage.prototype;
    ['getItem', 'setItem', 'removeItem'].forEach(function (m) {
      var o = S[m];
      S[m] = function (k) {
        var a = [].slice.call(arguments);
        if (typeof k === 'string' && P.test(k)) a[0] = 'gv:' + k;
        return o.apply(this, a);
      };
    });
  } catch (e) {}
  var H = document.documentElement;
  /* segnale per la base di emergenza in "Colori e stili": la grafica completa e' arrivata */
  H.classList.add('olf-skin', 'gv-skin');
  /* tema: Ombra (predefinito) o Sole */
  try { if (localStorage.getItem('wg-theme') === 'light') H.classList.add('wg-light'); } catch (e) {}
  /* ingresso riservato: chi non ha un account vede solo la Faglia */
  var b = document.body;
  if (!b || !/(^|\s)guest(\s|$)/.test(b.className)) return;
  if (/[?&]act=(Login|Reg|Lost_?Pass|Activate|Privacy)/i.test(location.search)) return;
  H.classList.add('al-locked');
  var RM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var gold = '#e2c27a', ink = '#0d0c0e';
  var noise = 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'240\' height=\'240\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'.85\' numOctaves=\'3\'/%3E%3CfeColorMatrix values=\'0 0 0 0 1 0 0 0 0 .95 0 0 0 0 .85 0 0 0 .07 0\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")';
  var css = document.createElement('style');
  css.textContent =
    '#al-gate{display:none}' +
    'html.al-locked body>*:not(#al-gate){display:none!important}' +
    'html.al-locked body{overflow:hidden!important;padding:0!important;background:' + ink + '!important}' +
    'html.al-locked body::before,html.al-locked body::after{content:none!important}' +
    'html.al-locked #al-gate{display:block;position:fixed;inset:0;z-index:9;overflow:hidden;background:' + ink + ';font-family:"Crimson Pro",Georgia,serif;color:#efe7d8}' +
    /* il paesaggio di Ravka, di notte, con la neve */
    '#al-gate .fg-land{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,12,14,.25),rgba(13,12,14,.15) 40%,rgba(13,12,14,.9) 100%),url("https://images.unsplash.com/photo-1520356496838-3d9184d470f4?w=1800&q=60&auto=format&fit=crop") center 40%/cover no-repeat;filter:saturate(.65) brightness(.55)}' +
    '#al-gate .fg-land::after{content:"";position:absolute;inset:0;background:' + noise + '}' +
    /* la Faglia: strati di buio che si muovono */
    '#al-gate .fg-dark{position:absolute;inset:-10%;z-index:2;background:radial-gradient(ellipse 60% 50% at 30% 40%,rgba(0,0,0,.95),transparent 70%),radial-gradient(ellipse 70% 60% at 75% 60%,rgba(0,0,0,.95),transparent 72%),radial-gradient(ellipse 90% 80% at 50% 50%,#050506 40%,rgba(5,5,6,.92));transition:opacity 2.4s ease .9s,transform 6s ease;animation:fg-drift 18s ease-in-out infinite alternate}' +
    '#al-gate .fg-dark.b{z-index:3;background:radial-gradient(ellipse 50% 40% at 60% 30%,rgba(0,0,0,.9),transparent 70%),radial-gradient(ellipse 40% 50% at 20% 75%,rgba(0,0,0,.85),transparent 70%);animation-duration:24s;animation-direction:alternate-reverse;transition-delay:1.2s}' +
    '@keyframes fg-drift{from{transform:translate(-2%,-1%) scale(1.02)}to{transform:translate(2%,1%) scale(1.06)}}' +
    '#al-gate.is-open .fg-dark{opacity:.35}' +
    '#al-gate.is-open .fg-dark.b{opacity:.2}' +
    /* il Taglio: una lama di luce che attraversa il buio */
    '#al-gate .fg-cut{position:absolute;z-index:4;left:0;right:0;top:50%;height:2px;margin-top:-1px;background:linear-gradient(90deg,transparent,' + gold + ' 20%,#fff6dc 50%,' + gold + ' 80%,transparent);box-shadow:0 0 18px 4px rgba(242,207,122,.55),0 0 70px 20px rgba(242,207,122,.18);transform:scaleX(0);opacity:0;transition:transform 1.1s cubic-bezier(.7,0,.2,1) .3s,opacity .4s ease .3s,height 1.4s ease 1.3s,margin 1.4s ease 1.3s,box-shadow 1.4s ease 1.3s}' +
    '#al-gate.is-open .fg-cut{transform:scaleX(1);opacity:1;height:340px;margin-top:-170px;background:radial-gradient(ellipse 50% 50% at 50% 50%,rgba(242,207,122,.16),transparent 70%);box-shadow:none}' +
    /* il sole: un disco d\'oro che si accende */
    '#al-gate .fg-sun{position:absolute;z-index:5;left:50%;top:50%;width:150px;height:150px;margin:-250px 0 0 -75px;opacity:0;transform:scale(.6);transition:opacity 1.6s ease 1.1s,transform 2.2s cubic-bezier(.2,.8,.2,1) 1.1s}' +
    '#al-gate.is-open .fg-sun{opacity:1;transform:none}' +
    '#al-gate .fg-sun svg{width:100%;height:100%;overflow:visible}' +
    '#al-gate .fg-sun .r{stroke:' + gold + ';stroke-width:1;opacity:.75;transform-origin:75px 75px;animation:fg-rays 60s linear infinite}' +
    '#al-gate .fg-sun .d{fill:none;stroke:' + gold + ';stroke-width:1.2}' +
    '#al-gate .fg-sun .m{fill:' + ink + ';animation:fg-ecl 14s ease-in-out infinite alternate}' +
    '@keyframes fg-rays{to{transform:rotate(360deg)}}' +
    '@keyframes fg-ecl{from{transform:translateX(-14px)}to{transform:translateX(14px)}}' +
    /* il contenuto */
    '#al-gate .fg-box{position:absolute;left:50%;top:50%;z-index:6;width:min(520px,88vw);transform:translate(-50%,-38%);text-align:center;opacity:0;transition:opacity 1.2s ease 1.5s,transform 1.6s cubic-bezier(.2,.8,.2,1) 1.4s}' +
    '#al-gate.is-open .fg-box{opacity:1;transform:translate(-50%,-44%)}' +
    '#al-gate .fg-k{margin:0 0 14px;font:700 10.5px/1.4 "Old Standard TT",Georgia,serif;letter-spacing:.34em;text-transform:uppercase;color:rgba(239,231,216,.7)}' +
    '#al-gate h1{margin:0;font:400 84px/.95 "Playfair Display",Georgia,serif;letter-spacing:.01em;color:#f6efe1;text-shadow:0 4px 34px rgba(0,0,0,.8)}' +
    '#al-gate .fg-s{margin:10px 0 0;font:italic 400 22px/1 "Playfair Display",Georgia,serif;color:' + gold + '}' +
    '#al-gate p.fg-t{margin:22px auto 28px;max-width:420px;font:italic 400 18px/1.6 "Old Standard TT",Georgia,serif;color:rgba(239,231,216,.88)}' +
    '#al-gate .fg-act{display:flex;gap:12px;justify-content:center}' +
    '#al-gate a.fg-btn{flex:1;max-width:190px;display:inline-block;padding:15px 16px 14px;font:700 10.5px/1 "Old Standard TT",Georgia,serif;letter-spacing:.26em;text-transform:uppercase;text-decoration:none;border:1px solid rgba(226,194,122,.55);color:#efe7d8;background:rgba(13,12,14,.55);transition:box-shadow .3s,border-color .3s,background .3s}' +
    '#al-gate a.fg-btn.is-main{background:linear-gradient(180deg,#f0d9a0,#c9a45a 55%,#a9853f);border-color:#a9853f;color:#16130e}' +
    '#al-gate a.fg-btn:hover{border-color:' + gold + ';box-shadow:0 0 0 3px rgba(226,194,122,.14),0 0 34px rgba(242,207,122,.3)}' +
    '#al-gate small.fg-f{display:block;margin-top:26px;font:400 11px/1.5 "Cutive Mono","Courier New",monospace;letter-spacing:.14em;text-transform:uppercase;color:rgba(239,231,216,.5)}' +
    '#al-gate .fg-tap{position:absolute;z-index:6;left:50%;bottom:6vh;transform:translateX(-50%);font:italic 400 15px/1 "Old Standard TT",Georgia,serif;color:rgba(239,231,216,.55);transition:opacity .8s}' +
    '#al-gate.is-open .fg-tap{opacity:0}' +
    /* la cornice sottile attorno allo schermo */
    '#al-gate .fg-frame{position:absolute;inset:18px;z-index:7;border:1px solid rgba(226,194,122,.28);pointer-events:none}' +
    '#al-gate .fg-frame::before,#al-gate .fg-frame::after{content:"\\2726";position:absolute;top:-9px;padding:0 8px;background:' + ink + ';font:14px/1 Georgia,serif;color:' + gold + '}' +
    '#al-gate .fg-frame::before{left:50%;transform:translateX(-50%)}' +
    '#al-gate .fg-frame::after{top:auto;bottom:-8px;left:50%;transform:translateX(-50%)}' +
    '@media (max-width:560px){#al-gate h1{font-size:56px}#al-gate .fg-sun{width:110px;height:110px;margin:-215px 0 0 -55px}}' +
    '@media (prefers-reduced-motion:reduce){#al-gate .fg-dark,#al-gate .fg-sun .r,#al-gate .fg-sun .m{animation:none}}';
  document.head.appendChild(css);
  var rays = '';
  for (var i = 0; i < 36; i++) {
    var a = i * 10 * Math.PI / 180, r1 = 46, r2 = i % 3 ? 62 : 74;
    rays += '<path class="r" d="M' + (75 + Math.cos(a) * r1).toFixed(1) + ' ' + (75 + Math.sin(a) * r1).toFixed(1) + 'L' + (75 + Math.cos(a) * r2).toFixed(1) + ' ' + (75 + Math.sin(a) * r2).toFixed(1) + '"/>';
  }
  var g = document.createElement('div');
  g.id = 'al-gate';
  g.innerHTML = '<div class="fg-land"></div><div class="fg-dark"></div><div class="fg-dark b"></div><div class="fg-cut"></div>' +
    '<div class="fg-sun" aria-hidden="true"><svg viewBox="0 0 150 150"><g>' + rays + '</g><circle class="d" cx="75" cy="75" r="38"/><circle class="d" cx="75" cy="75" r="31" opacity=".5"/><circle class="m" cx="75" cy="75" r="28"/></svg></div>' +
    '<div class="fg-box"><p class="fg-k">Ravka &middot; Kerch &middot; Fjerda &middot; il mondo</p>' +
    '<h1>Grishaverse</h1><p class="fg-s">gioco di ruolo</p>' +
    '<p class="fg-t">La Faglia d&rsquo;Ombra divide il regno e non lascia passare nessuno senza una luce. La tua &egrave; un account ForumFree: accedi, oppure registrati, e scegli da che parte del buio stare.</p>' +
    '<div class="fg-act"><a class="fg-btn is-main" href="/?act=Login">Accedi</a>' +
    '<a class="fg-btn" href="https://accounts.forumfree.it/?act=Reg&amp;cid=1087230">Registrati</a></div>' +
    '<small class="fg-f">gdr play by forum &middot; Shadow and Bone &middot; Sei di Corvi</small></div>' +
    '<div class="fg-frame" aria-hidden="true"></div>' +
    '<p class="fg-tap">qualcosa si muove nel buio&hellip;</p>';
  b.appendChild(g);
  function open() { g.classList.add('is-open'); }
  if (RM) open(); else setTimeout(open, 900);
})();
