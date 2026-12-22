// 在 Node.js 中运行 node scripts/coast.mjs，生成独立的动态 SVG。无需安装依赖。
import { writeFileSync } from 'node:fs'

const W=480, H=166
let seed=80235
const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
const rand=(a,b)=>a+Math.floor(rnd()*(b-a+1))
const pick=a=>a[rand(0,a.length-1)]
const colors=new Map()
const color=(light,dark=light)=>{
  const key=light+'-'+dark
  if (!colors.has(key)) colors.set(key,{day:'#'+light,night:'#'+dark,id:'p'+colors.size})
  return colors.get(key).id
}
const ramp=(a,b,t)=>[0,2,4].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
const art=[]
let pixels
function layer(){pixels=Array.from({length:H},()=>Array(W))}
function dot(x,y,c){x=Math.floor(x);y=Math.floor(y);if(x>=0&&y>=0&&x<W&&y<H)pixels[y][x]=c}
function box(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)dot(x+i,y+j,c)}
function line(x,y,u,v,c){
  const n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
  for(let t=0;t<=n;t++)dot(Math.round(x+(u-x)*t/n),Math.round(y+(v-y)*t/n),c)
}
function oval(x,y,w,h,c){
  for(let j=-h;j<=h;j++){
    const k=Math.round(w*Math.sqrt(1-(j*j)/(h*h)))
    box(x-k,y+j,k*2+1,1,c)
  }
}
function paths(){
  const runs=new Map()
  for(let y=0;y<H;y++){
    for(let x=0;x<W;){
      const c=pixels[y][x]
      let end=x+1
      while(end<W&&pixels[y][end]===c)end++
      if(c)runs.set(c,(runs.get(c)||'')+'M'+x+' '+y+'h'+(end-x))
      x=end
    }
  }
  return [...runs].map(([c,d])=>'<path class="'+c+'" d="'+d+'"/>').join('\n')
}
function add(name,attr=''){
  art.push('<g class="'+name+'" '+attr+'>'+paths()+'</g>')
  layer()
}
const white=color('fffef2','e0f4ff'),light=color('fff2c0','ffdd88'),ink=color('163658','101934')
const seaInk=color('1d6091','233d6a')
const clear=color('e0ffff','91e7fb')
const jade=color('11978e','1e536c')
const cloud=[
  color('6db3ea','414985'),color('92cbf5','5b5692'),color('bae6fc','886199'),
  color('e2f9ff','d77e97'),color('fffef4','ffc497')
]
layer()
for(let y=0;y<98;y++){
  const t=Math.floor(y/3)*3/97
  box(0,y,W,1,color(ramp('1054bb','75e4ff',t),ramp('10193f','ee808f',Math.pow(t,2.4))))
}
add('sky')
const star=color('fff6cc')
for(let i=0;i<146;i++){
  const x=rand(2,W-1),y=rand(0,75)
  dot(x,y,star)
  if(i%17===0){box(x-1,y,3,1,star);box(x,y-1,1,3,star)}
}
oval(260,18,11,11,color('fff7c8'))
oval(256,14,10,10,color('17204a'))
add('night')
function puff(x,y,r,h){
  // 受光的一侧保留亮边，云底沿风向拉长。
  const balls=[[x,y,r,h]]
  for(let i=0;i<Math.round(r*.85);i++){
    const angle=rnd()*Math.PI*2
    const k=rnd()*.3+.10
    balls.push([x+Math.round(Math.cos(angle)*r*.84),y+Math.round(Math.sin(angle)*h*.79),Math.ceil(r*k),Math.ceil(h*k)])
  }
  for(let pass=0;pass<5;pass++){
    for(const [cx,cy,rx,ry] of balls){
      let u=cx-Math.floor(pass*rx*.101),v=cy-Math.floor(pass*ry*.126)
      let w=Math.ceil(rx*(1-pass*.074)),b=Math.ceil(ry*(1-pass*.11))
      if (pass===4&&cy>y+h*.26)continue
      oval(u,v,w,b,cloud[pass])
    }
  }
}
for(const [x,y,r,h] of [
  [433,42,35,23],[415,68,40,18],[456,74,45,16],[393,63,33,19],
  [382,35,31,26],[349,54,33,24],[402,70,31,17],[373,65,29,22],
  [318,64,26,16],[345,79,28,15],[303,78,27,13],[270,85,18,9],
  [238,88,19,6],[202,93,12,4],[473,42,17,10],
  [8,83,19,9],[29,89,17,5],[76,94,23,4],[131,91,12,5],[146,94,8,4],
  [285,59,9,4],[475,75,23,13],[460,82,34,12]
])puff(x,y,r,h)
for(let i=0;i<84;i++){
  const x=rand(1,W-18),y=rand(83,96)
  box(x,y,rand(2,24),1,pick(cloud.slice(2)))
}
for(const [x,y,l] of [[174,12,31],[191,10,16],[212,57,29],[199,59,22],[243,71,39],[4,68,12],[41,8,42],[22,10,37],[440,15,25],[462,13,14]]){
  box(x,y,l,1,cloud[0]);box(x+Math.round(l*.4),y-1,Math.round(l*.8),1,cloud[1])
}
add('clouds')
function ridge(points,c,noise=1){
  for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[u,v]=points[i]
    for(let j=x;j<=u;j++){
      const top=Math.round(y+(v-y)*(j-x)/(u-x))+rand(0,noise)
      box(j,top,1,100-top,c)
    }
  }
}
ridge([[0,78],[22,85],[30,84],[59,95],[94,98],[118,91],[130,89],[139,92],[153,85],[164,86],[196,96],[212,94],[221,98],[241,96],[252,91],[263,92],[289,80],[307,85],[314,84],[362,91],[387,77],[434,91],[480,73]],color('6dafe0','925880'))
ridge([[0,88],[8,86],[17,88],[63,98],[135,98],[148,93],[164,91],[174,94],[199,98],[235,99],[265,96],[288,89],[322,95],[342,92],[388,85],[401,88],[459,82],[479,74]],color('418ec6','523f73'))
for(let y=98;y<H;y++){
  const t=Math.floor((y-98)/4)*4/68
  box(0,y,W,1,color(ramp('167fbd','24dfcb',t),ramp('273867','177598',t)))
}
const wave=[color('2aacea','6f5291'),color('3edee2','33829b'),color('77f6dc','4d9caf'),color('0a8abb','142955')]
for(let i=0;i<660;i++){
  const x=rand(0,479),y=rand(98,H)
  box(x,y,rand(1,4+Math.floor((y-98)*.19)),1,pick(wave))
}
for(let i=0;i<160;i++){
  const y=rand(99,165),x=rand(175,305)+rand(-40,40)
  box(x,y,rand(1,6),1,pick([clear,color('96fefa','f89793'),color('6af6df','ffcca1')]))
}
for(const [x,y] of [[90,106],[234,103],[56,119],[306,106]]){
  for(let i=1;i<7;i++)box(x-i+1,y-6+i,i,1,white)
  box(x-7,y+2,12,1,ink);box(x-5,y+3,9,1,seaInk)
}
add('coast')
for(let j=0;j<3;j++){
  for(let i=0;i<30;i++){
    const x=rand(0,474),y=rand(102,163)
    dot(x,y,white)
    if(i%3===0){box(x-2,y,5,1,white);box(x,y-1,1,3,white)}
  }
  add('glint g'+j)
}


