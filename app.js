const $=q=>document.querySelector(q),m=$('main'),d=$('dialog'),today=()=>new Date().toLocaleDateString('ja-JP'),names=['探索','創造','つながり','勇気'],labels=['ホーム','マイページ','冒険','記録'],icons=['⌂','<svg width=18 height=18 viewBox="0 0 16 16" fill=currentColor aria-hidden=true><path d="M5 1h6v6H5zM4 9h8v2h2v4H2v-4h2z"/></svg>','♢','▤'];
let s=(()=>{try{return JSON.parse(localStorage.hoshi1)}catch{return null}})()||{goal:'自分の「好き」を見つける',name:'',interest:'デザイン',log:[],deck:[0,1,2],wins:[],extra:false},page=0,pick=0,f,answers=[];
function save(){try{localStorage.hoshi1=JSON.stringify(s)}catch{}}
function esc(x){return String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
const btn=(a,b,c='')=>'<button class="'+c+'" onclick="'+b+'">'+a+'</button>',row=(a,b)=>'<div class=row>'+a+b+'</div>',bar=n=>'<div class=bar><i style="width:'+n+'%"></i></div>',field=(id,txt)=>'<textarea maxlength="180" id="'+id+'" placeholder="'+txt+'"></textarea>';
function card(i,b,active){return '<button aria-pressed="'+active+'" aria-label="'+names[i]+'" class="card '+(active?'sel':'')+'" onclick="'+b+'"><img src="card'+i+'.png" width="368" height="600" alt=""><span>'+names[i]+'</span></button>'}
function modal(title,content){d.innerHTML=row('<h2>'+title+'</h2>',btn('×','d.close()','close'))+content;if(!d.open)d.showModal()}
const demoGoal='デザイナーの仕事を体験する'
const skills=['観察力','創造力','表現力','行動力']
const pool=[
 ['身近なものをデッサンする','マグカップを10分間、鉛筆で描こう。持ち手の形や光と影に注目してみてね。',1,0,'描いて初めて気づいた形や影は？'],
 ['紙で小さな椅子をつくる','紙を折ったり切ったりして、mochiが座れる椅子をつくろう。',1,3,'椅子を安定させるために何を工夫した？'],
 ['デザイン展を見に行く','ポスターや日用品の展示で、気になる作品を一つ選ぼう。オンライン展示でも大丈夫。',0,1,'どの作品の、どんな工夫に惹かれた？'],
 ['作品を人に見せる','描いた絵や写真を一つ見せて、最初に目に入ったところを聞いてみよう。',3,2,'予想と違った反応はあった？'],
 ['友だちに贈るしおりをつくる','相手の好きな色やモチーフを選んで、紙のしおりをつくろう。',2,1,'相手のことを考えて何を選んだ？'],
 ['街の看板を比べる','読みやすい看板を二つ見つけて、色や文字の違いを観察しよう。',0,2,'どんな工夫で読みやすくなっていた？'],
 ['初めての画材を試す','いつもと違う道具で、好きな果物を描いてみよう。',3,1,'いつもと違う描き心地はどうだった？'],
 ['お気に入りのデザインを紹介する','身近な人に、好きなパッケージの魅力を一つ伝えよう。',2,0,'何に注目して説明した？'],
 ['色紙でコラージュする','雑誌や色紙をちぎって、今日の気分を一枚の絵にしよう。',1,2,'どの色や形に気持ちを込めた？'],
 ['身近な道具の使い方を観察する','よく使う文房具を一つ選び、使いやすさの理由を探そう。',0,3,'どんな形や素材が役立っていた？'],
 ['違う構図に挑戦する','同じ風景を、普段と違う高さや角度から撮ってみよう。',3,0,'視点を変えると何が見えた？'],
 ['絵だけで伝えてみる','文字を使わずに待ち合わせ場所を描き、誰かに見せてみよう。',2,3,'伝わったところと難しかったところは？']
]
function tasks(){return pool}
function gains(i){const t=pool[i];return '<div class="gains"><span>'+skills[t[2]]+' +2</span><span>'+skills[t[3]]+' +1</span></div>'}
function totals(){
 const total=[0,0,0,0]
 for(const l of s.log){const t=pool[l.task];if(l.designTask&&t){total[t[2]]+=2;total[t[3]]++}}
 return total
}
function growth(){
 const total=totals()
 return '<div class="growth"><b>mochiの成長</b><div>'+skills.map((x,i)=>'<span>'+x+'　'+total[i]+'</span>').join('')+'</div></div>'
}
function deal(){
 const buckets=names.map((_,k)=>pool.map((t,i)=>t[2]===k&&!s.seenArt.includes(i)?i:-1).filter(i=>i>=0))
 const draw=[]
 while(draw.length<3){
  const max=Math.max(...buckets.map(b=>b.length))
  if(!max)break
  const groups=buckets.filter(b=>b.length===max),b=groups[Math.floor(Math.random()*groups.length)]
  draw.push(b[Math.floor(Math.random()*b.length)]);b.length=0
 }
 s.draw=draw;s.seenArt.push(...draw);pick=0
}
function day(){
 if(!s.designDemo){
  s.beforeDesign={goal:s.goal,interest:s.interest,stars:s.stars,active:s.active,done:s.done,draw:s.draw,count:s.count,date:s.date,left:s.left,skySeen:s.skySeen}
  Object.assign(s,{designDemo:true,goal:demoGoal,interest:'美術',stars:null,skySeen:false,active:null,done:[],count:0,date:today()})
 }
 const fresh=s.date!==today()
 if(fresh||!s.seenArt){
  if(fresh){s.done=[];s.count=0;s.active=null}
  s.date=today();s.left=3;pick=0
  s.draw=s.active===1?[1,2,4]:[0,2,4]
  s.seenArt=[...s.draw];save()
 }
}
function refresh(){
 day()
 if(s.active!=null||s.left<=0)return
 deal();s.left--;save();render()
}
function go(i){if(i!==3&&location.hash==="#journal")history.replaceState(null,"",location.pathname+location.search);d.close();page=i;render();scrollTo(0,0)}
function render(){day();document.body.classList.toggle("atHome",page===0);$('header').innerHTML=btn('<i></i>mochimichi','go(0)','logo')+'<nav>'+[0,2,3,1].map(i=>btn('<span>'+icons[i]+'</span>'+labels[i],'go('+i+')',page===i?'on':'')).join('')+'</nav>'+btn(face()+'<span>'+esc(s.name||'ゲスト')+'</span>','go(1)','account');
m.innerHTML=[home,myPage,map,record][page]()}
function petIcon(i){
let paths=[
'M3 4H6V2H14V4H17V6H19V14H16V16H6V19H3V15H1V6H3ZM5 8V11H7V8ZM9 8V11H11V8ZM13 8V11H15V8Z',
'M9 1H11V5H13V7H18V10H16V12H14V17H11V15H9V15H8V17H5V12H3V10H1V7H7V5H9Z',
'M2 2H5V3H12V5H18V14H12V12H5V19H2Z',
'M2 4H4V2H13V4H16V6H18V17H16V19H6V17H2ZM5 5V15H13V5ZM7 8H11V12H7Z',
'M3 5H7V3H13V5H17V8H19V16H15V14H5V16H1V8H3ZM5 8V10H3V12H5V14H7V12H9V10H7V8ZM13 10V12H15V10ZM15 7V9H17V7Z',
'M1 3H8V4H12V3H19V17H12V19H8V17H1ZM9 6V16H11V6Z'
]
return '<svg viewBox="0 0 20 20" aria-hidden="true" shape-rendering="crispEdges"><path fill-rule="evenodd" d="'+paths[i]+'"/></svg>'
}
function pantry(){
 if(s.cheeseCount==null){
  s.cheeseCount=s.wins.includes(0)?1:0
  s.meals=0
  save()
 }
 return s.cheeseCount
}
function maxHP(){return 30+2*(s.meals||0)}
function snackButton(){
 return '<button class="snack" aria-label="チーズをあげる" onclick="feedPanel()"><img src="cheezun.svg" alt="">× '+pantry()+'</button>'
}
function feedPanel(ate=false){
 const count=pantry(),hp=maxHP()
 modal('mochiのおやつ','<div class="treat'+(ate?' ate':'')+'"><div class="munch"><i></i><img alt="" src="cheezun.svg"></div>'+
 '<strong>'+(ate?'最大HP '+(hp-2)+' → '+hp+'！':'最大HP '+hp)+'</strong>'+
 '<p>チーズ × '+count+'</p>'+
 (count?'<p>ひとつ食べると最大HPが2増えるよ。</p>'+btn('チーズをあげる','feedMochi()','primary'):
 '<p>草原でチーズンを倒すと、チーズがひとつ手に入るよ。</p>'+btn('冒険マップへ','go(2)','light'))+'</div>')
}
function feedMochi(){
 if(!pantry())return
 s.cheeseCount--
 s.meals++
 save()
 const chip=$('.snack')
 if(chip)chip.outerHTML=snackButton()
 feedPanel(true)
}
function returnToFeed(){go(0);feedPanel()}
function mochiMenu(open){
 const pet=$('.lake .ham'),menu=$('#mochi-actions')
 if(!pet||!menu)return
 open=open??menu.hidden
 pet.setAttribute('aria-expanded',String(open))
 menu.hidden=!open
 pet.parentElement.classList.toggle('fan-open',open)
}
document.addEventListener('click',e=>{
 if(!$('.fan-open')||e.target.closest('.lake .ham'))return
 mochiMenu(false)
},true)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.fan-open')){
  mochiMenu(false)
  $('.lake .ham').focus({preventScroll:true})
 }
})
function home(){
let actions=['talk()','explore()','edit()','deck()','go(2)','go(3)']
let keys=['おはなし','星空の旅','目標','カード','冒険','記録'].map((v,i)=>btn('<i>'+petIcon(i)+'</i><span>'+v+'</span>',actions[i],'key')).join('')
return '<section class="garden"><div class=left><div class=consolebox><div class=lake>'+snackButton()+'<span class=heart aria-hidden=true></span><button class=ham onclick="mochiMenu()" aria-label="mochiのメニュー" aria-expanded="false" aria-controls="mochi-actions"></button><div id="mochi-actions" class="keys" role="group" aria-label="メニュー" hidden>'+keys+'</div></div>'+btn('<strong>mochi</strong><span>'+(s.active!=null?'挑戦中のクエスト、どうだった？':'今日は何をしてみる？')+'</span><b>▶</b>','talk()','chatline')+'</div>'+goal()+'</div>'+quests()+'</section>'
}
function goal(){return btn(row('⚑　現在の目標','<small>星空の旅</small>')+'<b>'+esc(s.goal)+'</b>'+bar(Math.min(100,s.done.length*100/3||0))+'<small>今日の体験　'+s.done.length+' 件（目安 3 件）</small>','edit()','panel')}
function quests(){
 const i=s.active??s.draw[pick],t=tasks()[i],locked=s.active!=null,done=s.done.includes(i)
 const cards=s.draw.map((v,k)=>{
  const label=names[pool[v][2]]
  return '<button class="card '+(v===i?'sel':'')+'" aria-pressed="'+(v===i)+'" '+(locked&&v!==i?'disabled':'onclick="pick='+k+';render()"')+'><img src="card'+pool[v][2]+'.png" width="368" height="600" alt=""><span>'+(s.done.includes(v)?'✓ ':'')+label+'</span></button>'
 }).join('')
 const action=done?(s.draw.every(id=>s.done.includes(id))?btn('体験を振り返る','go(3)','primary'):btn('次の体験を選ぶ','pick=s.draw.findIndex(v=>!s.done.includes(v));render()','light')):locked?btn('できた！','finish('+i+')','primary')+btn('選び直す','accept(null)','link'):btn('この体験を選ぶ','accept('+i+')','primary')
 return '<article>'+row('<h2>今日のクエスト</h2>','<button class="light" onclick="refresh()" '+(locked||!s.left?'disabled':'')+'>↻ 更新 '+s.left+'/3</button>')+'<div class="cards art-cards">'+cards+'</div><div class=choice><small>'+names[t[2]]+'　'+(done?'達成済み':locked?'挑戦中':'')+'</small><h3>'+t[0]+'</h3><p>'+t[1]+'</p>'+gains(i)+action+'</div>'+btn(s.extra?'✦ 秘密のステージへ':'✦ 追加チャレンジを見る',s.extra?'go(2)':'extra()','extra')+'</article>'
}

