# Site upglide.fr — refonte « verre & halos »

Site statique : `src/` (pages + gabarit) → `build.py` → `dist/` (servi par Netlify).

## Commandes
- Construire : `python3 -I build.py`
- Aperçu local (URLs propres comme sur Netlify) : `python3 -I tools/serve.py` puis http://localhost:8080
- Contrôle SEO avant mise en ligne (skill `seo`) :
  `python3 -I ~/.claude/skills/seo/scripts/seo_check.py fetch https://upglide.fr /tmp/photo`
  puis `python3 -I ~/.claude/skills/seo/scripts/seo_check.py check --old /tmp/photo --new dist --site https://upglide.fr`

## Modifier une page
Chaque fichier de `src/pages/` commence par un bloc `<!--meta {...} -->` (title, description, path, og_image, jsonld, breadcrumb…).
Ne changez ni `path`, ni `title`, ni le H1 sans passer par le skill `seo`.

`tools/migrate.py` a servi une seule fois à reprendre le contenu du site en ligne : **ne pas le relancer**, il écraserait les retouches manuelles (podcast, blocs d'appel finaux).

## Voir aussi
- Skill `developpeur-web` : design system, sécurité, structure.
- Skill `seo` : règles de refonte et audit du 4 décembre 2026.