const forest=[color('103756','0c1835'),color('115467','172648'),color('137677','1a405c'),color('129470','215c6d'),color('54b855','387171'),color('a5d846','568a76'),color('e4f47a','d29774')]
const rock=[color('224566','1c1b39'),color('305975','342951'),color('498299','52416b'),color('82afad','aa647b'),color('f1d2a2','f39780')]
function bush(x,y,r,index){
  oval(x,y,r,Math.ceil(.76*r),forest[index])
  for(let j=0;j<r*3;j++){
    const a=rnd()*Math.PI*2, size=rand(1,Math.max(2,Math.round(r*.28)))
    const dx=Math.cos(a)*r,dy=Math.sin(a)*.72*r
    const k=Math.min(6,index+Math.round((1-(dx*.25+dy)/r)*1.1))
    oval(x+dx,y+dy,size,Math.round(size*.75),forest[k])
    if(k<6)box(x+dx-1,y+dy-1,size,1,forest[k+1])
  }
}
function tree(x,y,h){
  box(x-1,y-h,2,h,ink)
  for(let i=1;i<=h*.89;i++){
    const w=Math.floor(i*.22+Math.sin(i*1.4)*1.6)
    box(x-w,y-h+i,w*2+1,1,forest[1])
    box(x-w,y-h+i,rand(1,w+1),1,forest[pick([2,3,4])])
  }
}
for(let i=339;i<480;i++){
  const y=98-Math.round(Math.max(0,Math.sin((i-339)*.017)*32))+rand(-2,1)
  box(i,y,1,103-y+rand(-1,1),rock[1])
}
for(let i=0;i<108;i++){
  let x=rand(347,479),y=102-Math.floor(Math.sin((x-339)*.017)*31)+rand(0,16)
  const c=pick(rock.slice(0,4))
  const size=rand(1,5)
  for(let n=0;n<rand(3,15)&&y+n<=103;n++)box(x-Math.floor(n*.46),y+n,size,1,c)
}
for(let j=0;j<90;j++){
  const x=rand(338,479),y=rand(101,106)
  oval(x,y,rand(2,9),rand(1,3),pick(rock.slice(0,3)))
  box(x-rand(2,6),y-1,rand(1,5),1,rock[3])
}
for(let j=0;j<65;j++)box(rand(333,479),rand(105,109),rand(2,11),1,pick([jade,clear,seaInk]))
for(let j=0;j<22;j++)bush(rand(365,485),rand(86,94),rand(2,6),rand(0,2))
for(let i=0;i<32;i++){
  const x=rand(348,481)
  bush(x,95-Math.floor(Math.sin((x-339)*.017)*28),rand(4,11),rand(1,3))
}
for(const [x,h] of [[383,17],[392,18],[402,11],[440,18],[446,15],[461,23],[472,29],[476,20]])tree(x,68,h)
const red=color('e94337','ad3250'),hot=color('ff8650','ff7b4c'),deep=color('982838','6b2851')
const sh=color('b3deea','60547d'),roof=color('1c4165','261e44')
function house(x,y,w,h){
  box(x,y,w,h,white);box(x+w-5,y,5,h,sh)
  for(let i=2;i<w-5;i+=5)box(x+i,y+3,2,3,ink)
  for(let j=0;j<5;j++){
    box(x-2+j,y-j,w+4-2*j,1,j===0?deep:red)
    box(x-2+j,y-j,4,1,hot)
  }
}
house(394,60,16,9);house(424,59,19,8)
function lighthouse(x,y){
  box(x,y-26,1,10,ink)
  box(x-1,y-24,3,2,hot)
  box(x-7,y-11,15,11,ink);box(x-5,y-10,11,8,light)
  box(x+3,y-10,3,8,hot)
  box(x-1,y-7,3,3,white)
  for(let j=0;j<8;j++){
    box(x-j-1,y-18+j,j*2+3,1,deep)
    box(x-j-1,y-18+j,j+2,1,j%3?red:hot)
  }
  for(let i=0;i<34;i++){
    const w=6+Math.floor(i/7)
    const band=i>=8&&i<16
    box(x-w,y+i,w*2+1,1,band?red:white)
    box(x+1,y+i,w,1,band?deep:sh)
    box(x+w-2,y+i,3,1,band?deep:rock[2])
  }
  for(let j=-11;j<=11;j+=2)box(x+j,y-5,1,6,roof)
  box(x-11,y-5,23,1,ink);box(x-11,y-1,23,2,ink);box(x-9,y+1,19,1,roof)
  for(let j of [3,18,27])box(x-3,y+j,2,4,roof)
  box(x-12,y+32,25,2,rock[1])
}
lighthouse(417,33)
for(let i=0;i<22;i++)bush(rand(373,480),rand(70,83),rand(4,9),rand(1,3))
add('headland')
const stone=[color('193c61','101c3a'),color('2e5674','1b2445'),color('4e8196','342e55'),color('8cb1b4','604671'),color('d3dfc4','a86982'),color('ffedbb','ed8b89')]
const track=122
for(let k=-20;k<520;k+=72){
  const depth=rand(28,37)
  for(let d=0;d<depth;d++){
    const w=d<26?Math.round(35-Math.sqrt(1-Math.pow(1-d/26,2))*29):6
    box(k-w,track+d,2*w+1,1,stone[1])
    box(k-w,track+d,Math.max(1,w-1),1,d<5?stone[2]:stone[3])
    box(k-w+1,track+d,1,1,stone[4])
    box(k+2,track+d,w-2,1,stone[0])
    if(d%5===1&&d>4)box(k-w,track+d,w+2,1,stone[2])
    if(d>4)box(k+rand(-w,0),track+d,2,1,stone[2])
  }
  const bottom=track+depth
  box(k-8,bottom-4,16,4,stone[0]);box(k-8,bottom-4,8,3,stone[2])
  for(let i=0;i<20;i++)box(k+rand(-16,8),bottom+rand(-1,6),rand(3,16),1,pick([jade,stone[1],clear,seaInk]))
}
box(0,track-3,W,3,stone[1])
box(0,track-1,W,1,stone[4])
box(0,track+1,W,1,stone[0])
for(let i=0;i<W;i+=6)box(i,track-4,4,2,ink)
box(0,track-5,W,1,ink)
for(let x=-31;x<W+62;x+=94){
  box(x,78,2,42,stone[1]);box(x,78,1,39,stone[4])
  box(x-7,80,15,1,ink);line(x,85,x+6,80,stone[1])
  box(x+4,78,2,2,ink);box(x-5,78,2,2,ink)
  for(let i=0;i<94;i++){
    dot(i+x,78+Math.round(4*Math.sin(i*Math.PI/94)),stone[1])
    dot(i+x,88,stone[1])
    if(i%19===0)box(i+x,78+Math.round(4*Math.sin(i*Math.PI/94)),1,8-Math.round(4*Math.sin(i*Math.PI/94)),stone[2])
  }
  line(x,83,x+7,88,stone[1])
}
add('viaduct')
function carriage(x,y){
  const window=color('24608a','42416e'),gleam=color('8fdbec','ffb455'),seat=color('1c3860','eb7654')
  box(x+1,y+1,82,18,deep);box(x,y+4,84,14,ink)
  box(x+2,y,79,1,white);box(x+2,y+1,79,1,sh)
  box(x+7,y-2,14,2,stone[2]);box(x+60,y-2,12,2,stone[2])
  box(x+1,y+2,82,15,red)
  box(x+1,y+3,82,1,hot)
  box(x+1,y+13,82,2,light)
  box(x+1,y+17,82,1,deep)
  box(x+1,y+19,82,2,stone[0])
  for(const off of [3,20,30,46,56,73]){
    box(x+off,y+5,9,7,deep);box(x+off,y+5,8,6,window)
    box(x+off,y+6,7,4,gleam)
    box(x+off+4,y+7,3,3,window)
    box(x+off+1,y+9,2,2,seat)
    box(x+off+1,y+6,2,1,light)
  }
  for(const d of [13,39,66]){
    box(x+d,y+4,6,14,deep);box(x+d+1,y+4,5,13,red)
    box(x+d+1,y+5,4,7,window);box(x+d+1,y+6,3,4,gleam)
    box(x+d+1,y+15,5,1,hot)
  }
  for(const d of [7,13,66,72]){
    box(x+d,y+20,5,3,ink);box(x+d+1,y+21,2,1,stone[2])
  }
  box(x,y+13,3,2,light);box(x,y+16,4,1,hot)
}
carriage(0,94);carriage(86,94)
box(84,100,2,14,ink)
for(const x of [31,120]){
  line(x,93,x+7,90,ink);line(x+7,90,x+3,88,ink);box(x,88,9,1,ink)
}
add('train','transform="translate(159)"')
for(let i=0;i<W;i+=9)box(i,117,1,5,stone[2])
box(0,117,W,1,stone[5])
add('railing')


