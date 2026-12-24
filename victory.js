import {drawActor} from './actors.js?v=2'
import {drawRin} from './rin.js?v=3'
import {paintSkyline} from './skyline.js?v=3'
import {beats,clamp,phase,tally} from './beats.js?v=3'

const {PI,round,cos,sin,max,min,floor}=Math,TAU=PI*2
const $=id=>document.getElementById(id)
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const portrait=matchMedia('(max-aspect-ratio:1/1)')
const ease=p=>1-(1-p)**3
const fire='#ff6747',cyan='#62f9ff',gold='#ffc743',pale='#fff5bf'
const colors=[fire,cyan,gold,'#91ff98','#7cbaff','#d39bff','#ff769d','#ffd137']
// Stable launch directions on replay, and no dependency on the render rate.
const noise=n=>{const s=sin(n*33.87+4.72)*34385.51;return s-floor(s)}
function glow(c,x,y,r,col){
  const a=c.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)
}
function dot(c,x,y,r,col){
  c.fillStyle=col;c.fillRect(round(x-r),round(y-r),Math.ceil(2*r),Math.ceil(2*r))
}
function streak(c,x,y,X,Y,w,col){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function spark(c,x,y,r,col){
  c.fillStyle=col
  c.fillRect(round(x-.16*r),round(y-r),round(r*.32)+1,round(r*2))
  c.fillRect(round(x-r),round(y-.16*r),round(r*2),round(r*.32)+1)
  dot(c,x,y,r*.25,'#fffbce')
}
function fireworks(c,x,y,t,r,col,seed){
  if(t<-.45||t>1.63)return
  if(t<0){
    const a=y+(-t)*380
    streak(c,x,a,x,a+19,1.3,col);dot(c,x,a,1.6,pale)
    return
  }
  const p=t/1.63,amount=r>96?66:43
  c.save()
  c.globalAlpha=clamp(1-t*3.4)
  glow(c,x,y,r*.93,col+'bc')
  c.globalAlpha=1-p*p
  for(let i=0;i<amount;i++){
    const theta=TAU*(i/amount+seed)+.07*noise(i+8)
    const speed=r*(.79+.31*noise(i-seed))*(i%3?.99:.62)
    const dx=cos(theta)*speed,dy=sin(theta)*speed
    for(let j=3;j>=0;j--){
      const q=max(0,t-.041*j),expansion=1-Math.exp(-3.7*q)
      const u=x+expansion*dx,v=y+expansion*dy+38*q*q
      if((q>.56&&noise(i+floor(t*18))<.28)||q===0)continue
      dot(c,u,v,j?.75:1.45,j===0?(i%4?col:pale):col+(j===1?'c5':j===2?'76':'38'))
    }
  }
  c.restore()
}
function lantern(c,x,y,s,t){
  c.save();c.translate(round(x),round(y));c.scale(s,s)
  glow(c,0,1,31,'#ff87285f')
  c.fillStyle='#73223a';c.fillRect(-8,-12,16,23)
  c.fillStyle='#ee3135';c.fillRect(-10,-9,20,18)
  c.fillStyle='#ff8634';c.fillRect(-8,-10,16,18)
  c.fillStyle='#ffc949';c.fillRect(-6,-8,12,15)
  c.fillStyle='#ffe791';c.fillRect(-3,-7,6,14)
  c.fillStyle='#a73620';c.fillRect(-8,-4,16,1);c.fillRect(-8,3,16,1)
  c.fillStyle='#3d1530';c.fillRect(-6,-12,12,3);c.fillRect(-6,8,12,3)
  c.fillStyle='#f7bf54';c.fillRect(-5,9,10,1)
  streak(c,0,10,sin(t*3)*2,18,2,'#ff5342')
  c.restore()
}
// Two continuous flight paths bend in opposite directions, then meet.
function twinFlight(c,t,ice){
  if(t<1.05||t>3.64)return
  const col=ice?cyan:fire
  const position=v=>{
    let q=clamp((v-1.24)/2.26),a=q*PI*2.45
    return [460+(ice?-1:1)*(1-q)*(448*cos(a)-96*sin(a)),420-271*q+(ice?1:-1)*sin(a)*113]
  }
  const [x,y]=position(t)
  c.save();c.globalAlpha=phase(t,1.1,.3)*(1-phase(t,3.48,.14))
  for(let j=29;j>=0;j--){
    const [u,v]=position(t-j*.014)
    const r=15*(1-j/31)
    glow(c,u,v,r*2.6,col+'64')
    dot(c,u,v,r*.67,col+'b2')
    dot(c,u,v,r*.36,ice?'#d8fff6':'#ffee70')
    if(j%2)dot(c,u+9*cos(j),v-20*noise(j),1.6,col)
  }
  const [a,b]=position(t-.018)
  c.translate(x,y);c.rotate(Math.atan2(y-b,x-a))
  drawActor(c,{type:'dragon',x:0,y:0,face:1,scale:1.65,t,ice})
  c.restore()
}
function impact(c,x,y,t,col){
  if(t<0||t>.64)return
  const p=t/.64
  c.save();c.translate(x,y)
  c.globalAlpha=(1-p)**1.7
  glow(c,0,0,142,col+'c9')
  for(let i=0;i<42;i++){
    const a=TAU*noise(i),v=ease(p)*(60+182*noise(i+12))
    const u=cos(a)*v,w=sin(a)*v*.78
    streak(c,u*.7,w*.7,u,w,2+i%3,i%2?col:pale)
  }
  c.scale(1,.81)
  for(let i=0;i<3;i++){
    c.beginPath();c.arc(0,0,6+ease(p)*(95+38*i),0,TAU)
    c.strokeStyle=i===1?col:'#fffbda';c.lineWidth=1+4*(1-p);c.stroke()
  }
  c.restore()
}
function hero(c,t,final,impactTime){
  const jump=final&&t<3.4
  const pose=jump?'crescent':'salute'
  const p=jump?phase(t,1.83,1.34):phase(t,impactTime-.8,2)
  const flight=phase(p,.22,.56)
  const entrance=phase(t,1.08,.56)
  const scale=jump?4.55:4.68,x=255-(reduce.matches?0:158*(1-ease(entrance)))
  const rise=jump&&!reduce.matches?78*4*flight*(1-flight):0
  const y=444-rise
  const bx=x+38*scale,by=y-37.5*scale
  c.save()
  c.fillStyle='#0908219e'
  c.beginPath();c.ellipse(x,442,108-rise*.42,14,0,0,TAU);c.fill()
  if(!reduce.matches){
    const z=t-(jump?2.5:impactTime)
    if(z>-.17&&z<.33){
      const u=phase(z,-.17,.5)
      c.globalAlpha=sin(PI*u)
      for(let i=0;i<7;i++){
        c.beginPath()
        if(jump)c.arc(x,y-62,172+i*5,-.42-3.3*u,.8-3.3*u)
        else{
          c.moveTo(x+8,by+4*i+6);c.quadraticCurveTo(x+102,by+31-8*i,bx+90*u,by-10+i*3)
        }
        c.strokeStyle=i===3?pale:i%2?'#fff8c760':gold;c.lineWidth=i===3?8:2;c.stroke()
      }
      c.globalAlpha=1
    }
    for(const stamp of (final?[1.63,2.88,4.97]:[1.63,2.48])){
      const u=phase(t,stamp,.47)
      if(!u||u===1)continue
      c.globalAlpha=1-u
      for(let i=0;i<34;i++){
        const f=i%2?1:-1,a=noise(i+12)
        dot(c,x+f*(44+ease(u)*(70+a*90)),442-64*u*(1-u)*noise(i+8),1+3*a,'#ffdc98')
      }
    }
    c.globalAlpha=1
  }
  const running=entrance<.89&&!reduce.matches
  drawRin(c,{x,y,t,face:1,action:running?'run':pose,p,scale,walk:t*17})
  if(!reduce.matches){
    if(jump)impact(c,x+26*scale,y-49*scale,t-2.5,cyan)
    else impact(c,bx,by,t-impactTime,gold)
  }
  c.restore()
}
function skyline(stage,light){
  const surface=document.createElement('canvas')
  surface.width=1440;surface.height=810
  const c=surface.getContext('2d')
  c.setTransform(1.5,0,0,1.5,0,0)
  paintSkyline(c,stage,light)
  return surface
}
function paint(c,art,g,t,b){
  const final=g.status==='win',color=colors[g.stage]
  const dusk=final?phase(t,3.51,1.58):0
  const calm=reduce.matches
  c.setTransform(1.5,0,0,1.5,0,0)
  c.imageSmoothingEnabled=false
  c.drawImage(art.night,0,0,960,540)
  if(dusk){
    c.globalAlpha=dusk;c.drawImage(art.dawn,0,0,960,540);c.globalAlpha=1
  }
  if(!calm){
    const time=t-b.impact
    if(final){
      twinFlight(c,t,false);twinFlight(c,t,true)
      impact(c,460,149,t-3.5,pale)
      fireworks(c,460,149,t-3.5,140,gold,2)
      fireworks(c,540,140,t-3.51,110,cyan,7)
    }
    // The first salvos land on the score hits. The skyline then settles.
    for(let i=0;i<5;i++){
      const v=time-i*.5
      if(v<-.5)continue
      const u=v%7.5
      fireworks(c,[374,73,534,289,130][i],[95,180,200,130,92][i],u,[94,78,83,116,70][i],[color,gold,cyan,final?fire:color,pale][i],i+4)
    }
    for(let i=0;i<17;i++){
      const x=26+noise(i+3)*881+sin(t*.72+i*19)*14
      const y=465-((t*(21+noise(i)*15)+noise(2*i+6)*513)%532)
      c.globalAlpha=phase(470-y,0,170)*.87
      lantern(c,x,y,.3+.54*noise(i*19),t+i)
    }
    c.globalAlpha=1
  }
  hero(c,t,final,b.impact)
  if(!calm){
    for(let i=0;i<66;i++){
      const q=(noise(i+9)+t*(.065+.05*noise(i)))%1
      const x=(noise(i+19)*980+q*134)%985-15,y=530-q*501
      c.globalAlpha=min(1,5*q,4*(1-q))*.9
      if(i%9===0)spark(c,x,y,3+2*sin(t*4+i),gold)
      else streak(c,x,y,x+4*sin(7*q+i),y-3,1.5,i%4?gold:fire)
    }
    c.globalAlpha=1
  }
}
function appear(el,t,start,len,kind){
  const p=phase(t,start,len)
  if(el.dataset.done==='1'&&p===1)return
  el.style.opacity=String(min(p*2,1))
  el.dataset.done=p===1?'1':'0'
  const f=1-ease(p)
  el.style.transform=reduce.matches?'none':kind==='stamp'
    ?'scale('+(1+1.1*f-.055*sin(p*PI))+')'
    :'translateX('+f*14+'%)'
}
function txt(id,value){
  const node=$(id)
  if(node.textContent!==value)node.textContent=value
}
function wipe(t){
  const p=phase(t,.78,.58),layer=$('cinema')
  if(p===1){
    if(layer.style.clipPath!=='none')layer.style.clipPath='none'
    layer.style.opacity='1'
    $('wipe').hidden=true
    return
  }
  if(reduce.matches){layer.style.clipPath='none';layer.style.opacity=String(p);$('wipe').hidden=true;return}
  const x=143*p-32
  $('wipe').hidden=false
  $('wipe').style.left=x+'%'
  layer.style.clipPath='polygon(0 0,'+(x+23)+'% 0,'+x+'% 100%,0 100%)'
}
export function createVictory(){
  const c=$('cityscape').getContext('2d',{alpha:false})
  let art,b,g,last=-1
  function begin(game,first,record){
    g=game
    const final=g.status==='win',all=final&&first===0
    b=beats(final)
    last=-1
    if(!art||art.stage!==g.stage)art={stage:g.stage,night:skyline(g.stage,0),dawn:final?skyline(g.stage,1):null}
    $('cinema').classList.toggle('sunrise',final)
    txt('stageCard','STAGE 0'+(g.stage+1))
    txt('cardName',g.cfg.name)
    txt('scoreTitle',final?'EIGHT LIGHTS AT DAWN':'GOLD ON THE ROOFTOPS')
    txt('chapter',all?'全八街区':'0'+(g.stage+1)+'　'+g.cfg.name)
    txt('englishWin',all?'ALL CLEAR':final?'FINAL CLEAR':'STAGE CLEAR')
    txt('claimed',g.percent+'%')
    txt('defeated',g.ko+' 人')
    txt('longest',g.best+' HIT')
    txt('loops',g.seals+' 回')
    txt('clockBonus','残り時間　'+Math.floor(g.clock)+'秒')
    txt('lifeBonus','残り体力　'+g.hp)
    txt('recordLabel',record?'NEW HI-SCORE':'SCORE')
    $('totalLine').classList.toggle('gold',record)
    render(0)
  }
  function render(t){
    const {impact,coins,hearts,seal,loop}=b
    if(last<1.36||t<1.36)wipe(t)
    if(t>=.78&&(t<loop||t-last>=(reduce.matches?.2:.04)||last<loop)){
      // Follow the dragons when the portrait viewport crops the panorama.
      if(t<loop||last<loop){
        const track=g.status==='win'&&!reduce.matches
          ? phase(t,1.7,1.05)*(1-phase(t,3.72,1.15)) : 0
        c.canvas.style.objectPosition=(4+26*(1-cos(PI*track))/2)+'% center'
      }
      paint(c,art,g,t,b)
      last=t
    }
    const credit=$('nowPlaying')
    const intro=phase(t,1.02,.26)*(1-phase(t,impact-.44,.27))
    $('overture').style.opacity=intro
    credit.style.opacity=portrait.matches?intro:phase(t,seal,.52)
    if(!reduce.matches&&credit.style.opacity!=='0'){
      credit.style.setProperty('--pulse',String(.46+.54*(1-t*2%1)**2))
    }
    if(t>=loop&&$('continue').hidden===false)return
    const {timePaid,lifePaid,total}=tally(g,t)
    appear($('shade'),t,impact-.4,.52)
    appear($('legend'),t,impact-.10,.25,'stamp')
    appear($('figures'),t,impact+.18,.3)
    appear($('clockLine'),t,coins-.06,.18)
    appear($('lifeLine'),t,hearts-.06,.18)
    appear($('totalLine'),t,coins-.12,.21)
    appear($('recordLabel'),t,seal,.28,'stamp')
    appear($('winMenu'),t,loop-.28,.28)
    txt('timePoints','+'+timePaid*20)
    txt('lifePoints','+'+lifePaid*100)
    txt('bankScore',String(total).padStart(7,'0'))
    const pop=phase(t,seal,.46)
    $('bankScore').style.transform=reduce.matches?'none':'scale('+(1+.11*sin(pop*PI))+')'
    $('skip').hidden=t<.55||t>=loop
    $('continue').hidden=t<loop
  }
  return {begin,render}
}