function accept(i){s.active=i;save();render()}
const impressions=['楽しかった','思ったより難しかった','もっと挑戦したい','自分には合わないかも']
const intentions=['続けたい','もう少し試したい','別のことを試したい']
const prompts=['どの作品の、どんなところに惹かれた？','どんな絵を描いた？','どの仕事の、どんな作業が気になった？','誰に何を紹介した？','プロの一日で印象に残ったことは？','何をつくった？','どんな組み合わせを考えた？','どんな質問を考えた？','昨日、何に時間を使った？','どんなコツを説明した？','どんな場所を見つけた？','いつもと何を変えてみた？']
function finish(i){
 if(s.active!==i||s.done.includes(i))return
 checkIn(i)
}
function choices(key,question,list,value){
 return '<fieldset><legend>'+question+'</legend>'+list.map(x=>'<label><input type="radio" required name="'+key+'" value="'+x+'" '+(x===value?'checked':'')+'><span>'+x+'</span></label>').join('')+'</fieldset>'
}
function checkIn(i,index=-1){
 const old=s.log[index],item=old||{title:tasks()[i][0],goal:esc(s.goal),date:today(),task:i}
 let photo=old?.photo||'',pending=false
 modal('mochiと振り返り','<form class="checkin"><p>'+item.title+'</p><div class="step1"><small>1 / 2　体験の記録</small><label for="did">'+((!old||old.designTask)?pool[i][4]:prompts[i])+'</label>'+field('did','やってみたことをひとこと')+
 '<details '+(photo?'open':'')+'><summary>写真を添える（任意）</summary><small>縮小してこのブラウザにだけ保存します。</small><input type="file" accept="image/*" aria-label="写真を選ぶ"><div class="preview"><img alt="体験の写真"><button type="button">写真を外す</button></div></details><p role="alert"></p><button type="button" class="primary next">次へ</button></div>'+
 '<div class="step2" hidden><small>2 / 2　気持ちと次の一歩</small>'+choices('feel','やってみて、どうだった？',impressions,old?.feel)+choices('plan','これからどうしたい？',intentions,old?.plan)+
 '<small>どの答えを選んでも大丈夫だよ。</small><p role="alert"></p><button class="primary">'+(old?'変更を保存':'記録してカードを受け取る')+'</button><button type="button" class="back">戻る</button></div></form>')
 const form=d.querySelector('form'),q=x=>form.querySelector(x),did=q('#did'),file=q('[type=file]'),next=q('.next')
 did.value=old?.note||''
 function preview(){
  q('.preview').hidden=!photo
  if(photo)q('.preview img').src=photo
  else q('.preview img').removeAttribute('src')
 }
 preview()
 q('.preview button').onclick=()=>{file.value='';photo='';preview()}
 file.onchange=async()=>{
  const chosen=file.files[0]
  if(!chosen)return
  const url=URL.createObjectURL(chosen)
  next.disabled=pending=true
  q('.preview').hidden=true
  q('[role=alert]').textContent='写真を準備中…'
  try{
   const img=new Image();img.src=url;await img.decode()
   const c=document.createElement('canvas'),ratio=Math.min(1,480/Math.max(img.naturalWidth,img.naturalHeight))
   c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio))
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height)
   photo=c.toDataURL('image/jpeg',.72)
   q('[role=alert]').textContent=''
  }catch{file.value='';q('[role=alert]').textContent='写真を読み込めませんでした。別の写真を選ぶか、そのまま次へ進めます。'}
  finally{URL.revokeObjectURL(url);next.disabled=pending=false;preview()}
 }
 function step(second){
  q('.step1').hidden=second;q('.step2').hidden=!second
  q('.step2').querySelectorAll('input').forEach(el=>el.disabled=!second)
  d.scrollTop=0
 }
 step(false)
 next.onclick=()=>{
  if(pending)return
  if(!did.value.trim()){q('[role=alert]').textContent='実際にやったことを一つ書いてね。';did.focus();return}
  q('[role=alert]').textContent='';step(true)
 }
 q('.back').onclick=()=>step(false)
 form.onsubmit=e=>{
  e.preventDefault()
  if(q('.step2').hidden){next.click();return}
  if(!d.open||pending||(!old&&(s.active!==i||s.done.includes(i))))return
  const feel=form.elements.feel.value,plan=form.elements.plan.value
  if(!feel||!plan||!did.value.trim())return
  const entry={...item,designTask:old?old.designTask:true,note:did.value.trim(),feel,plan,photo}
  const updated={...s,log:s.log.slice()}
  if(old)updated.log[index]=entry
  else{
   updated.done=[...s.done,i];updated.active=null;updated.count=(s.count||0)+1
   updated.deck=[...s.deck,pool[i][2]];updated.log.unshift(entry)
  }
  try{
   const data=JSON.stringify(updated)
   if(data.length>2000000&&photo&&photo!==old?.photo)throw Error()
   localStorage.setItem('hoshi1',data)
  }catch{q('.step2 [role=alert]').textContent='保存できませんでした。戻って写真を外すか、ブラウザの保存容量を確認してね。';return}
  Object.assign(s,updated)
  if(old){go(3);return}
  render()
  const message=plan===intentions[2]?'違う道を試したいと気づけたね。次は何を試そう？':plan===intentions[1]?'次はやり方を少し変えて、気持ちを比べてみよう。':'次も続けたいと思った理由を覚えておこう。'
  modal('「'+names[pool[i][2]]+'」カードを獲得！',gains(i)+'<p>'+message+'</p>'+btn('旅の記録を見る','go(3)','primary')+(plan===intentions[2]?btn('目標を見直す','edit()','link'):''))
 }
}
function journalText(l){
 return (l.sketch&&l.photo===sketchPhoto?'<button class="artPhoto" onclick="openSketch()" aria-label="デッサンを拡大する"><img src="'+sketchPhoto+'" width="2048" height="1453" alt="黒いリボンをつけたぬいぐるみの鉛筆デッサン"><span aria-hidden="true">⤢</span></button>':l.photo&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(l.photo)?'<img class="memoryPic" loading="lazy" src="'+l.photo+'" alt="体験の写真">':'')+'<p>'+esc(l.note)+'</p>'+(l.feel?'<div class="feelings"><span>'+esc(l.feel)+'</span> → <span>'+esc(l.plan)+'</span></div>':'')
}
function reflect(i,title='振り返り'){if(s.log[i].task!=null)return checkIn(s.log[i].task,i);modal(title,'<p>'+s.log[i].title+'</p>どの瞬間が楽しかった？<div class=tabs>'+['続けたい','少し迷う','別の道を試す'].map(x=>btn(x,"this.parentNode.querySelectorAll('button').forEach(b=>b.className='');this.className='light'")).join('')+'</div>'+field('memo','気づいたことをひとこと')+btn('記録する','note('+i+')','primary'));$('#memo').value=s.log[i].note}
function note(i){let mood=d.querySelector('.tabs .light')?.innerText||'';s.log[i].note=[mood,$('#memo').value].filter(Boolean).join('　');save();go(3);if(mood==='別の道を試す')edit()}
function edit(){explore()}
function toQuest(){go(0);m.querySelector('article').scrollIntoView({block:'start'})}
const faces=['ベージュ','チーズン','グレー']
function face(k=s.avatar||0){return '<img class="portrait" src="avatar'+k+'.webp" alt="'+faces[k]+'">'}
function profile(){
 modal('プロフィール設定','<div class="portraits">'+faces.map((name,i)=>'<button aria-pressed="'+((s.avatar||0)===i)+'" onclick="selectFace('+i+')">'+face(i)+name+'</button>').join('')+'</div><label for="n">ニックネーム</label><input id="n" maxlength="8" placeholder="ゲスト">'+btn('保存','saveProfile()','primary')+'<p class=sub>名前と記録はこのブラウザに保存されます。</p>'+coats().replace('毛色を選ぶ','mochiの毛色（すぐに反映）'))
 $('#n').value=s.name
}
function selectFace(k){d.querySelectorAll('.portraits button').forEach((b,i)=>b.setAttribute('aria-pressed',String(k===i)))}
function saveProfile(){
 const avatar=[...d.querySelectorAll('.portraits button')].findIndex(b=>b.getAttribute('aria-pressed')==='true')
 const next={...s,avatar,name:$('#n').value.trim()}
 try{localStorage.setItem('hoshi1',JSON.stringify(next))}catch{d.querySelector('.sub').textContent='保存できませんでした。ブラウザの空き容量を確認してね。';return}
 s=next;go(page)
}
function cheeseWins(){return s.cheeseWins??(s.wins.includes(0)?1:0)}
function specimen(n){
 const paths=[
 'M20 4H28V9H30V12H31V22H30V26H29V29H24V31H21V28H15V27H12V30H9V26H4V24H2V21H1V10H4V8H8V9H11V7H15V6H20Z',
 'M12 0H18V1H20V2H24V5H25V7H26V8H27V16H26V21H27V27H26V28H25V29H23V30H21V31H20V32H15V31H14V29H10V28H8V27H6V26H5V25H4V22H5V20H6V15H7V8H8V6H9V5H11V4H12Z',
 'M2 16H4V13H8V9H11V6H20V8H23V12H27V15H30V23H27V25H22V28H18V25H12V28H8V25H4V23H2Z',
 'M4 9H7V5H9V9H13V12H20V9H24V5H26V9H29V24H26V27H20V25H13V27H7V24H4Z',
 'M8 4H13V7H15V13H18V6H21V3H25V12H23V15H27V25H24V28H9V26H5V18H8V15H10V11H8Z',
 'M14 5H21V8H19V11H23V14H27V20H30V25H25V28H7V25H2V20H6V14H10V11H14Z',
 'M13 4H19V9H22V12H30V16H27V19H24V28H20V26H17V24H15V26H12V28H8V19H5V16H2V12H10V9H13Z',
 'M5 8H10V10H14V14H18V10H22V8H27V12H30V18H27V21H24V24H20V27H12V24H8V21H5V18H2V12H5Z',
 'M3 6H6V9H10V12H13V7H15V4H18V7H20V12H23V9H27V6H30V17H27V25H23V28H19V26H13V28H9V25H6V17H3Z']
 return '<svg viewBox="0 0 32 32" aria-hidden="true" shape-rendering="crispEdges"><path fill="#98adc3" d="'+paths[n]+'"/></svg>'
}
const milkSprite=`<span class="milk" role="img" aria-label="ミルクくん"><svg viewBox="0 0 64 64" shape-rendering="crispEdges" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
<path fill="#507985" d="M24 0H28V2H36V4H44V6H48V14H50V16H54V54H50V56H48V58H44V60H42V62H38V63H34V62H30V60H26V58H22V56H18V54H14V52H12V42H14V16H16V12H18V10H22V8H24Z"/>
<path fill="#d6eff1" d="M16 18H22V14H38V60H34V60H30V58H26V56H22V54H18V52H16Z"/>
<path fill="#c4e6ec" d="M16 18H24V20H32V22H38V26H32V24H24V22H16Z"/>
<path fill="#e1f0ef" d="M16 22H24V24H32V26H36V36H30V38H20V40H16Z"/>
<path fill="#bcd1d5" d="M36 24H44V20H52V52H48V54H46V56H42V58H40V60H36Z"/>
<path fill="#a8cfdc" d="M48 22H52V52H48V54H46V56H42V58H40V60H36V56H42V54H44V52H48Z"/>
<path fill="#e0f6f9" d="M26 3H28V4H36V6H44V8H46V13H42V11H36V9H32V8H26Z"/>
<path fill="#b7deea" d="M26 6H32V8H40V10H44V12H46V15H42V13H38V11H32V10H26Z"/>
<path fill="#e6f3f4" d="M16 18H18V14H20V12H24V10H26V8H32V10H38V12H42V14H44V16H42V18H40V20H38V22H32V20H24V18Z"/>
<path fill="#b7deea" d="M36 24V22H38V20H40V18H42V16H44V14H46V16H48V18H52V20H48V22H44V24H40V26H36Z"/>
<path fill="#c2e7eb" d="M16 48H20V52H24V54H30V56H34V58H36V60H34V60H30V58H26V56H22V54H18V52H16Z"/>
<g class="milkEyes" fill="#6796ad"><path d="M22 28h2v8h-2Z M26 29h2v8h-2Z"/></g>
<g class="milkPaw far"><path fill="#477b97" d="M12 40H16V42H19V44H21V46H22V50H19V52H14V50H12V49H10V42H12Z"/><path fill="#569fbd" d="M12 42H16V43H18V45H20V49H18V50H14V48H12Z"/><path fill="#5094b9" d="M12 46H16V48H20V50H14V49H12Z"/></g>
<g class="milkPaw near"><path fill="#6499b2" d="M28 44H34V46H36V52H34V54H26V52H24V48H26V46H28Z"/><path fill="#62a5bd" d="M28 46H34V50H32V52H26V48H28Z"/><path fill="#569ab7" d="M26 50H32V48H34V52H26Z"/></g>
</svg></span>`
function milkInfo(){
 const wins=s.milkWins||0
 modal(s.metMilk?'No.002　ミルクくん':'No.002　？？？','<div class="entryArt '+(wins>=3?'rare':'')+'">'+(s.metMilk?milkSprite:specimen(1))+'</div>'+
 row('出会える場所','ミルクの丘')+(wins?row('属性','眠気')+row('初回報酬','創造カード')+row('倒した回数',wins+' 回')+'<p>'+(wins>=3?'照れ顔を解放したよ！':'あと '+(3-wins)+' 回倒すと、特別な表情が見られるよ。')+'</p>':'<p>草原をクリアして、丘の小ボスを倒そう。</p>')+btn('冒険マップへ','go(2)','primary'))
}
function bestiary(){
 const wins=cheeseWins(),met=wins>0||s.metCheese
 const cells=Array.from({length:9},(_,i)=>{
  const known=i===0?met:i===1&&s.metMilk
  return '<button '+(i>1?'disabled':i===1?'onclick="milkInfo()"':'onclick="cheeseInfo()"')+'><small>No.00'+(i+1)+'</small>'+(known?(i?milkSprite:cheeseSprite):specimen(i))+'<span>'+(known?(i?'ミルクくん':'チーズン'):'？？？')+'</span></button>'
 }).join('')
 return '<section class="bestiary">'+row('<h2>モンスター図鑑</h2>','<b>収集数　'+(Number(!!wins)+Number(!!s.milkWins))+'/9</b>')+'<div class="specimens">'+cells+'</div><small>'+(s.milkWins?'登録したモンスターをタップして詳細を見る':wins?'ミルクの丘で次の一匹に挑戦しよう。':met?'チーズンを倒すと詳しい情報が開くよ。':'はじまりの草原で最初の一匹に出会おう。')+'</small></section>'
}
function cheeseInfo(){
 const wins=cheeseWins()
 modal(wins||s.metCheese?'No.001　チーズン':'No.001　？？？','<div class="entryArt '+(wins>=3?'rare':'')+'">'+(wins||s.metCheese?cheeseSprite:specimen(0))+'</div>'+
 row('出会える場所','はじまりの草原')+(wins?row('属性','先延ばし・誘惑')+row('ドロップ','チーズ × 1')+row('倒した回数',wins+' 回')+'<p>'+(wins>=3?'にっこり顔を解放したよ！':'あと '+(3-wins)+' 回倒すと、特別な表情が見られるよ。')+'</p>':'<p>倒すと図鑑に登録されるよ。</p>')+btn('草原へ行く','go(2);start(0)','primary'))
}
function myPage(){
 const scores=totals(),max=Math.max(10,Math.ceil(Math.max(...scores)/10)*10)
 const points=v=>[[60,60-v[0]],[60+v[1],60],[60,60+v[2]],[60-v[3],60]].join(' ')
 const radar='<svg viewBox="0 0 120 120" aria-hidden="true">'+[12,24,36,48,60].map(n=>'<polygon points="'+points([n,n,n,n])+'" fill="none" stroke="#bfdff2"/>').join('')+'<path d="M60 0V120M0 60H120" stroke="#bfdff2"/><polygon points="'+points(scores.map(x=>60*x/max))+'" fill="#ffb4cd99" stroke="#ef83aa" stroke-width="3"/><circle cx="60" cy="60" r="3" fill="#ef83aa"/></svg>'
 return '<section class="single mine">'+row('<h1>マイページ</h1>',btn('設定','profile()','light'))+
 '<div class="identity">'+btn(face()+'変更','profile()','photo')+'<div><h2>'+esc(s.name||'ゲスト')+'</h2><b>Lv. '+(1+Math.floor(s.log.length/3))+'　デザイナーの卵</b><br><small>次のレベルまであと '+(3-s.log.length%3)+' 件</small></div></div>'+
 btn('<small>今の夢</small><strong>デザイナー</strong><span>星空の旅をやり直す　›</span>','explore()','dream')+
 '<h2>成長の記録</h2><div class="ability">'+radar+'<div>'+scores.map((v,i)=>'<div>'+row(skills[i],v)+'<div class="meter"><i style="width:'+v*100/max+'%;background:'+['#76bdf4','#ffc866','#b49ce8','#fc97bb'][i]+'"></i></div></div>').join('')+'</div></div>'+
 btn(row('<h2>スキルカード</h2>',s.deck.length+' 枚　›')+'<div class="album">'+names.map((n,i)=>'<div><img src="card'+i+'.png" alt="">'+n+'<br>× '+s.deck.filter(x=>x===i).length+'</div>').join('')+'</div>','deck()','collection')+bestiary()+
 coats().replace('毛色を選ぶ','mochiの毛色')+'</section>'
}
function talk(){modal('mochiと話す','<p>「'+esc(s.goal)+'」に向けて、今はどんな気分？</p><div class=tabs>'+btn('方向を探したい','explore()')+btn('やってみたい','toQuest()')+btn('少し疲れた',"modal('ひと休みしよう','<p>今日できたことを一つ思い出してみよう。続きは明日でも大丈夫だよ。</p>')")+'</div>'+coats())}
const qs=[
 ['どんなことが好き？','美術','音楽','生き物','ゲーム','スポーツ','まだ探し中'],
 ['美術の中で気になるのは？','デザイン','絵画','彫刻','写真'],
 ['今、何をしている？','絵を描く','写真を撮る','作品を集める','これから'],
 ['どうして続けているの？','表現したい','進学のため','楽しい','わからない'],
 ['どう活かしたい？','仕事にする','趣味で続ける','誰かのため','まだ未定'],
 ['どんな未来を試したい？','デザイナー','画家','美術の先生','もっと探す']
];
function record(){return '<div class=single>'+row('<h1>旅の記録</h1>',btn('目標を見直す','edit()','light'))+(s.log.length?s.log.map((l,i)=>'<div class="entry'+(l.sketch?' sketchEntry':'')+'">'+(l.sketch?'<b class="finishedSketch">✓ 達成</b>':'')+'<small>'+l.date+' · '+l.goal+'</small><h3>'+l.title+'</h3>'+(l.designTask?gains(l.task):'')+journalText(l)+btn('振り返る','reflect('+i+')','light')+'</div>').join(''):'<p>最初のクエストを終えると、ここに記録が残るよ。</p>'+btn('クエストを選ぶ','toQuest()','primary'))+'</div>'}
function extra(){modal('追加チャレンジ','<p>デザイナーのインタビューを一つ読んでみよう。</p><p>想像と違ったことは？</p>'+field('extra','一つ書くと秘密の道が開くよ')+btn('道を開く','unlock()','primary'))}
function unlock(){let t=$('#extra').value.trim();if(!t){$('#extra').placeholder='気づいたことを記入してね';return}s.extra=true;s.log.unshift({title:'追加チャレンジ',goal:esc(s.goal),date:today(),note:t});save();go(2)}
const cheeseSprite='<div class="cheese" role="img" aria-label="チーズン"><b></b><i></i><span></span></div>'
let stages=['草原','ミルクの丘','城のボス','秘密の森'],effects=['次の攻撃に +8','10 ダメージ','5 ダメージ ＋ 4 回復','14 ダメージ ＋ 4 回復'];
function map(){return '<div class=single>'+row('<h1>冒険</h1>',btn('カード '+s.deck.length+' 枚','deck()','light'))+'<div class=map><i class=traveler></i>'+cheeseSprite+(s.wins.includes(0)?milkSprite:'')+[[41,57],[61,33],[66,13],[85,48]].map(([x,y],i)=>'<button class="'+(s.wins.includes(i)?'win':'')+'" style="left:'+x+'%;top:'+y+'%" onclick="start('+i+')">'+(s.wins.includes(i)?'✓ ':'')+stages[i]+'</button>').join('')+'</div>'+btn(s.extra?'秘密の森に挑戦':'追加チャレンジで秘密の道を開く',s.extra?'start(3)':'extra()','link')+'</div>'}
function deck(){modal('スキルカード',growth()+names.map((v,i)=>'<div class=entry>'+row('<b>'+v+' × '+s.deck.filter(k=>k===i).length+'</b>',effects[i])+(s.deck.includes(i)&&i!==2?btn((s.off||[]).includes(i)?"デッキに入れる":"外す","toggle("+i+")","link"):"")+'</div>').join('')+'<p class=sub>同じカードを集めると効果が強くなります（最大 +3）。</p>')}
function start(i){if(i===3&&!s.extra)return extra();if(i>0&&i<3&&!s.wins.includes(i-1))return modal('まだ進めないよ','<p>まずは「'+stages[i-1]+'」に挑戦しよう。</p>'+btn('挑戦する','start('+(i-1)+')','primary'));d.close();if(i===0&&!s.metCheese){s.metCheese=true;save()}if(i===1&&!s.metMilk){s.metMilk=true;save()}f={i,entering:true,hp:maxHP(),mob:[20,32,52,26][i],bonus:0,msg:i===0?'チーズンの属性：先延ばし・誘惑':i===1?'小ボス　ミルクくんの属性：眠気':'カードを選んでね',sel:(s.off||[]).includes(1)?2:1};battle();scrollTo(0,0)}
function battle(){m.innerHTML='<div class=single>'+row('<h2>'+(f.i===0?'はじまりの草原':stages[f.i])+'</h2>',btn('マップに戻る','go(2)','link'))+'<div class=arena><div class=ham></div>'+(f.i===0?cheeseSprite:f.i===1?(f.entering?milkSprite.replace('class="milk"','class="milk enter"'):milkSprite):'<div class=foe>モヤ</div>')+'</div>'+row('mochi HP '+f.hp+'/'+maxHP(),(f.i===0?'チーズン HP ':f.i===1?'ミルクくん HP ':'モヤモヤ HP ')+f.mob)+'<p>'+f.msg+'</p><div class=cards>'+[...new Set(s.deck)].filter(k=>!(s.off||[]).includes(k)).map(i=>card(i,'f.sel='+i+';battle()',f.sel===i)).join('')+'</div><div class=choice>'+names[f.sel]+'　'+effects[f.sel]+'<p>強化 +'+buff(f.sel)+'　次の攻撃 +'+f.bonus+'</p>'+btn('このカードを使う','play()','primary')+'</div></div>';f.entering=false}
function buff(i){return Math.min(3,s.deck.filter(v=>v===i).length-1)}
const spellColors=['#65b5ff','#ffc036','#a687ec','#ff85b1']
const spellArt=[
 '<path fill="white" d="M0 8L8 2H12L20 8L12 14H8Z"/><circle cx="10" cy="8" r="5" fill="#ab91ed"/><circle cx="10" cy="8" r="3" fill="#ffe276"/><path fill="white" d="M11 6h2v2h-2z"/>',
 '<path fill="#ad91ed" d="M3 3H13V13H3Z"/><path fill="#fff6b1" d="M0 13L19 0L13 13Z"/><path fill="#ff99ce" d="M6 11H18L16 15H8Z"/>',
 '<path stroke="white" fill="none" d="M3 4L10 8L16 2M10 8L4 14M10 8L17 13"/><circle fill="#fff8cc" cx="10" cy="8" r="4"/><circle fill="#81d8ff" cx="3" cy="4" r="2"/><circle fill="#ff9bcb" cx="16" cy="2" r="2"/><path fill="#ffe16d" d="M2 12h4v4H2zM15 11h4v4h-4z"/>',
 '<path fill="#ff84b3" d="M0 7H5V4H9V1H17V4H20V12H17V15H9V12H5V9H0Z"/><path fill="#fff5a9" d="M8 8H10V6H13V3H15V6H18V10H15V13H13V10H10V9H8Z"/>'
]
function castFX(arena,k){
 const fx=document.createElement('div')
 fx.className='spell kind'+k
 fx.style.setProperty('--glow',spellColors[k])
 fx.innerHTML='<svg viewBox="0 0 20 16" shape-rendering="crispEdges">'+spellArt[k]+'</svg>'
 for(let j=0;j<8;j++){
  const p=document.createElement('i')
  const angle=j*Math.PI/4,r=j%2?490:680
  p.style.setProperty('--dx',Math.round(Math.cos(angle)*r)+'%')
  p.style.setProperty('--dy',Math.round(Math.sin(angle)*r)+'%')
  fx.append(p)
 }
 if(k>1&&f.hp<maxHP())fx.insertAdjacentHTML('beforeend','<b>+'+Math.min(4,maxHP()-f.hp)+'</b>')
 arena.append(fx)
 arena.querySelector('.ham').classList.add(k?'cast':'scan')
}
async function play(){
 if(f.busy)return
 const {i,sel:k}=f,round=f,arena=$('.arena')
 const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
 const active=()=>arena.isConnected&&round===f
 const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches
 if(k===0&&f.bonus){f.msg='次は攻撃カードを使おう';battle();return}
 if(motion){
  round.busy=true
  arena.parentElement.querySelectorAll('.cards button,.choice button').forEach(b=>b.disabled=true)
  arena.nextElementSibling.nextElementSibling.textContent=names[k]+'のカード！'
  castFX(arena,k)
  await wait(k?560:950)
  if(!active())return
 }
 if(k===0){f.busy=false;f.bonus=8+buff(k);f.msg='弱点を発見！ もう一度行動できます。';battle();return}
 const hit=[0,10,5,14][k]+buff(k)+f.bonus
 f.bonus=0;f.mob=Math.max(0,f.mob-hit)
 const harm=f.mob?[4,6,7,5][i]:0
 f.hp=Math.max(0,Math.min(maxHP(),f.hp+(k>=2?4:0))-harm)
 f.msg=hit+' ダメージ！　反撃 −'+harm
 if(motion){
  const enemy=arena.querySelector(i===0?'.cheese':i===1?'.milk':'.foe')
  arena.nextElementSibling.nextElementSibling.textContent=hit+' ダメージ！'
  enemy.classList.add('hurt')
  await wait(420)
  if(!active())return
  if(i<2&&!f.mob){enemy.classList.add('melt');await wait(790)}
  else if(f.mob){
   if(i<2){enemy.className=i===1?'milk charge':'cheese charge';await wait(390)}
   if(!active())return
   arena.querySelector('.ham').className='ham bump'
   arena.nextElementSibling.nextElementSibling.textContent=f.msg
   await wait(380)
  }
  if(!active())return
  f.busy=false
 }
battle();if(!f.hp||!f.mob){const drop=i===0&&f.hp>0;if(drop){s.cheeseWins=cheeseWins()+1;s.cheeseCount=pantry()+1;save()}if(i===1&&f.hp){s.milkWins=(s.milkWins||0)+1;save()}let first=!s.wins.includes(i),reward=[0,1,2,3][i];if(first&&f.hp){s.wins.push(i);s.deck.push(reward);save()}let won=f.hp;go(2);modal(won?'クリア！':'もう一度挑戦できるよ','<p>'+(won?(first?'「'+names[reward]+'」カードを獲得！':'クリア済みのステージだよ。'):'探索カードを使って次の攻撃を強くしよう。')+'</p>'+(i===1&&won?btn('図鑑を見る','go(1);milkInfo()','link'):'')+(drop?'<div class=loot><img alt="" src="cheezun.svg">チーズ × 1 を獲得！</div>'+btn('mochiにあげる','returnToFeed()','primary')+btn('図鑑を見る','go(1);cheeseInfo()','link'):'')+btn(won?'マップへ':'再挑戦',won?'d.close()':'start('+i+')',drop?'link':'primary'))}}
const sketchPhoto='plush-sketch.webp'
const sketchReflection='ぬいぐるみのふわふわした毛を描くのが思った以上に難しくて、何度も描き直した。最初は毛を一本ずつ描こうとしてたけど、先に全体の明暗をざっくり分けると、ぐっと描きやすくなった。全部で6時間くらいかかった分、描き終わったときの達成感がすごかった！'
if(!s.sketchJournal){
 // Keep existing browser records out of the presentation without destroying them.
 s.preSketchLog=s.log
 s.log=[{title:'お気に入りのぬいぐるみをデッサン',goal:demoGoal,date:'2026/12/22',task:0,designTask:true,sketch:true,photo:sketchPhoto,
 note:sketchReflection,feel:impressions[0],plan:intentions[0]}]
 s.sketchJournal=true
 save()
} else {
 const sample=s.log.find(l=>l.sketch&&l.note==='黒いリボンは、光が当たるところだけ鉛筆の線を薄くした。毛並みに沿って短い線を重ねたら、ぬいぐるみのふわふわした感じが出てきてうれしかった。')
 if(sample){sample.note=sketchReflection;save()}
}
function openSketch(){
 modal('ぬいぐるみのデッサン','<img class="artFull" src="'+sketchPhoto+'" alt="黒いリボンをつけたぬいぐるみの鉛筆デッサン">')
}
if(location.hash==='#journal')page=3
render()
function toggle(i){s.off=s.off||[];s.off=s.off.includes(i)?s.off.filter(k=>k!==i):s.off.concat(i);save();deck()}