for(const [x,y,s] of [[158,13,1],[241,32,2],[226,42,1],[284,17,1],[192,48,1],[261,38,1],[303,28,1]]){
  for(let i=0;i<4;i++){
    const v=[2,1,0,0][i]
    box(x-i*s,y+v*s,s,s,white);box(x+i*s,y+v*s,s,s,white)
  }
}
add('birds')
for(let side=0;side<=1;side++){
  const sign=side===0?1:-1
  const base=side===0?0:479
  for(let i=0;i<106;i++){
    const x=base+sign*i
    const y=Math.round(102+Math.sqrt(i)*5.9+Math.sin(i*.115)*4)
    box(x,y,1,80,forest[0])
  }
  for(let i=0;i<50;i++){
    const u=rand(0,128)
    const x=base+sign*u,y=112+Math.floor(Math.sqrt(u)*5)+rand(-6,12)
    bush(x,y,rand(4,13),rand(0,3))
  }
  for(let i=0;i<64;i++){
    const u=rand(0,101)
    const x=base+sign*u,y=125+Math.floor(Math.sqrt(u)*4.4)+rand(-3,19)
    line(x,y,x+rand(-4,4),y-rand(2,8),pick(forest.slice(1,5)))
  }
  for(let i=0;i<36;i++){
    const u=rand(1,95),x=base+sign*u,y=121+Math.floor(Math.sqrt(u)*4.6)+rand(-5,19)
    const c=pick([white,light,color('ffbf3c','ffbb5c'),color('ff845b','f75166')])
    box(x-1,y,3,1,c)
    if(i%3!==0){
      box(x,y-1,1,3,c)
      dot(x,y,color('ff892d','e7565d'))
    }
  }
}
add('meadow')
// 五个像素字各 15×15 格。标题与昵称不依赖访问者的字体。
const letters=[
  // 努
  ['3,0 1,4 6,7','0,2 7,2','6,2 5,4 3,6 0,7','8,1 14,1 13,3 11,5 8,7','9,2 10,4 12,6 14,7','2,9 12,9 11,13 10,14 8,14','6,7 6,10 5,12 2,14'],
  // 力
  ['1,4 13,4 12,12 11,14 8,14','7,0 7,4 6,8 5,10 3,12 0,14'],
  // 的
  ['3,0 2,3','0,3 0,14','0,3 5,3 5,13 0,13','0,8 5,8','9,0 8,3 6,6','8,3 14,3 13,13 12,14 10,14','8,7 10,10'],
  // 小
  ['7,0 7,13 6,14 4,14','3,5 2,9 0,11','11,5 13,8 14,11'],
  // 雨
  ['0,1 14,1','1,14 1,4 13,4 13,14 11,14','7,1 7,14','3,7 5,8','3,10 5,11','9,7 11,8','9,10 11,11']
]
const title=color('fffee9','fffde3'),shadow=color('11448e','0b1034'),edge=color('144f9a','2a2852')
const glyphs={
  S:'0f10100e01011e',t:'0008081e080906',u:'0000111111130d',d:'01010d1311110f',i:'04000c0404040e',
  o:'00000e1111110e',s:'00000f100e011e',X:'11110a040a1111',a:'00000e010f110f',Y:'11110a04040404',
  '@':'0e11151717100e',_:'0000000000001f'
}
function signature(x,y,c){
  ;[...'@StudiousXiaoYu'].forEach((ch,i)=>{
    const bits=glyphs[ch].match(/../g).map(hex=>parseInt(hex,16))
    for(let row=0;row<7;row++)for(let col=0;col<5;col++)if(bits[row]&(16>>col))dot(x+col+i*6,y+row,c)
  })
}
function name(x,y,c){
  letters.forEach((parts,i)=>{
    for(const part of parts){
      const pts=part.split(' ').map(p=>p.split(',').map(Number))
      for(let j=1;j<pts.length;j++){
        const [x0,y0]=pts[j-1],[x1,y1]=pts[j]
        const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))
        for(let s=0;s<=n;s++){
          const px=Math.round(x0+(x1-x0)*s/n),py=Math.round(y0+(y1-y0)*s/n)
          box(x+i*37+px*2,y+py*2,3,3,c)
        }
      }
    }
  })
}
for(let n=1;n<=3;n++)name(25+n,24+n,shadow)
name(25,24,title)
add('wordmark')
const band=color('185ca0','282549')
box(0,1,106,10,band)
box(1,0,104,12,band)
signature(5,2,white)
box(97,8,5,1,white)
add('label','transform="translate(25 62) scale(1.66 1.22)"')
const palette=Array.from(colors.values())
const css=palette.map(c=>'.'+c.id+'{stroke:'+c.day+'}').join('')
const dark=palette.filter(c=>c.day!==c.night).map(c=>'.'+c.id+'{stroke:'+c.night+'}').join('')
const out='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+W+' '+H+'" width="'+W*3+'" height="'+H*3+'" role="img" aria-labelledby="title desc">\n'+
'<title id="title">努力的小雨 · StudiousXiaoYu</title>\n'+
'<desc id="desc">海鸥掠过浪花，一列红色电车驶过灯塔下的跨海大桥。灵感来自我的短片《风经过的夏天》。</desc>\n'+
'<style>\n'+css+'\n.night{display:none}\n@media(prefers-color-scheme:dark){.night{display:block}'+dark+'}\n'+
  '@media(prefers-reduced-motion:no-preference){\n'+
