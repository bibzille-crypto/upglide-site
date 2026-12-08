#!/usr/bin/env python3
"""Construit le site Upglide : src/ -> dist/ (Python standard, aucune dépendance).

    python3 -I build.py            # construit dist/
    python3 -m http.server -d dist 8080   # aperçu local

Génère aussi sitemap.xml, robots.txt, llms.txt, _redirects (301) et _headers (sécurité).
"""
import datetime
import hashlib
import html
import json
import os
import re
import shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
SRC, DIST = os.path.join(ROOT, "src"), os.path.join(ROOT, "dist")
SITE = "https://upglide.fr"
TODAY = datetime.date.today().isoformat()

NAV = [
    ("Le problème", "/#probleme"),
    ("Méthode", "/#methode"),
    ("Études de cas", "/#etudes-de-cas"),
    ("Qui suis-je", "/#a-propos"),
    ("Ressources", "/ressources"),
]

# Anciennes URLs -> nouvelles (301). Les variantes .html sont ajoutées automatiquement.
REDIRECTS = [
    # anciennes URLs (avant décembre 2026)
    ("/diagnostic", "/"),
    ("/methode-marc", "/"),
    ("/accompagnements", "/"),
    ("/article", "/blog"),
    ("/index", "/"),
    ("/blog/ddd", "/blog"),
    # repositionnement : offres e-commerce remplacées par la one page
    ("/audit-rentabilite-ecommerce", "/"),
    ("/accompagnement", "/"),
    ("/methode-caroline", "/"),
    ("/a-propos", "/"),
    ("/guide-fuites-marge", "/"),
    # le nouveau scorecard reviendra à cette adresse : redirection temporaire (302)
    ("/scorecard", "/", 302),
]

CSP_BASE = {
    "default-src": "'self'",
    "script-src": "'self' https://assets.calendly.com",
    "style-src": "'self' 'unsafe-inline' https://assets.calendly.com",
    "img-src": "'self' data: https:",
    "font-src": "'self'",
    "connect-src": "'self' https://calendly.com https://*.calendly.com",
    "frame-src": "https://calendly.com",
    "form-action": "'self'",
    "base-uri": "'self'",
    "object-src": "'none'",
    "frame-ancestors": "'none'",
    "upgrade-insecure-requests": "",
}


def csp(inline_handlers=False):
    d = dict(CSP_BASE)
    if inline_handlers:
        # Calculateurs repris tels quels : gestionnaires onclick dans le HTML (dette à résorber).
        d["script-src"] += " 'unsafe-inline'"
    return "; ".join((k + " " + v).strip() for k, v in d.items())


def read_pages():
    pages = []
    base = os.path.join(SRC, "pages")
    for root, _, files in os.walk(base):
        for f in sorted(files):
            if not f.endswith(".html"):
                continue
            raw = open(os.path.join(root, f), encoding="utf-8").read()
            m = re.match(r"<!--meta\s*(\{.*?\})\s*-->\s*", raw, re.S)
            if not m:
                raise SystemExit(f"front matter manquant : {f}")
            meta = json.loads(m.group(1))
            meta["body"] = raw[m.end():]
            meta["src"] = os.path.relpath(os.path.join(root, f), SRC)
            pages.append(meta)
    return pages


def esc(s):
    return html.escape(s or "", quote=True)


def breadcrumb(meta):
    items = [["Accueil", "/"]] + meta.get("breadcrumb", [])
    lis = []
    for i, (name, path) in enumerate(items):
        if i == len(items) - 1:
            lis.append(f'<li aria-current="page">{esc(name)}</li>')
        else:
            lis.append(f'<li><a href="{esc(path)}">{esc(name)}</a></li>')
    visible = f'<nav class="breadcrumb" aria-label="Fil d’Ariane"><ol>{"".join(lis)}</ol></nav>'
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": SITE + (p if p != "/" else "/")}
        for i, (n, p) in enumerate(items)]}
    return visible, ld


