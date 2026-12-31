"""Bundle the modular source into one self-contained dist/index.html."""
import base64, json, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
rd = lambda p: (R / p).read_text()
html = rd('ui/index.template.html')
imgs = {n: 'data:image/webp;base64,' + base64.b64encode((R / f'public/images/{n}.webp').read_bytes()).decode() for n in ['start', 'spin', 'board', 'won', 'lost']}
for n, uri in imgs.items():
    html = html.replace(f'__IMG_{n}__', uri)
data = 'const WORDS=%s;const IMG={won:"%s",lost:"%s"};' % (rd('data/words.json'), imgs['won'], imgs['lost'])
html = html.replace('/*CSS*/', rd('ui/styles.css')).replace('/*DATA*/', data).replace('/*SERVICES*/', '\n'.join(rd(f'services/{n}.js') for n in ['config', 'backend', 'auth', 'stats'])).replace('/*CORE*/', rd('core/game.js').split('if (typeof module')[0]).replace('/*APP*/', rd('ui/app.js'))
(R / 'dist').mkdir(exist_ok=True)
(R / 'dist/index.html').write_text(html)
print('built dist/index.html', round(len(html) / 1024), 'KB')