'.train{animation:rail 26s steps(652,end) -12.8s infinite}.birds{animation:glide 8s ease-in-out infinite alternate}.clouds{animation:drift 20s linear infinite alternate}\n'+
'.glint{animation:twinkle 3s steps(4,end) infinite}.g1{animation-delay:-1s}.g2{animation-delay:-2s}\n'+
  '@keyframes rail{from{transform:translateX(480px)}to{transform:translateX(-172px)}}\n'+
  '@keyframes glide{from{transform:translate(0,0)}to{transform:translate(-14px,-4px)}}\n'+
  '@keyframes drift{from{transform:translateX(0)}to{transform:translateX(9px)}}\n'+
  '@keyframes twinkle{0%,100%{opacity:.1}50%{opacity:1}}}\n</style>\n'+
'<g fill="none" shape-rendering="crispEdges" transform="translate(0 .5)">\n'+art.join('\n')+'\n</g></svg>\n'
writeFileSync(new URL('../assets/coast.svg',import.meta.url),out)

// README 的三枚图标，使用和列车相同的像素网格。
const paint={
  n:color('152e50','7895ae'), d:color('295276','284265'),
  w:color('fff9e4','fff7dc'), t:color('5bceda','70e5e5'),
  r:red, a:hot, y:color('ffd14c','ffd873'), b:color('3887da','518dd8')
}
const icons={
  cinema:[
    '                  ',
    '   nnnn  nnnn     ',
    '  nwwwwnnwwwwn    ',
    '  nwddwnnwddwn    ',
    '  nwddwnnwddwn    ',
    '  nwwwwnnwwwwn    ',
    '   nnnnnnnnnn   nn',
    '  naaaaaaaaann nwn',
    '  nrrrrrrrrrnnwwwn',
    '  nrwwrrrrrrndwwwn',
    '  nrwwrrrrrrndwwwn',
    '  nrrrrrrrrrnnwttn',
    '  nrrrrrrrrrn nntn',
    '  nnnnnnnnnnn   nn',
    '      nwn         ',
    '     ndddn        ',
    '    nn   nn       ',
    '                  '],
  toolbox:[
    '                  ',
    '      nnnnnn      ',
    '     nwwwwwwn     ',
    '     nwnnnnwn     ',
    '  nnnnnnnnnnnnnn  ',
    ' nttttttttttttttn ',
    ' nbbbbbbbbbbbbbbn ',
    ' nbbbbnnnnnnbbbbn ',
    ' nddddnyyyynddddn ',
    ' nnnnnnyyyynnnnnn ',
    ' nbbbbnnnnnnbbbbn ',
    ' nbbbbbbbbbbbbbbn ',
    ' nbbbbbbbbbbbbbbn ',
    ' nddddddddddddddn ',
    '  nnnnnnnnnnnnnn  ',
    '                  ',
    '                  ',
    '                  '],
  post:[
    '                  ',
    '          nnnnn   ',
    '         nrrrrn   ',
    '         nrnnnn   ',
    '    nnnnnnrnnnn   ',
    '   nwwwwnnrwwwwn  ',
    '  nwttttwnrttttwn ',
    '  nddddddnrtttttn ',
    '  nnnnnnndttttttn ',
    '  nwwwwwnnttttttn ',
    '  nwwywwntbbbbbbn ',
    '  nwywywntbbbbbbn ',
    '  nwwwwwndddddddn ',
    '  nnnnnnnnnnnnnn  ',
    '        nayn      ',
    '        nayn      ',
    '        nnnn      ',
    '                  ']
}
for (const [name,rows] of Object.entries(icons)){
  layer()
  rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ch!==' ')dot(x,y,paint[ch])}))
  const cs=Object.values(paint).map(id=>Array.from(colors.values()).find(c=>c.id===id))
  const rules=night=>cs.map(c=>'.'+c.id+'{stroke:'+(night?c.night:c.day)+'}').join('')
  writeFileSync(new URL('../assets/'+name+'.svg',import.meta.url),
    '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 18 18">'+
    '<style>'+rules(false)+'@media(prefers-color-scheme:dark){'+rules(true)+'}</style>'+
    '<g fill="none" transform="translate(0 .5)" shape-rendering="crispEdges">'+paths()+'</g></svg>\n')
}

