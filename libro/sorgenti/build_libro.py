# -*- coding: utf-8 -*-
"""Costruisce libro/libro.html (il Libro della Piccola Scienza) dai capitoli in md/ e dai dati."""
import re, os, sys, json, html, glob
import markdown

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from data_classi import CLASSI, ORDINI, PREPARATI
from data_compagnie import COMPAGNIE
from data_glossario import GLOSSARIO

OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "libro.html")
E = lambda s: html.escape(s, quote=True)

AZIONI = [("intuito", "Intuito", ["cacciare", "studiare", "osservare", "armeggiare"]),
          ("prestanza", "Prestanza", ["destreggiarsi", "sgattaiolare", "combattere", "distruggere"]),
          ("risolutezza", "Risolutezza", ["sintonizzarsi", "comandare", "frequentare", "persuadere"])]
ANOME = {a: a.capitalize() for g in AZIONI for a in g[2]}
ORDNOME = {o[0]: o[1] for o in ORDINI}

EREDITA = ["Ravka", "Kerch", "Fjerda", "Shu Han", "Novyi Zem", "Isola Errante", "Suli"]
RETRO = ["Accademico", "Lavoratore", "Legge", "Commercio", "Militare", "Nobile", "Malavita"]
VIZI = ["Fede", "Gioco", "Lusso", "Obblighi", "Piacere", "Stordimento", "Arcano"]

problems = []

def gloss(text):
    def rep(m):
        key, _, shown = m.group(1).partition("|")
        key = key.strip()
        if key not in GLOSSARIO:
            problems.append("glossario: manca " + key)
        return '<dfn class="lb-g" data-g="%s">%s</dfn>' % (key, shown or GLOSSARIO.get(key, (key,))[0])
    return re.sub(r"\[\[([^\]]+)\]\]", rep, text)

def dots(n, mx=4):
    return '<span class="lb-dots" aria-label="%d su %d">%s</span>' % (n, mx, "".join('<i class="on"></i>' if i < n else "<i></i>" for i in range(mx)))

def start_txt(st):
    return " · ".join("%s %d" % (ANOME[k], v) for k, v in st.items())

def mod_txt(m):
    return " · ".join("%s +%d" % (ANOME[k], v) for k, v in m.items())

