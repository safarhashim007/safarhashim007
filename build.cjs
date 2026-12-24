const fs=require('node:fs'),assert=require('node:assert/strict')
const c=require('./profile.json'),photo=require('./images.json'),font=require('./glyphs.json')
const read=file=>JSON.parse(fs.readFileSync(file,'utf8'))
async function getData(){
 if(process.argv[2])return read(process.argv[2])
 assert(process.env.GITHUB_TOKEN,'Missing GitHub token')
 const query='query Profile($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}'
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:'Bearer '+process.env.GITHUB_TOKEN,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:c.login}})})
 assert(response.ok,'GitHub returned '+response.status)
 const body=await response.json()
 assert(!body.errors,'GitHub could not provide a complete calendar')
 const calendar=body.data.user.contributionsCollection.contributionCalendar
 return {days:calendar.weeks.flatMap(w=>w.contributionDays),totalContributions:calendar.totalContributions}
}
const bg='#101013',paper='#19191d',white='#f6f2ee',muted='#c2bfc3',rose='#ff78a4',rule='#414147'
let s=''
const escaped=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
function label(word,x,y,size,col=white,face='s',limit=900,kern=-.6){
 const f=font[face],em=f.em
 let advance=0,paths=''
 for(let char of String(word)){
  assert(f[char],'Missing character '+char)
  const [a,d]=f[char]
  if(d)paths+='<path transform="translate('+advance.toFixed(1)+' 0)" d="'+d+'"/>'
  advance+=a+kern*em/size
 }
 const scale=Math.min(size/em,limit/advance)
 s+='<g fill="'+col+'" transform="translate('+x+' '+y+') scale('+scale+' '+(-scale)+')">'+paths+'</g>'
}
function rect(x,y,w,h,color,r=0){s+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'"/>'}
function line(d,col=rule,width=2){s+='<path d="'+d+'" fill="none" stroke="'+col+'" stroke-width="'+width+'"/>'}
function dot(x,y,r,col,edge='none'){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+col+'" stroke="'+edge+'" stroke-width="2"/>'}
function image(key,x,y,w,h){s+='<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" preserveAspectRatio="xMidYMid slice" xlink:href="data:image/jpeg;base64,'+photo[key]+'"/>'}
function save(name,height,title,style=''){
 const src='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="'+height+'" viewBox="0 0 900 '+height+'"><title>'+escaped(title)+'</title>'+style+s+'</svg>\n'
 fs.writeFileSync('assets/'+name+'.svg',src)
 s=''
}
function ticker(total,active,best){
 rect(0,0,900,76,bg,23)
 const row=[total+' contributions',active+' active days',best+'-day best streak']
 s+='<g id="strip">'
 for(let i=0;i<2;i++)for(let j=0;j<3;j++){
 let x=900*i+[0,310,593][j]
 dot(x+20,38,6,rose)
 label(row[j],x+40,49,35,white,'s',j===1?231:255)
 }
 s+='</g>'
 const still=s
 save('ticker',76,row.join(', '),'<style>@media (prefers-reduced-motion:no-preference){#strip{animation:slide 28s linear infinite}}@keyframes slide{to{transform:translateX(-900px)}}</style>')
 s=still;save('ticker-still',76,row.join(', '))
}
const fmt=(d,opts={day:'numeric',month:'short'})=>new Date(d+'T00:00Z').toLocaleDateString('en-GB',{...opts,timeZone:'UTC'})
function calendar(days){
 let first=days[0].date,last=days.at(-1).date,off=new Date(first).getUTCDay()
 let weeks=Math.ceil((days.length+off)/7),split=Math.ceil(weeks/2),step=776/split
 rect(0,0,900,698,paper,26)
 label('Exposure log',37,83,80,white,'i')
 label(fmt(first,{month:'short',year:'numeric'})+' - '+fmt(last,{month:'short',year:'numeric'}),510,69,33,muted,'s',350)
 const tones=['#39383e','#ce537c','#ec648c','#ff78a4','#ffcadb']
 for(let band=0;band<2;band++){
  let top=160+254*band
  for(let i=0;i<3;i++)label(['M','W','F'][i],34,top+step*(1+2*i)+10,28,muted)
  let lastLabel=-6
  days.forEach(({date,contributionCount:n},i)=>{
   let w=Math.floor((i+off)/7)-band*split
   if(w<0||w>=split)return
   let x=99+w*step,y=top+((i+off)%7)*step
   if(date.endsWith('-01')&&w-lastLabel>=3&&w<=split-2){
    label(fmt(date,{month:'short'}).slice(0,3),x-11,top-26,32,muted)
    lastLabel=w
   }
   const level=n===0?0:n===1?1:n<4?2:n<9?3:4
   dot(x,y,n?11.9:7,tones[level])
   if(level===1||level===2)dot(x-(level===1?4:5),y,level===1?7:5,paper)
  })
 }
 label('GitHub contributions',36,662,33,white)
 label('Less',493,662,30,muted)
 tones.forEach((tone,i)=>dot(587+i*35,652,i?11:7,tone))
 label('More',786,662,30,muted)
 save('calendar',698,'Public GitHub contribution calendar, '+first+' to '+last)
}
function cards(total,peak,best,active){
 const values=[['Contributions',total,'in the last year'],['Peak day',peak.contributionCount,fmt(peak.date,{day:'numeric',month:'long',year:'numeric'})],['Longest streak',best+' '+(best===1?'day':'days'),'in the last year'],['Active days',active,'in the last year']]
 values.forEach(([head,value,caption],i)=>{
 let x=i%2*458,y=i<2?0:238
 rect(x,y,442,222,paper,25)
 dot(x+34,y+42,6,rose)
 label(head,x+54,y+53,34,muted)
 label(value,x+26,y+147,99,white,'i',375)
 label(caption,x+30,y+194,32,muted,'s',380)
 })
 save('figures',460,values.map(a=>a.join(' ')).join(', '))
}
function feature(){
 rect(0,0,900,646,bg,26)
 s+='<clipPath id="disc"><circle cx="686" cy="133" r="106"/></clipPath><g clip-path="url(#disc)">'
 image('moon',580,27,212,212)
 dot(729,112,109,'#101013df')
 s+='</g><ellipse cx="686" cy="133" rx="178" ry="43" transform="rotate(-27 686 133)" fill="none" stroke="'+rose+'" stroke-width="2"/>'
 dot(844,52,7,rose)
 label('Lunar image registration',43,219,38,muted)
 label(c.title,36,154,148,white,'i',483,-2)
 s+='<g transform="translate(0 116)">'
 image('a',40,147,402,250);image('b',458,147,402,250)
 for(let x of [83,501]){dot(x,354,20,'none',bg);dot(x,354,17,'none',rose);dot(x,354,7,rose)}
 line('M100 354H484',rose,2.8)
 label(c.caption[0],40,454,39);label(c.caption[1],40,500,39)
 line('M811 496l39 -39m-39 0h39v39',rose,4);s+='</g>';save('lunar',646,c.title+' · '+c.caption.join(' '))
}
async function main(){
 const {days,totalContributions:total}=await getData()
 assert(days.length>=365&&days.length<=378)
 let sum=0,run=0,best=0,peak=days[0],active=0
 for(const [i,day] of days.entries()){
  let n=day.contributionCount
  assert(Number.isSafeInteger(n)&&n>=0)
  if(i)assert(Date.parse(day.date)-Date.parse(days[i-1].date)===86400000)
  sum+=n
  if(n>peak.contributionCount)peak=day
  if(n)active++
  run=n?run+1:0;best=Math.max(best,run)
 }
 assert.equal(sum,total)
 console.log({total,active,best,peak})
 ticker(total,active,best);calendar(days);cards(total,peak,best,active);feature()
 const img=(key,alt)=>'<img src="./assets/'+key+'.svg" width="100%" alt="'+escaped(alt)+'">'
 const blocks=[
 '<picture>\n  <source media="(prefers-reduced-motion: reduce)" srcset="./assets/ticker-still.svg">\n  '+img('ticker',total+' contributions, '+active+' active days, '+best+'-day longest streak over the past year.')+'\n</picture>',
 '<a href="https://github.com/'+c.login+'/'+c.feature+'">'+img('lunar',c.title+'. '+c.caption.join(' ')+' View repository.')+'</a>',
 img('calendar','Public GitHub activity from '+days[0].date+' through '+days.at(-1).date),
 img('figures',total+' contributions. Peak of '+peak.contributionCount+' on '+peak.date+'. Longest streak of '+best+' days. '+active+' active days.'),
 ...c.links.map((l,i)=>{
   assert(/^https:\/\//.test(l.url))
   rect(0,0,900,100,paper,22)
   label(l.label,36,68,55,white,'i',325); label(l.detail,364,62,34,muted,'s',408)
   line('M810 70l39 -39m-39 0h39v39',rose,4)
   save('link-'+i,100,l.label)
   return '<a href="'+escaped(l.url)+'">'+img('link-'+i,l.label+' — '+l.detail)+'</a>'
 }),
 '<sub>Inspired by [thebedroomprogrammer](https://github.com/thebedroomprogrammer)</sub>'
 ]
 fs.writeFileSync('README.md',blocks.join('\n\n')+'\n')
}
main().catch(e=>{console.error(e);process.exitCode=1})