def render(layout, meta, version):
    path = meta["path"]
    canonical = SITE + ("/" if path == "/" else path)
    body = meta["body"]
    jsonld = list(meta.get("jsonld", []))
    if meta.get("breadcrumb"):
        visible, ld = breadcrumb(meta)
        body = body.replace("{{breadcrumb}}", visible)
        jsonld.append(ld)
    body = body.replace("{{breadcrumb}}", "")
    cur = ' aria-current="page"'
    nav = "\n      ".join(
        f'<li><a href="{p}"{cur if path == p or path.startswith(p + "/") else ""}>{esc(n)}</a></li>'
        for n, p in NAV)
    ld_html = "\n".join(
        '<script type="application/ld+json">' + json.dumps(j, ensure_ascii=False).replace("</", "<\\/") + "</script>"
        for j in jsonld)
    styles = "\n".join(f'<link rel="stylesheet" href="{esc(s)}?v={version}">' for s in meta.get("styles", []))
    scripts = "\n".join(f'<script src="{esc(s)}?v={version}" defer></script>' for s in meta.get("scripts", []))
    out = layout
    for k, v in {
        "title": esc(meta["title"]),
        "description": esc(meta.get("description", "")),
        "robots": esc(meta.get("robots", "index,follow")),
        "canonical": esc(canonical),
        "og_type": esc(meta.get("og_type", "website")),
        "og_title": esc(meta.get("og_title") or meta["title"]),
        "og_description": esc(meta.get("og_description") or meta.get("description", "")),
        "og_image": esc(meta.get("og_image") or SITE + "/hero-dashboard.png"),
        "jsonld": ld_html,
        "styles": styles,
        "scripts": scripts,
        "nav": nav,
        "version": version,
    }.items():
        out = out.replace("{{" + k + "}}", v)
    return out.replace("{{body}}", body)


def out_file(path):
    return os.path.join(DIST, "index.html" if path == "/" else path.strip("/") + ".html")