# ---------------------------------------------------------------- blocchi generati
def html_classes():
    out = ['<div class="lb-filter" role="group" aria-label="Filtra le classi"><button type="button" class="is-on" data-f="">Tutte</button>']
    for o in ORDINI:
        out.append('<button type="button" data-f="%s">%s</button>' % (o[0], E(o[1])))
    out.append('<label class="lb-fsearch"><span class="lb-sr">Cerca un\'abilità</span><input type="search" placeholder="Cerca un\'abilità…" data-fq></label></div>')
    cur = None
    for c in CLASSI:
        if c["ordine"] != cur:
            cur = c["ordine"]
            o = [x for x in ORDINI if x[0] == cur][0]
            out.append('<h4 class="lb-ordh" data-ordh="%s"><b>%s</b> · %s <small>%s</small></h4>' % (cur, E(o[1]), E(o[2]), E(o[3])))
        a = ['<section class="lb-class" id="cl-%s" data-ord="%s">' % (c["id"], c["ordine"])]
        a.append('<button type="button" class="lb-class-h" aria-expanded="false"><span class="lb-class-ord">%s</span><span class="lb-class-n">%s <small>%s</small></span><span class="lb-class-m">%s</span><span class="lb-class-st">%s</span></button>' % (
            E(ORDNOME[c["ordine"]]), E(c["nome"]), E(c["en"]), E(c["motto"]), start_txt(c["start"])))
        a.append('<div class="lb-class-b">')
        a.append('<p>%s</p>' % E(c["desc"]))
        a.append('<p class="lb-q">%s</p>' % E(c["domande"]))
        a.append('<dl class="lb-facts"><div><dt>Azioni di partenza</dt><dd>%s</dd></div><div><dt>Esperienza</dt><dd>%s</dd></div></dl>' % (start_txt(c["start"]), E(c["xp"])))
        if c.get("dono"):
            a.append('<div class="lb-gift"><h5>Il Dono</h5><p>%s</p><h5>Il prezzo</h5><ul>%s</ul></div>' % (E(c["dono"]), "".join("<li>%s</li>" % E(p) for p in c["prezzo"])))
        a.append('<h5>Abilità speciali</h5><ul class="lb-abil">')
        for n, en, t in c["abilita"]:
            a.append('<li><b>%s</b> <i>%s</i><span>%s</span></li>' % (E(n), E(en), E(t)))
        a.append('</ul><h5>Oggetti</h5><ul class="lb-items">')
        for n, peso, t in c["oggetti"]:
            a.append('<li><b>%s</b> <em>peso %s</em><span>%s</span></li>' % (E(n), E(peso), E(t)))
        a.append('</ul>')
        if c["id"] in ("sanguisuga", "fabrikator"):
            a.append('<p class="lb-small"><b>Preparati della bandoliera:</b> %s.</p>' % "; ".join("<i>%s</i> (%s)" % (E(n), E(t[0].lower() + t[1:].rstrip("."))) for n, t in PREPARATI))
        a.append('<h5>Contatti</h5><p class="lb-small">%s.</p>' % E("; ".join(c["contatti"])))
        a.append('<h5>Modelli di partenza</h5><ul class="lb-builds">')
        for n, m, ab in c["modelli"]:
            a.append('<li><b>%s</b>: %s. <i>%s</i>.</li>' % (E(n), mod_txt(m), E(ab)))
        a.append('</ul><p class="lb-class-act"><button type="button" class="lb-btn" data-build="%s">Crea un personaggio con questa classe</button></p>' % c["id"])
        a.append('</div></section>')
        out.append("".join(a))
    out.append('<p class="lb-empty" hidden>Nessuna classe corrisponde alla ricerca.</p>')
    return "\n".join(out)

def html_crews():
    out = []
    for c in COMPAGNIE:
        a = ['<section class="lb-class lb-crew" id="cp-%s">' % c["id"]]
        a.append('<button type="button" class="lb-class-h" aria-expanded="false"><span class="lb-class-ord">%s</span><span class="lb-class-n">%s <small>%s</small></span><span class="lb-class-m">%s</span><span class="lb-class-st">%s</span></button>' % (
            "nuovo tipo" if c.get("nuova") else "compagnia", E(c["nome"]), E(c["en"]), E(c["motto"]), E(c["terreni"])))
        a.append('<div class="lb-class-b"><p>%s</p>' % E(c["desc"]))
        a.append('<dl class="lb-facts"><div><dt>Terreni di caccia</dt><dd>%s</dd></div><div><dt>Esperienza</dt><dd>%s</dd></div><div><dt>Migliorie iniziali</dt><dd>%s</dd></div></dl>' % (E(c["terreni"]), E(c["xp"]), E(c["iniziali"])))
        a.append('<h5>Abilità della compagnia</h5><ul class="lb-abil">')
        for n, en, t in c["abilita"]:
            a.append('<li><b>%s</b> <i>%s</i><span>%s</span></li>' % (E(n), E(en), E(t)))
        a.append('</ul><h5>Migliorie proprie</h5><ul class="lb-items">%s</ul>' % "".join("<li>%s</li>" % E(m) for m in c["migliorie"]))
        a.append('<h5>Contatti</h5><p class="lb-small">%s.</p></div></section>' % E("; ".join(c["contatti"])))
        out.append("".join(a))
    return "\n".join(out)

def html_glossary():
    keys = sorted(GLOSSARIO, key=lambda k: GLOSSARIO[k][0].lower().replace("ü", "u"))
    out = ['<dl class="lb-gloss">']
    for k in keys:
        t, d, anc = GLOSSARIO[k]
        link = ' <a href="#%s" class="lb-more">leggi</a>' % anc if anc else ""
        out.append('<div id="gl-%s"><dt>%s</dt><dd>%s%s</dd></div>' % (k, E(t), E(d), link))
    out.append("</dl>")
    return "\n".join(out)

