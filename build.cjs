const fs=require('node:fs'),assert=require('node:assert/strict')
const c=require('./profile.json'),font=require('./glyphs.json')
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
function save(name,height,title,style=''){
 const src='<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="900" height="'+height+'" viewBox="0 0 900 '+height+'"><title>'+escaped(title)+'</title>'+style+s+'</svg>\n'
 fs.writeFileSync('assets/'+name+'.svg',src)
 s=''
}
function render(days,total,peak,best,active,small){
 const suffix=small?'-small':'', h=small?355:227
 rect(0,0,900,h,paper,22)
 label('Activity',30,small?77:49,small?75:43,white,'i')
 label('Past year',small?707:792,small?68:43,small?34:17,muted)
 const off=new Date(days[0].date).getUTCDay(), cols=Math.ceil((off+days.length)/7)
 const step=830/(cols-1)
 for(let i=0;i<days.length;i++){
  const {date,contributionCount:n}=days[i],w=Math.floor((off+i)/7), x=35+w*step,y=(small?164:98)+((off+i)%7)*step*(small?1.6:1)
  if(date.endsWith('-01')&&w<cols-1&&(!small||Number(date.slice(5,7))%2))label(new Date(date).toLocaleString('en-US',{month:'short',timeZone:'UTC'}),x-10,small?129:76,small?28:14,muted)
  dot(x,y,n?6.7:4.8,n===0?'#37373e':n===1?'#a33b62':n<4?'#e15989':n<9?rose:'#ffcedf')
 }
 const values=[['Contributions',total],['Active days',active],['Peak day',peak.contributionCount],['Best streak',best+'d']]
 const row=small?2:4, height=small?145:108,gap=small?16:12,width=(900-gap*(row-1))/row
 values.forEach(([key,value],i)=>{
 let x=i%row*(width+gap),y=h+gap+Math.floor(i/row)*(height+gap)
 rect(x,y,width,height,paper,small?22:18)
 dot(x+(small?32:22),y+(small?38:27),small?5:3,rose)
 label(key,x+(small?51:34),y+(small?49:33),small?34:17,muted)
 label(value,x+(small?25:18),y+(small?124:89),small?76:52,white,'i',width-40)
 })
 save('activity'+suffix,h+(height+gap)*4/row,'GitHub activity over the past year')
 c.links.forEach((l,i)=>{
 const H=small?98:65
 rect(0,0,900,H,paper,18)
 label(l.label,30,small?66:45,small?52:34,white,'i',285)
 label(l.detail,small?333:245,small?61:39,small?33:17,muted,'s',445)
 line(small?'M824 65l32 -32m-32 0h32v32':'M850 42l18 -18m-18 0h18v18',rose,small?4:2)
 save('link-'+i+suffix,H,l.label)
 })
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
 for(const small of [false,true])render(days,total,peak,best,active,small)
 const pic=(id,alt)=>'<picture><source media="(max-width: 760px)" srcset="./assets/'+id+'-small.svg"><img width="96%" src="./assets/'+id+'.svg" alt="'+escaped(alt)+'"></picture>'
 const blocks=[pic('activity',total+' contributions over the past year, '+active+' active days, peak of '+peak.contributionCount+' on '+peak.date+', longest streak of '+best+' days.'),...c.links.map((l,i)=>'<a href="'+escaped(l.url)+'">'+pic('link-'+i,l.label+' — '+l.detail)+'</a>'),'<sub>Inspired by <a href="https://github.com/thebedroomprogrammer">thebedroomprogrammer</a></sub>']
 fs.writeFileSync('README.md',blocks.map(x=>'<p align="center">'+x+'</p>').join('\n\n')+'\n')
}
main().catch(e=>{console.error(e);process.exitCode=1})
