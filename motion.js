(()=>{
// Each paw stays at the grass line. Only the rows above the cheeks breathe.
function draw(ctx,pose,ms,dir,eyes,still,gray=false){
 const outline='#b58f7c',fur=gray?'#dedddd':'#fbdfc6',milk='#fffaf4',ear='#ffc2cc',ink='#90654d',pink='#ffb2b4'
 function box(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
 function pair(x,y,w,h,c){box(x,y,w,h,c);box(90-x-w,y,w,h,c)}
 const wash=pose==='wash',walk=pose==='walk',sniff=pose==='sniff'
 const step=Math.floor(ms/90)%8
 const rub=wash&&ms>240&&ms<1610
 const lift=still?0:walk?0:wash?-2:sniff?1:Math.round(1-Math.cos(ms*.0025))
 const top=4-lift
 ctx.clearRect(0,0,90,60)
 const tickle=sniff&&ms>300&&ms<520
 for(const x of [21,54]){
  let y=top+(tickle&&x===21?2:0)
  box(x+3,y,9,3,outline);box(x,y+3,15,10,outline);box(x+3,y+3,9,7,ear)
 }
 box(27,top+9,36,8,fur)
 box(36,top+9,18,3,outline)
 pair(15,top+12,8,5,outline);box(23,top+12,44,6,fur)
 const stride=[0,1,2,1,0,-1,-2,-1][step]
 for(let j=0;j<2;j++){
  let x=(j?57:27)+(walk?(j?stride:-stride):0)
  let y=walk&&((step+4*j)%8)>4?52:55
  box(x,y,6,3,outline);box(x,y-3,6,3,milk)
 }
 for(let y=top+15;y<55;y++){
  let left=y<top+18?9:y<top+21?6:y<31?3:y<43?0:y<46?3:y<49?6:y<52?9:15
  let edge=y<top+18?15:y<top+21?9:y<top+24?6:y<34?3:y<46?3:y<49?6:y<52?9:15
  if(y<31)edge=Math.max(edge,left+3);if(y>=31&&y<43)edge=3; if(y>=43)edge=y<46?6:y<49?9:y<52?15:45
  box(left,y,90-left*2,1,outline)
  if(y>=52){pair(27,y,6,1,milk);continue}
  box(edge,y,90-2*edge,1,milk)
  let cheek=y<30?0:y<33?9:y<37?12:y<40?18:y<42?25:45
  let side=Math.max(cheek,edge)
  box(side,y,90-2*side,1,fur)
 }
 const dy=rub?1:sniff?-1:0
 const dx=walk?Math.round(2*Math.sin(Math.PI*ms/1440))*dir:0
 for(let side of [-1,1]){
  const x=45+side*6+dx
  if(eyes||rub)box(x-2,34+dy,4,2,ink)
  else box(x-1,29+dy,3,8,ink)
  const blush=45+14*side+dx
  box(blush-2,34+dy,4,1,pink);box(blush-3,35+dy,6,2,pink)
 }
 let y=35+dy-(sniff&&step%4<2?1:0)
 box(44+dx,y,3,2,'#f4808a')
 for(let j=0;j<3;j++)for(let s of [-1,1])box(45+dx+s*j,y+2+j,1,1,outline)
 if(wash){
  const reach=Math.min(1,ms/310,(1890-ms)/340)
  const h=Math.round(reach*(13+4*Math.sin(ms*.014)))
  const x=28+Math.round(5*reach)
  pair(x,48-h,8,6,outline);pair(x+1,47-h,6,8,outline)
  pair(x+1,49-h,6,4,milk);pair(x+2,48-h,4,6,milk)
  pair(x+3,49-h,2,1,ear)
 }
}
let gray=false
try{gray=localStorage.getItem('hoshi.hamster')==='gray'}catch{}
function setSkin(value){
 gray=value
 document.documentElement.dataset.coat=gray?'gray':'beige'
 try{localStorage.setItem('hoshi.hamster',gray?'gray':'beige')}catch{}
 document.querySelectorAll('.coats button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i%2===Number(gray))))
}
setSkin(gray)
window.chooseCoat=setSkin
window.coats=()=>'<div class="coats"><strong>毛色を選ぶ</strong>'+['ベージュ','グレー'].map((name,i)=>'<button aria-pressed="'+(Number(gray)===i)+'" onclick="chooseCoat('+!!i+')"><img alt="" src="'+(i?'gray':'ham')+'.svg?v=10">'+name+'</button>').join('')+'</div>'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let breath=0,pet,ctx,heart,last=0,x=50,from=50,to=50,mode='rest',t=0,duration=3000,dir=1,seq=0,blink=1100
function rest(){mode='rest';t=0;duration=2200+Math.random()*2300;blink=700+Math.random()*1100}
function act(){
 mode=['wash','walk','sniff','walk','wash','sniff'][seq++%6];t=0
 if(mode==='walk'){
  dir=x>55?-1:x<45?1:Math.random()<.5?-1:1
  from=x;to=Math.max(32,Math.min(68,x+dir*(10+Math.random()*8)))
  duration=1440
 }else{duration=mode==='wash'?1890:1150;if(mode==='sniff')dir*=-1}
}
function tick(){
 const el=document.querySelector('.lake .ham'),now=performance.now(),dt=Math.min(100,now-last);last=now
 if(!el||document.hidden)return
 if(el!==pet){
  pet=el;heart=el.parentNode.querySelector('.heart')
  const canvas=document.createElement('canvas');canvas.width=90;canvas.height=60;pet.append(canvas);ctx=canvas.getContext('2d')
  rest();duration=2300
 }
 const menu=pet.parentElement.classList.contains('fan-open')
 const paused=reduced.matches||document.querySelector('dialog[open],#sky')
 const waiting=menu||pet.matches(':active')
 if(!paused)breath+=dt
 if(menu)x=50
 if(paused){if(t)rest()}
 else{
  if(waiting&&mode!=='rest')rest()
  t+=dt
  if(t>=duration){if(waiting)rest();else if(mode==='rest')act();else{if(mode==='walk')x=to;rest()}}
  if(mode==='walk'){let v=t/duration;x=from+(to-from)*(v-Math.sin(2*Math.PI*v)*.1)}
 }
 draw(ctx,mode,mode==='rest'?breath:t,dir,mode==='rest'&&t>=blink&&t<blink+130,!!paused,gray)
 pet.style.left=(x-13.5)+'%';heart.style.left=(x+10)+'%';heart.style.opacity=mode==='rest'?1:0
}
tick();setInterval(tick,45)
})()
