# Собирает полные страницы концептов concepts/*.html из мини-версий в index.html (раздел «Работы»).
# Запуск: python3 tools/make_concepts.py  (после правок концептов в index.html)
import os
import re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
s = open(os.path.join(ROOT, 'index.html')).read()

PAGES = {
    'roestwerk': 'Röstwerk — Kaffeerösterei & Café',
    'musterbau': 'Musterbau — Sanierung, Ausbau, Neubau',
    'praxis-lumen': 'Praxis Lumen — Zahnmedizin',
    'studio-nord': 'Studio Nord — Fotografie',
}

TPL = '''<!doctype html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{title} · Konzept von Clearline Studio</title>
  <meta name="robots" content="noindex">
  <meta name="color-scheme" content="light dark">
  <link rel="stylesheet" href="../fonts/fonts.css">
  <link rel="stylesheet" href="concepts.css">
  <script src="concept.js" defer></script>
</head>
<body class="cx">
  <!-- Страница собрана tools/make_concepts.py из index.html — правьте там -->
  <div class="cx-bar"><span><b>Clearline Studio</b> · <span data-cx="note">Konzept: fiktive Beispielseite</span></span><a href="../de.html#work" data-cx="back">← Zurück zum Studio</a></div>
  <main>
{pg}
  </main>
</body>
</html>
'''

found = re.findall(r'<a class="shot" href="concepts/([\w-]+)\.html#ru".*?<div class="shot__view" aria-hidden="true">(<div class="pg pg--\w+">.*?</div>)</div>\n\s*<span class="shot__open"', s, flags=re.S)
assert len(found) == len(PAGES), len(found)
for slug, pg in found:
    out = TPL.format(title=PAGES[slug], pg=pg)
    open(os.path.join(ROOT, 'concepts', slug + '.html'), 'w').write(out)
    print('concepts/' + slug + '.html')
