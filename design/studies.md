# Lunar studies

Three static README concepts. Run type.py with fontTools and Node available, then studies.js with sharp installed. Input files are the portfolio's Instrument Serif Italic, Geist Regular and DM Mono Regular WOFF2 files under fonts/ and the approved portrait at github-profile/assets/portrait.png. The portrait and font files are held locally during review. Type is embedded as glyph outlines.

## A

```md
![Safar Hashim — first-year B.Tech AI and ML student. Software, Android, art, photography and visual design.](A1.svg)

[![CHANDRA — lunar image correspondence and registration](A2.svg)](https://github.com/safarhashim007/Chandra)
```

## B

```md
![Safar Hashim — first-year B.Tech AI and ML student. Software, Android, art, photography and visual design.](B1.svg)

[![CHANDRA — lunar image correspondence and registration](B2.svg)](https://github.com/safarhashim007/Chandra)
```

## C

```md
![Safar Hashim — first-year B.Tech AI and ML student. Software, Android, art, photography and visual design.](C1.svg)

[![CHANDRA — lunar image correspondence and registration](C2.svg)](https://github.com/safarhashim007/Chandra)
```

## type.py

```python
from fontTools.ttLib import TTFont,woff2
from fontTools.pens.svgPathPen import SVGPathPen
import subprocess,json,pathlib
class Decoder:
 def decompress(self,data):return subprocess.check_output(['node','-e','process.stdout.write(require("zlib").brotliDecompressSync(require("fs").readFileSync(0)))'],input=data)
woff2.haveBrotli=True
woff2.brotli=Decoder()
out={}
for family,name in zip('ism',['instrument-serif-italic','geist-normal','dm-mono-normal']):
 f=TTFont(next(pathlib.Path('fonts').glob(name+'-400.woff2')))
 g=f.getGlyphSet()
 out[family]={'em':f['head'].unitsPerEm}
 for k,n in f.getBestCmap().items():
  if k>128 and chr(k) not in '·—&':continue
  pen=SVGPathPen(g)
  g[n].draw(pen)
  out[family][chr(k)]=[g[n].width,pen.getCommands()]
open('glyph.json','w').write(json.dumps(out))

```

## studies.js

