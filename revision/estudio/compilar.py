"""Genera una guía local navegable. Requiere Python Markdown y los informes de revisión."""
import markdown, json, re
from pathlib import Path
from html import escape
here=Path(__file__).resolve().parent
def read(name):return (here/name).read_text()
def load(name):return json.loads(read(name))
titles={'direccion':'Dirección y prioridades',**{"accion":"Fútbol y cooperativos","carreras":"Carreras y fiesta","puzles":"Puzles y misterio","subastas":"Siete subastas","oro":"La isla de oro","anime":"Poses y duelos","caballos":"Galope estelar","previa":"Prefiesta y comedia","ruleta":"Ruleta de medianoche","casino":"Cartas y slots","salon":"Hipódromo, bingo y faroles","musica":"Dirección de sonido","catalogo":"Experiencia de catálogo","podio":"Premios y celebración","torneo":"Ritmo y torneos"}}
games=load('../../games.json')
def slug(i):
 return {46:'ruleta',49:'carreras',54:'caballos',56:'oro'}.get(i,('subastas','accion','puzles','carreras','carreras','previa','casino' if i<50 else 'salon','anime')[games[i][0]])
articles=links=choices=''
for i,(k,name) in enumerate(titles.items()):
    body=markdown.markdown(read(k+'.md'),extensions=['tables','fenced_code','sane_lists'])
    body=re.sub(r'<h([23])>0?(\d+) · ',lambda m:'<h'+m[1]+' data-title="'+str(int(m[2]))+'">'+m[2]+' · ',body)
    articles+=f'<article hidden id="{k}">{body}</article>'
    links+=f'<a href="#{k}"><b>{i:02}</b>{name}</a>'
    choices+=f'<option value="{k}">{i:02} · {name}</option>'
data=dict(games=games,sections=list(map(slug,range(len(games)))),before=load('../diagnostico.json'),after=load('mandos.json'),perf=load('segunda.json'))
assert len(games)==len(data['before'])==len(data['after'])==57
page=read('plantilla.html').replace('@@ARTICLES',articles).replace('@@LINKS',links).replace('@@CHOICES',choices).replace('@@DATA',json.dumps(data,ensure_ascii=False))
(here/'index.html').write_text(page)
