import {City,STEP} from './game.js?v=4'
import {arts,notation} from './arts.js?v=4'
import {drawRin} from './rin.js?v=4'
import {drawActor} from './actors.js?v=2'
import {drawStrike,drawSpark} from './scene.js?v=4'
import {paintSkyline} from './skyline.js?v=3'

const $=id=>document.getElementById(id)
const calm=matchMedia('(prefers-reduced-motion:reduce)')
const {sin,cos,PI}=Math
const height={punch:38,cross:25,kick:36,sweep:6,wheel:45,upper:44}
function shadow(c,x,y,r){
  c.fillStyle='#020518be'
  c.beginPath();c.ellipse(x,y,r,r*.17,0,0,2*PI);c.fill()
}

// Use ordinary inputs, timing, target HP, stun and hit-stop. This independent
// sparring partner stays on home ground, out of traffic and off the score table.
export function createDojo(fx){
  const c=$('ring').getContext('2d',{alpha:false})
  const cards=[...$('forms').children]
  const readout=$('contactReadout')
  let sky,g,demo,script,mark,last,hitAt,resetAt
  function restart(move){
    if(!sky){
      sky=document.createElement('canvas')
      sky.width=960;sky.height=540
      paintSkyline(sky.getContext('2d'),2)
    }
    g=new City(0,0,fx)
    g.men=[];g.roads=[];g.cars=[]
    g.spawn=g.clock=Infinity
    g.man('guard',g.rin.x+.95,g.rin.y,-1)
    demo=!!move
    script=move?[...arts[move].keys].map(k=>k==='P'?'punch':'kick'):null
    mark=move;last=null;hitAt=-1;resetAt=Infinity
    draw()
  }
  for(const b of cards){
    const id=b.dataset.art,a=arts[id]
    b.style.setProperty('--art',a.color)
    b.querySelector('em').textContent=notation(a.keys)
    b.onclick=()=>{fx('select');restart(id)}
  }
  function tick(keys){
    const manual=!!(keys.act?.length||keys.held)
    if(manual&&(demo||(!g.form&&last)||(!g.rin.cd&&!g.men[0]?.hp)))restart()
    if(demo&&script&&g.t>=.32){keys={act:script};script=null}
    const before=g.combo
    g.tick(STEP,keys)
    if(g.form){
      last=g.form
      if(!demo)mark=last.action
      if(g.combo>before){
        hitAt=g.t
        resetAt=g.t+1.08
      }
    }
    if(!g.form&&g.t>resetAt){
      g.men=[];g.man('guard',g.rin.x+.95,g.rin.y,-1)
      resetAt=Infinity
      if(demo)demo=false
    }
  }
  function draw(){
    const h=g.rin,t=g.t,age=t-hitAt
    const foe=g.men[0],hp=foe?.hp||0
    const art=last&&arts[last.action]
    // Match the banner's center when portrait mode crops the backdrop.
    const width=Math.min(960,540*c.canvas.clientWidth/c.canvas.clientHeight)
    const base=209+Math.max(0,.08*960+.42*width-300)*(innerHeight>=innerWidth?1:0)
    const p=h.anim?1-h.anim/h.length:0
    const step=h.action==='upper'?36*Math.sin(PI*p):0
    const x=base+step,y=421,s=4.35
    c.setTransform(1.5,0,0,1.5,0,0);c.imageSmoothingEnabled=false
    c.drawImage(sky,0,0)
    c.fillStyle='#07062247';c.fillRect(0,0,960,540)
    if(!calm.matches)for(let j=1;j<=28;j++){
      const xx=(j*173+sin(t*1.3+j)*18)%648,v=484-(j*149+t*(15+j%7*4))%524
      c.fillStyle=j%3?'#ffbd59ad':'#e55536c4'
      c.fillRect(Math.round(xx),Math.round(v),2+j%3,4)
    }
    c.save()
    if(!calm.matches&&age<.095){
      const d=(1-age/.095)*(art.keys.length===3?6:3)
      c.translate(cos(age*205)*d,sin(age*289)*d)
    }
    shadow(c,x,y+2,81)
    if(foe){
      const f=foe.fly?1-foe.fly/.45:0
      const lift=foe.flyStyle==='sweep'?27:foe.flyStyle==='upper'?146:91
      const shift=foe.dir&&foe.fly?f*364:f*109
      const jolt=age<.25?21*sin(PI*age/.25):0
      const cx=base+41*s+jolt+shift
      const spin=foe.flyStyle==='wheel'?2.7:foe.flyStyle==='sweep'?.65:1
      c.save()
      if(foe.fly)c.globalAlpha=1-f*f
      shadow(c,cx,y+1,77)
      drawActor(c,{type:'guard',face:-1,x:cx,y:y-11*s-lift*sin(PI*f),
        scale:s,t,action:foe.fly?'fly':foe.stun?'hit':'idle',
        p:foe.fly?f*spin:Math.min(1,age/.38)})
      c.restore()
    }
    drawRin(c,{x,y,t,action:h.action,p,scale:s})
    for(const e of g.effects){
      if(!arts[e.type])continue
      const anchor=base+(e.type==='upper'?35:0)
      drawStrike(c,{x:anchor,y,scale:s,action:e.type,color:e.color,p:1-e.ttl/e.life})
      drawSpark(c,{x:anchor+(e.type==='upper'?27:38)*s,y:y-height[e.type]*s,
        scale:s*.72,color:e.color,p:(e.life-e.ttl)/.24})
    }
    c.restore()
    const label=demo?'お手本':'自由練習'
    if($('demoMode').textContent!==label)$('demoMode').textContent=label
    for(const [i,node] of [...$('guardLife').children].entries())node.classList.toggle('empty',i>=hp)
    for(const b of cards)b.classList.toggle('chosen',b.dataset.art===mark)
    const name=last?art.name+(last.hits?'　'+last.hits+' HIT':''):''
    const keys=last?notation(last.keys):'READY'
    if(readout.firstElementChild.textContent!==keys)readout.firstElementChild.textContent=keys
    if(readout.lastElementChild.textContent!==name){
      readout.lastElementChild.textContent=name
      readout.style.setProperty('--art',art?.color||'#fff')
    }
  }
  return {restart,tick,draw,get demo(){return demo}}
}