SCHEDA = """Nome:
Ritratto: (indirizzo di un'immagine verticale)
Volto: (prestavolto)
Citazione:
Soprannome:
Classe: (per esempio Spaccacuori, Squaller, Lama, Ragno…)
Ordine: (Corporalki, Etherealki, Materialki oppure Otkazat'sya)
Nazione: (la tua eredità)
Fazione: (Seconda Armata, Prima Armata, corte, Dregs, drüskelle…)
Occupazione:
Età:
Residenza:
Background: (Accademico, Lavoratore, Legge, Commercio, Militare, Nobile, Malavita)
Vizio:
Compagnia: nessuna
Cacciare: 0
Studiare: 0
Osservare: 0
Armeggiare: 0
Destreggiarsi: 0
Sgattaiolare: 0
Combattere: 0
Distruggere: 0
Sintonizzarsi: 0
Comandare: 0
Frequentare: 0
Persuadere: 0
Stress: 0
Traumi: nessuno
Ferite: nessuna
Esperienza: 0
Monete: 2
Riserva: 0
Abilità speciali:
Amplificatore: nessuno
Interpretato da:
Moodboard: (fino a nove indirizzi di immagini, separati da spazi)

[b]Aspetto[/b]
...

[b]Carattere[/b]
...

[b]Storia[/b]
...

[b]Poteri[/b]
...

[b]Legami[/b]
- Nome | amico stretto
- Nome | rivale
- Nome | che cosa vi lega"""

SCHEDA_COMP = """Nome della compagnia:
Tipo: (Sicari, Bravi, Confraternita, Mercanti di vizi, Ombre, Contrabbandieri, Squadra)
Reputazione: (ambiziosi, audaci, brutali, onorevoli, professionali, scaltri, discreti, strani)
Covo:
Terreno di caccia:
Livello: 0
Presa: forte
Barra della reputazione: 0/12
Calore: 0/9
Ricercati: 0
Cassa: 2
Esperienza: 0/8
Abilità:
Migliorie:
Coorti:
Contatto:
Rivendicazioni: covo
Status: (fazione +1, fazione −1)
Membri: (nome del personaggio, giocatore)

[b]Chi siamo[/b]
...

[b]Che cosa vogliamo[/b]
...

[b]Nemici e amici[/b]
..."""

def html_tpl(text, label):
    return '<div class="lb-tpl"><div class="lb-tpl-h"><span>%s</span><button type="button" class="lb-btn" data-copy>Copia</button></div><pre>%s</pre></div>' % (label, E(text))

BLOCKS = {
    "classes": html_classes,
    "crews": html_crews,
    "glossary": html_glossary,
    "template": lambda: html_tpl(SCHEDA, "Scheda del personaggio"),
    "crewtemplate": lambda: html_tpl(SCHEDA_COMP, "Scheda della compagnia"),
    "dice": lambda: '<div class="lb-widget lb-dice" data-w="dice"></div>',
    "builder": lambda: '<div class="lb-widget lb-builder" data-w="builder"></div>',
}

# ---------------------------------------------------------------- capitoli
md = markdown.Markdown(extensions=["tables", "attr_list", "md_in_html"])
chapters = []
for path in sorted(glob.glob(os.path.join(HERE, "md", "*.md"))):
    src = open(path, encoding="utf-8").read()
    fm, body = re.match(r"---\n(.*?)\n---\n(.*)", src, re.S).groups()
    meta = dict(l.split(": ", 1) for l in fm.strip().splitlines())
    body = gloss(body)
    md.reset()
    h = md.convert(body)
    # titoli: ## -> h3, ### -> h4
    h = re.sub(r"<(/?)h3([ >])", r"<\1h4\2", h)
    h = re.sub(r"<(/?)h2([ >])", r"<\1h3\2", h)
    # riquadri
    h = re.sub(r"<blockquote>\s*<p><strong>Fuori gioco\.</strong>", '<blockquote class="lb-note is-off"><p><strong>Fuori gioco.</strong>', h)
    h = h.replace("<blockquote>", '<blockquote class="lb-note">')
    h = h.replace("<table>", '<div class="lb-tw"><table>').replace("</table>", "</table></div>")
    def blk(m):
        k = m.group(1)
        if k not in BLOCKS:
            problems.append("blocco sconosciuto " + k); return ""
        return BLOCKS[k]()
    h = re.sub(r'<div data-lb="([a-z]+)"></div>', blk, h)
    chapters.append((meta, h))