```js
const fs=require('fs'),sharp=require('sharp'),fonts=require('./glyph.json')
const ink='#111113',w='#f4f0eb',p='#ff6596',g='#c0bfc2',line='#474549'
let s='',pic
function t(str,x,y,size,f='s',c=w,k=0,max=1000){
 let F=fonts[f],a=size/F.em,u=0,b=''
 for(let ch of str){let [adv,d]=F[ch];b+='<path transform="translate('+u+' 0)" d="'+d+'"/>';u+=adv+k/a}
 let z=Math.min(a,max/u)
 s+='<g fill="'+c+'" transform="translate('+x+' '+y+') scale('+z+' '+(-z)+')">'+b+'</g>'
}
function box(x,y,b,h,c){s+='<rect x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" fill="'+c+'"/>'}
function dot(x,y,r,c,stroke='none'){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="2"/>'}
function path(d,c=w,width=2){s+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" fill="none"/>'}
function cross(x,y){path('M'+(x-15)+' '+y+'h30m-15 -15v30',p,3)}
function face(x,y,b){s+='<image x="'+x+'" y="'+y+'" width="'+b+'" height="'+b*1423/1105+'" xlink:href="data:image/png;base64,'+pic+'"/>'}
function arrow(x,y,c=w){path('M'+x+' '+y+'l32 -32m-31 0h31v31',c,4)}
function moon(x,y,r,v=0){
 dot(x,y,r,'url(#stone)')
 if(v)s+='<clipPath id="m'+x+'"><circle cx="'+x+'" cy="'+y+'" r="'+r+'"/></clipPath><ellipse clip-path="url(#m'+x+')" cx="'+(x+r*v)+'" cy="'+y+'" rx="'+r*.94+'" ry="'+r*1.02+'" fill="'+ink+'"/>'
}
function info(x,y){t('First-year B.Tech student in AI & ML',x,y,40,'s',w,-.8,775);t('Software, Android, art, photography & visual design.',x,y+51,39,'s',g,-1,912)}
function save(id,h,alt){
let svg='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1000" height="'+h+'" viewBox="0 0 1000 '+h+'"><title>'+alt+'</title><defs><radialGradient id="stone" cx=".28" cy=".25" r=".8"><stop stop-color="#fcfaf2"/><stop offset=".68" stop-color="#cccac7"/><stop offset="1" stop-color="#79777b"/></radialGradient></defs>'+s+'</svg>'
fs.writeFileSync(id+'.svg',svg);s=''
}
async function main(){
pic=(await sharp('github-profile/assets/portrait.png').resize(840).png({palette:true,colours:256}).toBuffer()).toString('base64')
box(0,0,1000,640,ink)
dot(734,289,224,'none','#39383b');dot(734,289,194,'url(#stone)')
face(507,17,454)
box(0,505,1000,135,ink)
t('Safar',49,236,184,'i',w,-4,437);t('Hashim',46,398,178,'i',w,-4,452)
cross(574,224);cross(895,224)
path('M50 506H950',line);info(50,562)
save('A1',640,'Safar Hashim')
box(0,0,1000,232,ink)
t('CHANDRA',50,77,56,'s',w,-2);t('Lunar image correspondence',50,140,40,'s',g,-.8);t('and registration',50,189,40,'s',g,-.8)
moon(710,115,68,.57);moon(829,115,68,-.42);cross(762,115);arrow(918,68,p)
save('A2',232,'CHANDRA')
box(0,0,1000,764,ink)
t('Safar Hashim',32,195,222,'i',w,-5,920)
box(41,243,449,329,'#39393c');box(510,243,449,329,'#232326')
s+='<clipPath id="crop"><path d="M41 243H490V572H41Z"/></clipPath><g clip-path="url(#crop)">'
face(-135,5,816);s+='</g>'
moon(740,412,140,.48);dot(776,368,31,'none','#383739');dot(776,368,46,'none','#313033')
path('M199 407L776 368',p,2)
for(let [x,y] of [[199,407],[776,368]]){dot(x,y,12,'none',p);dot(x,y,4,p)}

info(42,655)
save('B1',764,'Safar Hashim')
box(0,0,1000,176,ink);t('CHANDRA',41,108,51,'s',p,-2);t('Lunar image correspondence',347,77,39,'s',w,-.8);t('and registration',347,125,39,'s',w,-.8);arrow(913,105)
save('B2',176,'CHANDRA')
box(0,0,1000,714,ink)
box(0,0,467,714,'#29282b')
dot(234,352,206,'none','#565557')
face(-114,5,695)
box(467,0,533,714,ink)
t('Safar',504,197,168,'i',w,-3);t('Hashim',500,341,166,'i',w,-3,459)
box(505,393,447,2,line);dot(517,394,8,p)
for(let [i,label] of ['First-year B.Tech','AI & ML student','Software and Android','Art, photography','and visual design'].entries())t(label,505,[465,510,576,641,686][i],38,'s',i<2?w:g,-.8,455)
save('C1',714,'Safar Hashim')
box(0,0,1000,285,ink)
for(let i=0;i<5;i++){let x=64+i*88;moon(x,73,34,[.22,.63,0,-.63,-.22][i])}
cross(240,73);t('CHANDRA',31,230,95,'i',w,-1,415)
t('Lunar image',505,148,39);t('correspondence',505,195,39);t('and registration',505,242,39);arrow(915,81,p)
save('C2',285,'CHANDRA')
for(let id of ['A','B','C'])for(let width of [840,340,320,860]){
let parts=await Promise.all([1,2].map(i=>sharp(id+i+'.svg',{limitInputPixels:false}).resize(width).png().toBuffer({resolveWithObject:true})))
let gap=width===840?12:6,top=parts[0].info.height+gap
await sharp({create:{width:width+24,height:top+parts[1].info.height+24,channels:3,background:[840,320].includes(width)?'#0d1117':'#ffffff'}}).composite(parts.map((a,i)=>({input:a.data,left:12,top:12+(i?top:0)}))).png().toFile(id+width+'.png')
}}
main()

```
