// Local preview renderer. Use type.py from studies.md to prepare glyph.json.
// Provide portfolio photos in photo/ and the portrait as in studies.md.
// Only the generated static SVGs are used in the README.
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
const dir='./photo/'
async function photo(n,x,y,b,h,r=0){
let file=fs.readdirSync(dir).filter(a=>a.startsWith(n+'-')).sort((a,b)=>parseInt(b.slice(3))-parseInt(a.slice(3)))[0]
let data=(await sharp(dir+file).resize(b*2,h*2).jpeg({quality:92}).toBuffer()).toString('base64')
s+='<g transform="rotate('+r+' '+(x+b/2)+' '+(y+h/2)+')"><image x="'+x+'" y="'+y+'" width="'+b+'" height="'+h+'" preserveAspectRatio="xMidYMid slice" xlink:href="data:image/jpeg;base64,'+data+'"/></g>'
}
function terrain(x,y,z){
s+='<g transform="translate('+x+' '+y+') scale('+z+')">'
for(let i=0;i<32;i++){
let d=''
for(let j=0;j<=160;j++){
let a=j*Math.PI/80,r=12+i*5.8+Math.sin(3*a+i*.12)*i*.51+Math.cos(a*7)*i*.22+Math.sin(a*16+i*.4)*2
d+=(j?'L':'M')+(r*Math.cos(a)).toFixed(1)+' '+(r*.79*Math.sin(a)).toFixed(1)
}
path(d,i===14?p:'#858183',i===14?3:1.3)
}
dot(0,0,5,p);s+='</g>'
}
function note(y){
t('First-year B.Tech student in AI & ML',42,y,41,'s',w,-1)
t('Software, Android, art, photography & visual design.',42,y+52,40,'s',g,-1.2,918)
}
function project(id){
box(0,0,1000,246,ink);terrain(806,137,1.02)
t('CHANDRA',42,93,74,'s',w,-4);arrow(423,85,p)
t('Lunar image correspondence',42,161,40,'s',w,-1);t('and registration',42,210,40,'s',w,-1)
save(id+'2',246,'CHANDRA')
}
box(0,0,1000,832,ink)
await photo('11',0,0,1000,632)
s+='<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#0a0911" stop-opacity=".66"/><stop offset=".51" stop-color="#0a0911" stop-opacity=".06"/><stop offset="1" stop-color="#111113"/></linearGradient></defs>'
box(0,0,1000,635,'url(#fade)')
t('Safar Hashim',37,212,221,'i',w,-5,912)
path('M42 362H460 M592 362H958',w,1.4);dot(526,362,49,'none',p);dot(526,362,5,p)
note(701);save('D1',832,'Safar Hashim');project('D')
box(0,0,1000,963,'#0d0d0e')
t('Safar',30,387,483,'i',w,-12,918)
s+='<ellipse cx="506" cy="429" rx="490" ry="130" transform="rotate(-21 506 429)" stroke="'+p+'" stroke-width="3" fill="none"/>'
face(166,51,674)
s+='<defs><linearGradient id="veil" x2="0" y2="1"><stop stop-color="#0d0d0e" stop-opacity="0"/><stop offset=".74" stop-color="#0d0d0e"/></linearGradient></defs>'
box(0,493,1000,455,'url(#veil)')
t('Hashim',40,784,346,'i',w,-9,918)
note(861);save('E1',963,'Safar Hashim')
box(0,0,1000,244,p);t('CHANDRA',34,116,123,'s',ink,-8);arrow(916,83,ink)
t('Lunar image correspondence and registration',40,201,42,'s',ink,-1,916)
save('E2',244,'CHANDRA')
box(0,0,1000,990,ink)
t('Safar',31,220,242,'i',w,-8,558)
t('Hashim',416,349,211,'i',w,-6,582)
dot(899,77,30,p);dot(881,66,28,ink)
await photo('17',64,413,321,359,-10)
await photo('19',647,409,294,369,9)
await photo('15',331,391,347,434,-2)
cross(504,610)
note(902);save('F1',990,'Safar Hashim')
box(0,0,1000,250,ink);terrain(114,125,.8)
t('CHANDRA',319,99,79,'s',p,-4);arrow(912,85)
t('Lunar image correspondence',319,163,42,'s',w,-1);t('and registration',319,214,42,'s',w,-1)
save('F2',250,'CHANDRA')
for(let id of ['D','E','F'])for(let width of [840,340,320,860]){
let parts=await Promise.all([1,2].map(i=>sharp(id+i+'.svg',{limitInputPixels:false}).resize(width).png().toBuffer({resolveWithObject:true})))
let gap=width===840?12:6,top=parts[0].info.height+gap
await sharp({create:{width:width+24,height:top+parts[1].info.height+24,channels:3,background:[840,320].includes(width)?'#0d1117':'#ffffff'}}).composite(parts.map((a,i)=>({input:a.data,left:12,top:12+(i?top:0)}))).png().toFile(id+width+'.png')
}}
main()