# ---------------------------------------------------------------- controllo dei link
allhtml = "".join(h for _, h in chapters)
ids = set(re.findall(r'id="([^"]+)"', allhtml))
chids = {m["id"] for m, _ in chapters}
fixed = []
for meta, h in chapters:
    def fix(m):
        t = m.group(1)
        if t in ids:
            return m.group(0)
        if t in chids:
            return 'href="#ch-%s"' % t
        problems.append("link rotto #%s (cap. %s)" % (t, meta["id"]))
        return m.group(0)
    fixed.append((meta, re.sub(r'href="#([^"]+)"', fix, h)))
for k, (t, d, anc) in GLOSSARIO.items():
    if anc and anc not in ids:
        problems.append("glossario %s -> #%s non esiste" % (k, anc))

# ---------------------------------------------------------------- dati per i widget
data = {
    "azioni": [[g[0], g[1], [[a, ANOME[a]] for a in g[2]]] for g in AZIONI],
    "classi": [{"id": c["id"], "nome": c["nome"], "ordine": c["ordine"], "ordNome": ORDNOME[c["ordine"]], "start": c["start"],
                "abilita": [a[0] for a in c["abilita"]], "modelli": [[m[0], m[1], m[2]] for m in c["modelli"]],
                "unico": bool(c.get("unico")), "contatti": c["contatti"]} for c in CLASSI],
    "eredita": EREDITA, "retro": RETRO, "vizi": VIZI,
    "gloss": {k: [v[0], v[1], v[2]] for k, v in GLOSSARIO.items()},
    "scheda": SCHEDA,
}

parts = ['<div class="lb-book" data-version="1">']
parts.append('<script type="application/json" id="lb-data">%s</script>' % json.dumps(data, ensure_ascii=False).replace("</", "<\\/"))
toc = "".join('<li><a href="#ch-%s"><span>%s</span>%s</a></li>' % (m["id"], m["num"], E(m["title"])) for m, _ in fixed)
parts.append('''<article class="lb-ch lb-cover" id="ch-copertina" data-num="" data-title="Copertina">
<div class="lb-cover-in">
<p class="lb-kick">Grishaverse GDR · il manuale</p>
<h2 class="lb-cover-t">Il Libro della<br><em>Piccola Scienza</em></h2>
<p class="lb-cover-s">Regole, mondo, classi e compagnie per giocare nel Grishaverse, all'inizio della storia.</p>
<p class="lb-cover-c">da <i>One More Notch</i> di Pamela Punzalan e <i>Blades in the Dark</i> di John Harper, nel mondo di Leigh Bardugo</p>
<ol class="lb-cover-toc">%s</ol>
<p><a class="lb-btn is-gold" href="#ch-benvenuti">Comincia a leggere</a></p>
</div></article>''' % toc)
for meta, h in fixed:
    parts.append('<article class="lb-ch" id="ch-%s" data-num="%s" data-title="%s"><header class="lb-chh"><span class="lb-num">%s</span><h2>%s</h2><p>%s</p></header>\n%s\n</article>' % (
        meta["id"], meta["num"], E(meta["title"]), meta["num"], E(meta["title"]), E(meta["sub"]), h))
parts.append("</div>")
out = "\n".join(parts)
open(OUT, "w", encoding="utf-8").write(out)
print("scritto", OUT, len(out), "caratteri,", len(fixed), "capitoli,", len(ids), "ancore")
if problems:
    print("PROBLEMI:")
    for p in problems:
        print(" -", p)
