"""Genera un catálogo HTML autónomo con las láminas WebP integradas."""
import base64
import json
from pathlib import Path

root = Path(__file__).parent
html = (root / 'index.html').read_text()
css = (root / 'sofa.css').read_text()
html = html.replace('<link rel="stylesheet" href="sofa.css">', '<style>' + css + '</style>')
files = sorted((root / 'visuales/web').glob('*.webp'))
assert len(files) == 15
images = [base64.b64encode(f.read_bytes()).decode() for f in files]
embed = '''<script>window.sheets=[null,...IMAGES.map(data=>URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/webp'})))]</script>'''
shots = {f.stem: base64.b64encode(f.read_bytes()).decode() for f in (root/'revision').glob('*.jpg')}
for i in range(len(json.loads((root/'games.json').read_text()))):
    assert str(i) in shots and 'tv-'+str(i) in shots
embed += """<script>window.captures=Object.fromEntries(Object.entries(ART).map(([k,data])=>[k,URL.createObjectURL(new Blob([Uint8Array.from(atob(data),c=>c.charCodeAt(0))],{type:'image/jpeg'}))]))</script>""".replace('ART',json.dumps(shots))
html = html.replace('</head>', embed.replace('IMAGES', json.dumps(images)) + '</head>')
for script in ('sesiones.js', 'portadas.js', 'datos.js', 'filas.js', 'ficha.js', 'sofa.js'):
    if script == 'portadas.js':
        code = (root / script).read_text()
        for i in [53,54,55,56]:
            filename = f'visuales/hd/{i}.webp'
            code = code.replace(filename, 'data:image/webp;base64,' + base64.b64encode((root / filename).read_bytes()).decode())
        html = html.replace(f'<script src="{script}"></script>', '<script>' + code + '</script>')
        continue
    html = html.replace(f'<script src="{script}"></script>', '<script>' + (root / script).read_text() + '</script>')
(root / 'Modo-Sofa.html').write_text(html)