def main():
    if os.path.isdir(DIST):
        shutil.rmtree(DIST)
    shutil.copytree(os.path.join(ROOT, "static"), DIST)
    shutil.copytree(os.path.join(ROOT, "assets"), os.path.join(DIST, "assets"))
    # polices intégrées dans la feuille principale (une requête de moins)
    css_path = os.path.join(DIST, "assets", "css", "site.css")
    fonts = open(os.path.join(ROOT, "assets", "fonts", "fonts.css")).read()
    css = open(css_path).read().replace('@import url("/assets/fonts/fonts.css");', fonts)
    open(css_path, "w").write(css)
    version = hashlib.sha1(css.encode() + open(os.path.join(ROOT, "assets", "js", "site.js"), "rb").read()).hexdigest()[:8]

    layout = open(os.path.join(SRC, "layout.html"), encoding="utf-8").read()
    pages = read_pages()
    paths = set()
    for meta in pages:
        if meta["path"] in paths:
            raise SystemExit(f"chemin en double : {meta['path']}")
        paths.add(meta["path"])
        dest = out_file(meta["path"])
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        open(dest, "w", encoding="utf-8").write(render(layout, meta, version))

    indexable = [m for m in pages if "noindex" not in m.get("robots", "index") and m.get("sitemap", True)]

    # sitemap.xml
    def prio(p):
        return "1.0" if p == "/" else "0.9" if p in ("/audit-rentabilite-ecommerce", "/accompagnement", "/methode-caroline") else "0.7"
    urls = "\n".join(
        f"  <url><loc>{SITE}{'/' if m['path'] == '/' else m['path']}</loc><lastmod>{m.get('lastmod', TODAY)}</lastmod><priority>{prio(m['path'])}</priority></url>"
        for m in sorted(indexable, key=lambda m: (m["path"] != "/", m["path"])))
    open(os.path.join(DIST, "sitemap.xml"), "w").write(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{urls}\n</urlset>\n')

    ai_bots = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User",
               "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "Bingbot"]
    robots = "User-agent: *\nAllow: /\nDisallow: /admin/\n\n# Moteurs de réponse IA (GEO) : accès autorisé\n"
    robots += "".join(f"User-agent: {b}\nAllow: /\n\n" for b in ai_bots)
    open(os.path.join(DIST, "robots.txt"), "w").write(robots + f"Sitemap: {SITE}/sitemap.xml\n")

    # _redirects : 301 explicites, puis toutes les variantes .html -> URL propre
    lines = ["# Généré par build.py — ne pas éditer à la main",
             "https://www.upglide.fr/*  https://upglide.fr/:splat  301!",
             "http://www.upglide.fr/*  https://upglide.fr/:splat  301!"]
    for src, dst, *code in REDIRECTS:
        code = code[0] if code else 301
        lines.append(f"{src}  {dst}  {code}!")
        lines.append(f"{src}.html  {dst}  {code}!")
    for p in sorted(paths - {"/404"}):
        if p == "/":
            lines.append("/index.html  /  301!")
        else:
            # pas de règle « {p}/ -> {p} » : Netlify ignore la barre finale
            # dans les règles, elle redirigerait la page vers elle-même (boucle)
            lines.append(f"{p}.html  {p}  301!")
    open(os.path.join(DIST, "_redirects"), "w").write("\n".join(lines) + "\n")

    # _headers : sécurité + cache. CSP posée page par page (Netlify fusionne les valeurs en double).
    common = [
        "  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload",
        "  X-Content-Type-Options: nosniff",
        "  X-Frame-Options: DENY",
        "  Referrer-Policy: strict-origin-when-cross-origin",
        "  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
        "  Cross-Origin-Opener-Policy: same-origin",
    ]
    h = ["# Généré par build.py — ne pas éditer à la main", "/*"] + common
    for m in pages:
        p = m["path"]
        h += ["", p, f"  Content-Security-Policy: {csp(m.get('inline_handlers', False))}",
              "  Cache-Control: public, max-age=0, must-revalidate"]
    h += ["", "/404", f"  Content-Security-Policy: {csp()}",
          "", "/assets/*", "  Cache-Control: public, max-age=31536000, immutable",
          "", "/*.png", "  Cache-Control: public, max-age=2592000",
          "", "/*.jpg", "  Cache-Control: public, max-age=2592000",
          "", "/images/*", "  Cache-Control: public, max-age=2592000",
          "", "/sitemap.xml", "  Cache-Control: public, max-age=3600",
          "", "/llms.txt", "  Content-Type: text/plain; charset=utf-8"]
    h += ["", "/admin/*", "  X-Robots-Tag: noindex, nofollow"]
    open(os.path.join(DIST, "_headers"), "w").write("\n".join(h) + "\n")

    # llms.txt
    llms = ["# Upglide", "",
            "> Upglide accompagne les dirigeants d’entreprises en croissance devenus le goulot d’étranglement de leur organisation : ils n’arrivent pas à déléguer, à recruter, ou restent bloqués dans l’opérationnel. Objectif : sortir de l’opérationnel, structurer l’entreprise (process, rôles, automatisations, pilotage) et se recentrer sur la stratégie.", "",
            "Fondatrice : Caroline, ancienne co-gérante associée d’une entreprise passée de 600 000 € à 12 millions d’euros de chiffre d’affaires annuel en 5 ans, avec une équipe allant jusqu’à 15 personnes. Intervention en France, principalement à distance.", "",
            "Offre d’entrée : diagnostic d’organisation offert de 30 minutes (https://calendly.com/contact-upglide/30min).", "",
            "## Pages principales"]
    for m in sorted(indexable, key=lambda m: m["path"]):
        llms.append(f"- [{m['title']}]({SITE}{'/' if m['path'] == '/' else m['path']}): {m.get('description', '')}")
    open(os.path.join(DIST, "llms.txt"), "w").write("\n".join(llms) + "\n")

    print(f"{len(pages)} pages construites dans dist/ ({len(indexable)} dans le sitemap), version {version}")


if __name__ == "__main__":
    main()
