"""Generate the standalone contact sheet and searchable developer catalog."""
import base64
import json
from html import escape
from pathlib import Path
import sys
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
input_path = Path(sys.argv[1])
output = Path(sys.argv[2])
output.mkdir(exist_ok=True,parents=True)
cast = json.loads(input_path.read_text())
atlases = [Image.open(root/'art/genesis-atlas.webp'),Image.open(root/'art/cast-atlas.png')]

def as_data(filename,mime):
    return 'data:'+mime+';base64,'+base64.b64encode(filename.read_bytes()).decode()

cols,w,h=10,118,126
contact = Image.new('RGB',(cols*w,h*((len(cast)+cols-1)//cols)), '#1e2536')
draw = ImageDraw.Draw(contact)
try:
    font = ImageFont.truetype('DejaVuSans.ttf',10)
except OSError:
    font = ImageFont.load_default()
for index,npc in enumerate(cast):
    x,y=npc['atlas']
    px,py=index%cols*w,index//cols*h
    sprite=atlases[int(npc['legacy'])].crop((x,y,x+48,y+52)).resize((96,104),Image.Resampling.NEAREST)
    draw.rectangle((px+4,py+2,px+w-4,py+h-4),fill='#30384c',outline='#5c4f51')
    contact.paste(sprite,(px+11,py+1),sprite)
    display=npc['name']
    if draw.textlength(display,font=font)>108:
        if ' ' in display:
            split=display.rfind(' ',0,len(display)//2+4)
            if split>0:
                display=display[:split]+'\n'+display[split+1:]
    draw.multiline_text((px+w//2,py+100),display,font=font,fill='#f9e3b5',anchor='ma',align='center',spacing=1)
contact.save(output/'folha-de-contato.png',optimize=True)

encoded=[as_data(root/'art/genesis-atlas.webp','image/webp'),as_data(root/'art/cast-atlas.png','image/png')]
body=r'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Chronos · Catálogo dos moradores</title>
<style>
:root{color-scheme:dark;background:#151c2a;color:#f4e8d1;font-family:system-ui,sans-serif}
body{max-width:1260px;margin:auto;padding:25px 18px}
h1,h2{font-family:Georgia,serif;color:#ffdc9a}
p{line-height:1.55;margin:8px 0}
label{display:grid;gap:6px}
header{display:grid;gap:12px}
.controls{display:flex;gap:12px;flex-wrap:wrap;align-items:end}
input,select,button{font:inherit;color:inherit;min-height:44px;padding:6px 9px;background:#242d41;border:1px solid #967950;border-radius:6px}
a{color:#aee9d9}
#cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
article{display:grid;grid-template-columns:75px 1fr;align-items:center;gap:10px;background:#222b40;
  border:1px solid #786451;border-radius:8px;padding:10px}
article h2{font-size:17px;margin:0}
article p{font-size:13px;margin:4px 0}
article code{font-size:11px;overflow-wrap:anywhere;display:block;color:#c4dddb}
article canvas{width:72px;height:78px;image-rendering:pixelated;background:#293b4a;border-radius:5px}
article details{grid-column:1 / -1}
summary{color:#efcb8e;cursor:pointer}
summary:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #fbdb9c;outline-offset:2px}
[hidden]{display:none!important}
figure{margin:20px 0}
figure img{width:100%;height:auto;image-rendering:pixelated}
</style>
</head>
<body>
<header>
<h1>Moradores de Chronos</h1>
<p>160 personagens · 156 acessíveis na rotina comum · 2.240 falas sociais cadastradas</p>
<!-- DELIVERY_LINKS -->
<div class="controls">
<label>Procurar nome, ID ou ofício<input id="query" type="search" autocomplete="off"></label>
<label>Distrito ou comunidade<select id="region"><option value="">Todos</option></select></label>
<label>Animação<select id="motion"><option value="idle">Repouso</option><option value="walk">Caminhada</option><option value="work">Trabalho</option><option value="gesture">Gesto</option></select></label>
<label>Direção<select id="direction"><option value="0">Frente</option><option value="1">Esquerda</option><option value="2">Direita</option><option value="3">Costas</option></select></label>
</div>
<p id="results" role="status"></p>
</header>
<main><section id="cards" aria-label="Moradores encontrados"></section>
<details><summary>Folha de contato do elenco inteiro</summary>
<figure><img loading="lazy" id="sheet" alt="Os 160 moradores de Chronos, em ordem de cadastro"></figure>
</details></main>
<script>
const roster = ROSTER_JSON;
const images = ATLAS_JSON.map(src=>{const image=new Image();image.src=src;return image;});
const region = document.getElementById('region');
const query = document.getElementById('query');
const cards = document.getElementById('cards');
const direction = document.getElementById('direction');
const motion = document.getElementById('motion');
const visible = new Set();
const motionOK = window.matchMedia('(prefers-reduced-motion: reduce)');
const watch = new IntersectionObserver(entries=>{
  for(const entry of entries) {
    if(entry.isIntersecting) visible.add(entry.target); else visible.delete(entry.target);
  }
});
const norm = value=>value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
const timeString = n=>String(Math.floor(n/60)).padStart(2,'0')+'h'+String(n%60).padStart(2,'0');
for(const area of [...new Set(roster.map(n=>n.region))].sort((a,b)=>a.localeCompare(b,'pt-BR'))) region.add(new Option(area,area));
const add=(parent,tag,value)=>{
  const el=document.createElement(tag);
  if(value) el.textContent=value;
  parent.append(el);
  return el;
};
for(const [index,npc] of roster.entries()) {
  const card=add(cards,'article');
  card.dataset.area=npc.region;
  card.dataset.key=norm([npc.name,npc.id,npc.role,npc.region,npc.traits].join(' '));
  const icon=add(card,'canvas');
  icon.width=48;icon.height=52;icon.dataset.index=index;
  icon.setAttribute('aria-label','Sprite de '+npc.name);
  icon.setAttribute('role','img');
  const identity=add(card,'div');
  add(identity,'h2',npc.name);
  add(identity,'p',npc.role);
  add(identity,'p',npc.region);
  add(identity,'code',npc.id);
  const more=add(card,'details');
  add(more,'summary','Perfil e validação');
  add(more,'p',npc.traits);
  add(more,'p',npc.quote);
  add(more,'p',npc.count+' falas sociais · quatro direções · ID, nome e skin verificados');
  add(more,'p',npc.legacy?'Elenco original · repouso e caminhada':'Repouso, caminhada, gesto e trabalho · '+npc.skin.join(' / '));
  add(more,'p',npc.schedule?'Trabalho entre '+npc.schedule.map(timeString).join(' e ')+' · '+npc.site:'Rotina original · '+npc.site);
  add(more,'p','Ponto de referência no mapa ('+npc.home.join(', ')+')');
  watch.observe(icon);
}
for(const [control,event] of [[query,'input'],[region,'change']]) {
  control.addEventListener(event,filter);
}
function filter(){
  const term=norm(query.value.trim());
  let count=0;
  for(const card of cards.children) {
    card.hidden=!card.dataset.key.includes(term) || Boolean(region.value && region.value!==card.dataset.area);
    if(!card.hidden) count++;
  }
  document.getElementById('results').textContent=count+' de '+roster.length+' moradores';
}
let last=0;
function render(ms){
  if(ms-last>=110) {
    last=ms;
    for(const icon of visible) {
      const npc=roster[Number(icon.dataset.index)];
      const image=images[Number(npc.legacy)];
      if(!image.naturalWidth) continue;
      const steps=motion.value==='walk'?[2,3,4,5]:motion.value==='gesture'&&!npc.legacy?[6,0]
        :motion.value==='work'&&!npc.legacy?[0,7]:[0,0,0,1];
      const frame=steps[motionOK.matches?0:Math.floor(ms/(motion.value==='idle'?290:160))%steps.length];
      const [x,y]=npc.atlas;
      const ctx=icon.getContext('2d');
      ctx.clearRect(0,0,48,52);
      ctx.drawImage(image,x+frame*48,y+Number(direction.value)*52,48,52,0,0,48,52);
    }
  }
  requestAnimationFrame(render);
}
filter();
document.getElementById('sheet').src=SHEET_JSON;
requestAnimationFrame(render);
</script></body></html>'''
body=body.replace('ROSTER_JSON',json.dumps(cast,ensure_ascii=False).replace('<','\\u003c'))
body=body.replace('ATLAS_JSON',json.dumps(encoded)).replace('SHEET_JSON',json.dumps(as_data(output/'folha-de-contato.png','image/png')))
(output/'catalogo.html').write_text(body)
