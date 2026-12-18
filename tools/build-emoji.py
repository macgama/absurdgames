#!/usr/bin/env python3
"""Copie dans img/e/ les émojis 3D (Fluent Emoji, MIT, paquet npm @lobehub/fluent-emoji-3d)
utilisés dans index.html et js/*.js, redimensionnés, et écrit js/emoji-list.js.
Usage : python3 tools/build-emoji.py /chemin/vers/package/assets"""
import re, glob, os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/fe/package/assets'
SIZE = 160
txt = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
for f in glob.glob(os.path.join(ROOT, 'js', '*.js')):
    if not f.endswith('emoji-list.js'): txt += open(f, encoding='utf-8').read()
pat = re.compile(r'(?:[\U0001F1E6-\U0001F1FF]{2}|[←-⯿☀-➿⌀-⏿⬀-⯿〰〽㊗㊙\U0001F000-\U0001FAFF]️?[\U0001F3FB-\U0001F3FF]?(?:‍[☀-➿♀♂\U0001F000-\U0001FAFF]️?[\U0001F3FB-\U0001F3FF]?)*⃣?)')
have = set(n[:-5] for n in os.listdir(SRC) if n.endswith('.webp'))
out = os.path.join(ROOT, 'img', 'e'); os.makedirs(out, exist_ok=True)
names = set()
for m in set(pat.findall(txt)):
    n = '-'.join('%x' % ord(c) for c in m)
    for c in (n, n.replace('-fe0f', ''), n + '-fe0f'):
        if c in have:
            key = n.replace('-fe0f', '')
            dst = os.path.join(out, key + '.webp')
            if not os.path.exists(dst):
                im = Image.open(os.path.join(SRC, c + '.webp')).convert('RGBA')
                im.thumbnail((SIZE, SIZE), Image.LANCZOS); im.save(dst, 'WEBP', quality=82, method=6)
            names.add(key); break
open(os.path.join(ROOT, 'js', 'emoji-list.js'), 'w', encoding='utf-8').write(
    '"use strict";\n/* généré par tools/build-emoji.py : émojis 3D disponibles dans img/e/ */\nconst EMO_HAVE = new Set(%s);\n' % sorted(names).__repr__().replace("'", '"'))
print(len(names), 'émojis', sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024, 'Ko')
