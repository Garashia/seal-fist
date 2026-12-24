import {City,STEP,stages} from './game.js?v=2'
import {createScene,preview} from './scene.js?v=2'
import {drawActor} from './actors.js?v=2'
import {drawRin} from './rin.js'
import {Sound} from './audio.js?v=2'

const $=id=>document.getElementById(id)
const app=$('cabinet'),draw=createScene($('board')),sound=new Sound()
function read(key){try{return localStorage.getItem('seal-fist-'+key)}catch{return null}}
function write(key,value){try{localStorage.setItem('seal-fist-'+key,value)}catch{}}
const fmt=n=>String(n).padStart(7,'0')
let best=Number(read('best'))||0
let firstStage=0,city,mode='title',prev,lag=0,end=-1,fromPause=false
const dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}
const movement={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'}
const attacks={KeyZ:'punch',KeyX:'kick',Space:'burst',KeyJ:'punch',KeyK:'kick',KeyL:'burst'}
const sticks=new Map(),buttons=new Map(),pad=$('pad')
let tap,act
const last=m=>Array.from(m.values()).at(-1)
const touch=()=>app.classList.add('touch')
if(navigator.maxTouchPoints||matchMedia('(pointer:coarse)').matches)touch()
for(let i=0;i<27;i++){
  const a=document.createElement('i')
  a.style.left=(i*37%99)+'%';a.style.animationDelay=-((i*1.32)%6)+'s'
  a.style.animationDuration=4+(i%7)*.61+'s'
  $('embers').appendChild(a)
}
for(let i=0;i<5;i++)$('hearts').appendChild(document.createElement('i'))
function put(id,s){
  const el=$(id)
  if(el.textContent!==String(s))el.textContent=s
}
function hud(){
  const g=city,n=g.trail.length,full=g.energy>=100
  for(const [i,heart] of [...$('hearts').children].entries())heart.classList.toggle('lost',i>=g.hp)
  put('score',fmt(g.score));put('percent',g.percent+'%')
  put('target',' / '+g.cfg.goal+'%');put('guards',g.guards);put('clock',Math.ceil(g.clock))
  $('clock').classList.toggle('hurry',g.clock<11)
  $('progress').style.width=Math.min(100,g.percent/g.cfg.goal*100)+'%'
  $('ki').style.width=g.energy+'%'
  $('ki').parentNode.parentNode.classList.toggle('ready',full)
  document.querySelector('[data-act="burst"]').classList.toggle('lit',full)
  put('amount',full?'奥義':g.energy)
  $('shields').hidden=!g.shield
  if(g.shield)put('shields','護 ×'+g.shield)
  const bank=g.banked,threat=g.crossing()
  let tip
  if(g.status==='lose')tip=g.reason
  else if(g.status!=='play')tip='街区制圧！'
  else if(g.rin.inv>.55)tip=g.reason+'　体力 −1'
  else if(threat)tip=(g.shield?'護符で防御':'線に車が接近！')+'　'+threat.eta.toFixed(1)+' 秒　×'+g.multiplier
  else if(g.notice?.until>g.t)tip=g.notice.text
  else if(n)tip='線 '+n+' マス　×'+g.multiplier+(g.pending?'　仮点 +'+g.pending:'　自陣で確定')
  else if(bank&&g.t<bank.until)tip='制圧 ＋'+bank.n+' マス　'+bank.mult+'倍　+'+bank.points
  else if(g.percent>=g.cfg.goal&&g.guards)tip='赤い門番を倒せ！ 拳か囲い込みで攻撃'
  else if(full)tip='奥義発動可能　周囲を一掃 ＋ 時間停止'
  else if(!g.stage&&!g.seals)tip=g.t<3||g.rin.x!==9||g.rin.y!==10?'青緑から線を引き、青緑へ戻れ！':'まずは ↑ ↑ → → → ↓ ↓ で囲もう'
  else if(g.twin&&g.t%10>6)tip='炎龍も氷龍もいない区画を囲め'
  else tip=g.cfg.hint
  $('tip').classList.toggle('danger',!!threat&&!g.shield)
  put('tip',tip)
}
function reset(){
  sticks.clear();buttons.clear()
  tap=act=null;lag=0
  if(city)city.nextDir=city.nextAct=null
  document.querySelectorAll('.press').forEach(b=>b.classList.remove('press'))
}
function show(m){
  mode=m;reset()
  const title=m==='title'||m==='select'||(m==='guide'&&!fromPause)
  app.dataset.screen=title?'title':m
  $('title').hidden=!title;$('play').hidden=$('controls').hidden=$('pause').hidden=title
  const dialog=['guide','paused','result','select'].includes(m)
  $('modal').hidden=!dialog
  $('tools').hidden=dialog||m==='ending'
  $('shell').inert=dialog
  $('controls').inert=dialog||m==='ending'
  $('districts').hidden=m!=='select';$('brief').hidden=m!=='paused'
  document.querySelector('.panel').classList.toggle('picker',m==='select')
  $('lesson').hidden=m!=='guide';$('result').hidden=m!=='result'
  $('helpAction').hidden=m!=='paused';$('exitAction').hidden=m==='guide'||m==='select'
  if(dialog){
    $('mainAction').focus({preventScroll:true})
    document.querySelector('.panel').scrollTop=0
  }
}
function menu(){
  fromPause=false;city=null
  show('title');put('hi',fmt(best))
  sound.pause(false);sound.track('title')
  document.activeElement.blur()
}
function start(stage=0,score=0){
  fromPause=false;end=-1
  city=new City(stage,score,name=>sound.fx(name))
  put('stageNum','0'+(stage+1));put('stageName',city.cfg.name)
  show('playing');hud();draw(city)
  sound.pause(false);sound.track(['street','street','final','jade','storm','jade','storm','final'][stage]);sound.fx('go')
  document.activeElement.blur()
}
function pause(){
  if(mode!=='playing')return
  show('paused');sound.pause(true)
  put('brief',city.cfg.name+'　'+city.cfg.hint+(city.twin?'。炎龍も氷龍もいない区画を囲め。':''))
  put('eyebrow','PAUSE');put('heading','一時停止');put('mainAction','ゲームに戻る')
}
function resume(){
  show('playing');sound.pause(false);sound.fx('select')
}
function choose(){
  sound.fx('select')
  const grid=$('districts')
  if(!grid.children.length)stages.forEach((cfg,i)=>{
    const card=document.createElement('button'),cv=document.createElement('canvas')
    const label=document.createElement('b'),desc=document.createElement('span')
    label.textContent='0'+(i+1)+'　'+cfg.name
    desc.textContent=cfg.motif+'　'+cfg.goal+'%'
    card.append(cv,label,desc)
    card.title=cfg.hint
    preview(cv,new City(i))
    card.onclick=()=>{firstStage=i;start(i)}
    grid.appendChild(card)
  })
  for(const [i,card] of [...grid.children].entries()){
    card.classList.toggle('beaten',read('clear-'+i)==='1')
  }
  show('select')
  put('eyebrow','STAGE SELECT');put('heading','街区選択');put('mainAction','戻る')
  grid.children[firstStage].focus({preventScroll:true})
}
function guide(){
  fromPause=mode==='paused'
  show('guide')
  sound.fx('select')
  put('eyebrow','HOW TO PLAY');put('heading','遊び方');put('mainAction','戻る')
}
function closeGuide(){
  if(!fromPause)return menu()
  mode='playing';pause()
}
function outcome(){
  const g=city,fail=g.status==='lose',win=g.status==='win'
  show('result')
  if(!fail)write('clear-'+g.stage,1)
  put('eyebrow',fail?'GAME OVER':win&&!firstStage?'ALL CLEAR':'STAGE CLEAR')
  put('heading',fail?'敗北':win&&!firstStage?'全街区 制圧':g.cfg.name+' 制圧')
  const desc=fail?g.reason+'　／　制圧 '+g.percent+'%':'制圧 '+g.percent+'%　／　残り時間・体力ボーナス ＋'+g.bonus
  $('result').replaceChildren(desc,document.createElement('br'),'撃破 '+g.ko+' 人　／　最大 '+g.best+' HIT　／　陣取り '+g.seals+' 回')
  const el=document.createElement('strong');el.textContent=fmt(g.score)
  $('result').append(el)
  if(g.score>best){best=g.score;write('best',best);$('result').append('NEW HI-SCORE')}
  if(!fail&&!win){
    const next=stages[g.stage+1],p=document.createElement('div')
    p.className='next';p.textContent='次の街区　'+next.name+'　／　'+next.hint
    $('result').appendChild(p)
  }
  put('mainAction',fail?'この面を再挑戦':win?'最初から遊ぶ':'次の街区へ')
}
$('mainAction').onclick=()=>{
  if(mode==='select')menu()
  else if(mode==='paused')resume()
  else if(mode==='guide')closeGuide()
  else if(mode==='result'){
    if(city.status==='win'){firstStage=0;start()}
    else if(city.status==='lose')start(city.stage,city.base)
    else start(city.stage+1,city.score)
  }
}
$('exitAction').onclick=menu
$('start').onclick=()=>{firstStage=0;start()}
$('select').onclick=choose
$('how').onclick=$('helpAction').onclick=guide
$('pause').onclick=pause
function setAudio(on){
  sound.enable(on);$('audio').classList.toggle('mute',!on)
  $('audio').setAttribute('aria-label',on?'サウンドを切る':'サウンドを入れる')
  write('sound',+on)
}
setAudio(read('sound')!=='0')
$('audio').onclick=()=>setAudio(!sound.enabled)
$('full').hidden=!document.fullscreenEnabled
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{$('full').hidden=true}
}
function turn(id,key){
  if(sticks.get(id)===key)return
  sticks.delete(id)
  if(key){sticks.set(id,key);tap=dirs[key]}
  for(const b of pad.children)b.classList.toggle('press',last(sticks)===b.dataset.d)
}
function action(id,key){
  if(buttons.get(id)===key)return
  buttons.delete(id)
  if(key){buttons.set(id,key);act=key}
  for(const b of $('moves').children)b.classList.toggle('press',[...buttons.values()].includes(b.dataset.act))
}
function keyDown(e){
  if(e.metaKey||e.ctrlKey||e.altKey)return
  const k=e.code
  if(!e.repeat)sound.unlock()
  if(mode==='playing'){
    if(!movement[k]&&!attacks[k]&&!['KeyP','Escape'].includes(k))return
    e.preventDefault()
    if(e.repeat)return
    if(movement[k])turn(k,movement[k])
    else if(attacks[k])action(k,attacks[k])
    else pause()
  }else if(e.repeat)e.preventDefault()
  else if(k==='Escape'||k==='KeyP'){
    if(mode==='paused')resume()
    else if(mode==='guide')closeGuide()
    else if(mode==='select')menu()
  }else if(mode==='select'&&movement[k]){
    e.preventDefault()
    const list=[...$('districts').children]
    const i=list.indexOf(document.activeElement)
    const columns=getComputedStyle($('districts')).gridTemplateColumns.split(' ').length
    const [dx,dy]=dirs[movement[k]]
    list[(i+dx+dy*columns+list.length)%list.length].focus()
    sound.fx('select')
  }else if(k.startsWith('Arrow')&&mode!=='guide'&&mode!=='ending'){
    e.preventDefault()
    const list=[...document.querySelectorAll(mode==='title'?'nav button':'.options button:not([hidden])')]
    const i=list.indexOf(document.activeElement)
    list[i<0?0:(i+(['ArrowUp','ArrowLeft'].includes(k)?-1:1)+list.length)%list.length]?.focus()
    sound.fx('select')
  }else if(k==='Enter'||k==='Space'){
    e.preventDefault()
    if(mode==='ending')return
    const current=document.activeElement
    if(current.tagName==='BUTTON'&&current.offsetWidth)current.click()
    else if(mode==='title')$('start').click()
    else $('mainAction').click()
  }
}
addEventListener('keydown',keyDown)
addEventListener('keyup',e=>{turn(e.code,null);action(e.code,null)})
addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch')touch()
  sound.unlock()
},{capture:true})
function point(e){
  const r=pad.getBoundingClientRect()
  const x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2
  const d=Math.max(Math.abs(x),Math.abs(y))
  const key=d<r.width*.095?null:Math.abs(x)>Math.abs(y)?x<0?'left':'right':y<0?'up':'down'
  turn(e.pointerId,key)
}
pad.onpointerdown=e=>{
  e.preventDefault()
  if(mode!=='playing')return
  pad.setPointerCapture(e.pointerId);point(e)
}
pad.onpointermove=e=>{if(mode==='playing'&&pad.hasPointerCapture(e.pointerId))point(e)}
for(const el of $('moves').children)el.onpointerdown=e=>{
  e.preventDefault()
  if(mode!=='playing')return
  el.setPointerCapture(e.pointerId);action(e.pointerId,el.dataset.act)
}
for(const name of ['pointerup','pointercancel','lostpointercapture']){
  addEventListener(name,e=>{turn(e.pointerId,null);action(e.pointerId,null)})
}
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('blur',()=>{reset();pause()})
addEventListener('resize',reset)
document.addEventListener('visibilitychange',()=>{
  prev=null
  if(document.hidden){pause();sound.pause(true)}
  else if(mode!=='paused'&&!(mode==='guide'&&fromPause))sound.pause(false)
})
// The guide animates a sample path independently of the live board.
function sample(t){
  const c=$('sample').getContext('2d')
  c.setTransform(2,0,0,2,0,0);c.imageSmoothingEnabled=false
  const p=(t*2.7)%10
  c.fillStyle='#252749';c.fillRect(0,0,188,102)
  c.fillStyle='#12777c';c.fillRect(0,78,188,24)
  if(p>=7)c.fillRect(27,38,77,40)
  c.strokeStyle='#9ab8ff56';c.lineWidth=.6
  for(let i=0;i<10;i++)for(let j=0;j<5;j++)c.strokeRect(8+i*19,18+j*20,19,20)
  const x=36+Math.max(0,Math.min(3,p-2))*19,y=88-Math.max(0,Math.min(2,p,7-p))*20
  if(p<7){
    c.strokeStyle='#ffcd52';c.lineWidth=4
    c.beginPath();c.moveTo(36,88);c.lineTo(36,p<2?y:48)
    if(p>=2)c.lineTo(x,48)
    c.lineTo(x,y);c.stroke()
  }
  drawRin(c,{x,y:y+7,t,walk:t*9,action:p<7?'run':'idle',scale:.66})
  drawActor(c,{type:'dragon',x:143+7*Math.cos(t*3),y:48+9*Math.sin(t*2),t,face:-1,scale:.83})
}
function frame(ms){
  const dt=prev?Math.min(.075,(ms-prev)/1000):0;prev=ms
  if(mode==='playing'){
    lag+=dt
    while(lag>=STEP&&city.status==='play'){
      city.tick(STEP,{dir:dirs[last(sticks)],tap,act,held:last(buttons)})
      lag-=STEP;tap=act=null
    }
    draw(city);hud()
    if(city.status!=='play'){
      sound.track('silent')
      show('ending');end=0
    }
  }else if(mode==='ending'){
    end+=dt;draw(city,end)
    if(end>1.7)outcome()
  }else if(mode==='guide')sample(ms/1000)
  requestAnimationFrame(frame)
}
menu()
if(location.hash==='#stages')choose()
requestAnimationFrame(frame)