const firstVisit=!s.skySeen && !s.stars
function explore(){if($("#sky"))return;d.close();answers=[];document.body.insertAdjacentHTML('beforeend','<div id="sky" role="dialog" aria-modal="true" aria-label="星空の旅"></div>');$('main').inert=$('header').inert=true;night();star()}
function leave(){ if(location.hash==='#sky')history.replaceState(null,'',location.pathname+location.search);$('#sky').remove();$('main').inert=$('header').inert=false;go(page)}
function backStar(){answers.pop();star()}
function chooseStar(i){if(i!==1||answers.length>=qs.length)return;answers.push(qs[answers.length][1]);star()}
function keepStar(){
 if(answers.length!==qs.length)return
 s.goal=demoGoal;s.interest='美術';s.stars=answers.slice();save();page=0;leave()
}
function star(){
let n=answers.length,q=qs[n],box=$("#sky .journey")
let trail=qs.map((_,k)=>(k?'<b></b>':'')+'<i class="'+(k<n?'lit':k===n?'now':'')+'"></i>').join('')
let icon='<svg aria-hidden="true" viewBox="0 0 12 11" shape-rendering="crispEdges"><path fill="#df86ed" d="M5 0h2v1H5zM4 1h1v1H4zM7 1h1v1H7zM4 2h1v1H4zM7 2h1v1H7zM1 3h3v1H1zM8 3h3v1H8zM0 4h1v1H0zM11 4h1v1H11zM0 5h1v1H0zM11 5h1v1H11zM1 6h1v1H1zM10 6h1v1H10zM2 7h1v1H2zM9 7h1v1H9zM2 8h1v1H2zM9 8h1v1H9zM2 9h1v1H2zM5 9h2v1H5zM9 9h1v1H9zM3 10h2v1H3zM7 10h2v1H7z"/><path fill="#fffdb9" d="M5 1h2v1H5zM5 2h2v1H5zM4 3h4v1H4zM1 4h10v1H1zM1 5h10v1H1zM2 6h8v1H2zM3 7h6v1H3zM3 8h6v1H3zM3 9h2v1H3zM7 9h2v1H7z"/></svg>'
let content
if(q) content='<h2>'+q[0]+'</h2><div class="points stars'+q.slice(1).length+'">'+q.slice(1).map((v,k)=>k?'<button class="orb" disabled>'+icon+v+'</button>':btn(icon+v,'chooseStar(1)','orb')).join('')+'</div>'
else content='<h2>デザイナーを体験しよう</h2><div class="paper"><strong>美術　→　デザイン　→　デザイナー</strong><p>絵を描くのが好き。自分の考えを形にすることを、仕事にしたらどうだろう？</p><p>デッサンや展覧会、工作など、気になる体験を選ぼう。カードの課題は１日３回まで更新できるよ。</p></div>'+btn('今日のクエストへ','keepStar()','start')
box.innerHTML='<div class="topline"><span>星空の旅　'+Math.min(6,n+1)+' / 6</span>'+btn(n===6?'保存せずに閉じる':'あとで','leave()')+'</div><div class="trail" aria-hidden="true">'+trail+'</div><div class="question">'+content+'</div>'+(n?btn('← ひとつ戻る','backStar()','previous'):'')
const field=box.querySelector('.points')
if(field){
 const nodes=[...field.children],pos=[0,3,1,2,0,3][n]
 if(pos)field.insertBefore(nodes[0],nodes[pos].nextSibling)
 // x, y and apparent size, in visual order
 const maps=[
  [[29,21,1],[75,15,.62],[55,43,.78],[15,60,.54],[82,69,1.07],[39,85,.71]],
  [[21,26,.65],[67,17,1.04],[39,72,.77],[80,57,.9]],
  [[34,16,.7],[74,39,.96],[18,58,1.07],[57,81,.59]],
  [[17,39,.75],[58,18,1.06],[42,76,.9],[82,60,.59]],
  [[29,29,.94],[79,18,.67],[63,66,1.08],[19,82,.56]],
  [[22,19,.65],[74,27,1.03],[19,68,.76],[60,79,.93]]
 ]
 Array.from(field.children).forEach((button,i)=>{
  const [x,y,size]=maps[n][i]
  button.style.cssText='--sx:'+x+'%;--sy:'+y+'%;--size:'+size+';--cycle:'+(4.1+Math.random()*3.6)+'s;--phase:-'+(Math.random()*7)+'s'
 })
}
box.querySelector('h2').tabIndex=-1
box.querySelector('h2').focus({preventScroll:true})
$('#sky').scrollTop=0
}
window.addEventListener('hashchange',()=>{if(location.hash==='#sky')explore();else if(location.hash==='#journal'){if($('#sky'))leave();go(3)}});
if((firstVisit&&location.hash!=='#journal')||location.hash==='#sky'){s.skySeen=true;save();explore()}
function night(){
 const sky=$('#sky'),rand=Math.random
 const dust=Array.from({length:Math.min(320,Math.round(innerWidth*innerHeight/2900))},(_,i)=>{
  const cross=i%9===0,size=cross?5+Math.round(rand()*5):1+Math.round(rand()*1.4)
  return '<i class="'+(cross?'spark':'')+'" style="left:'+rand()*100+'%;top:'+rand()*98+'%;width:'+size+'px;color:'+['#fff7ed','#c4e8ff','#ffdaa8','#efc5ff'][i%4]+';animation-duration:'+(3+rand()*7)+'s;animation-delay:-'+rand()*10+'s"></i>'
 }).join('')
 sky.innerHTML='<div class="cosmos" aria-hidden="true">'+dust+'<b class="meteor"></b><b class="meteor second"></b></div><div class="journey"></div><div class="horizon" aria-hidden="true"><div class="globe"><img src="planet.png?v=31" alt="" fetchpriority="high"><i class="resident"></i><i class="gleam spark"></i><i class="gleam spark"></i><i class="gleam spark"></i></div></div>'
 sky.onkeydown=e=>{if(e.key==='Escape')leave()}
}