// 留出透明天空，让页尾的水面和 GitHub 背景自然衔接。
art.length=0
layer()
for(let i=0;i<W;i++){
  const y=34+Math.round(1.8*Math.sin(i*.077)+Math.sin(i*.16)+1.2*Math.cos(i*.03))
  box(i,y,1,16,cloud[2])
  box(i,y+2,1,14,wave[1])
  box(i,y+4,1,11,wave[0])
  box(i,y+8,1,10,seaInk)
}
for(let i=0;i<245;i++){
  const x=rand(0,479),y=rand(35,47)
  box(x,y,rand(2,10),1,pick([white,clear,wave[1],wave[0]]))
}
add('ripples')
for(let i=0;i<26;i++){
  const x=rand(5,474),y=rand(32,44)
  box(x-2,y,5,1,white)
  box(x,y-1,1,3,white)
}
add('foam')
for(const [x,y] of [[59,23],[78,19],[96,26],[397,15],[408,20],[307,24]]){
  for(let i=0;i<4;i++){
    const v=[2,1,0,0][i]
    dot(x-i,y+v,seaInk);dot(x+i,y+v,seaInk)
  }
}
add('terns')
const fur=color('9c532d','a75c45'),gold=color('e89c4b','dc804a'),cream=color('ffe5ab','ffdda0')
const body=color('542c30','421f3c'),ear=color('fc8970','f78b6f')
const pupil=color('251b2a')
const paper=color('fff5dd','ffdebd'),fold=color('e99848','c77453')
for(const x of [232,248]){
  oval(x,10,4,4,body);oval(x,10,3,3,fur);oval(x,10,2,2,ear)
}
oval(240,15,12,11,body);oval(240,15,11,10,fur);oval(240,13,10,8,gold)
oval(240,29,10,9,body);oval(240,29,9,8,fur);oval(240,30,6,7,cream)
box(230,23,19,3,red);box(232,22,14,2,hot)
box(249,23,8,3,red);box(255,21,6,3,red);box(248,25,8,1,deep)
oval(240,18,10,5,cream);oval(236,16,4,3,cream);oval(244,16,4,3,cream)
for(const x of [234,245]){
  box(x,12,2,3,pupil);dot(x,12,white)
}
for(const x of [232,246])box(x,17,3,1,ear)
oval(240,16,2,1,pupil);box(240,17,1,2,pupil)
box(238,19,2,1,body);box(241,19,2,1,body)
for(const x of [226,251]){
  box(x,17,4,1,body);box(x,19,4,1,body)
}
for(let j=0;j<14;j++){
  const a=214+Math.floor(j*.95)
  const b=266-Math.floor(j*.95)
  box(a,26+j,b-a+1,1,body)
  if(j===0||j===13)continue
  box(a+1,26+j,b-a-1,1,fold)
  const size=Math.min(2*j,b-a-1)
  box(a+1,26+j,size,1,paper);box(b-size,26+j,size,1,hot)
  box(a+1,26+j,Math.max(1,j-2),1,light)
  box(b-j+1,26+j,Math.max(1,j-1),1,red)
}
for(const x of [233,247]){
  oval(x,27,3,2,body);oval(x,26,2,2,gold)
}
box(219,39,42,1,clear);box(230,40,20,1,white)
add('otter')
const footer=Array.from(colors.values()).filter(c=>art.some(p=>p.includes('"'+c.id+'"')))
const stroke=mode=>footer.map(c=>'.'+c.id+'{stroke:'+c[mode]+'}').join('')
writeFileSync(new URL('../assets/otter.svg',import.meta.url),
  '<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="144" viewBox="0 0 480 48" role="img" aria-label="坐纸船的小水獭">\n'+
  '<style>'+stroke('day')+'@media(prefers-color-scheme:dark){'+stroke('night')+'}\n'+
  '@media(prefers-reduced-motion:no-preference){.otter{animation:boat 3s ease-in-out infinite alternate}.foam{animation:light 2s ease-in-out infinite alternate}'+
  '@keyframes boat{from{transform:translate(-3px,-1px)}to{transform:translate(3px,1px)}}@keyframes light{from{opacity:.1}to{opacity:1}}}</style>\n'+
  '<g fill="none" shape-rendering="crispEdges" transform="translate(0 .5)">'+art.join('\n')+'</g></svg>\n')
