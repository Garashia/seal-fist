import {drawRin} from './rin.js'
import {drawActor} from './actors.js'
import {drawFrame} from './frame.js'
import {W,H,cell,bound} from './game.js'

const {sin,cos,PI,round,floor,min,max,abs,hypot}=Math
const teal='#52fff2',gold='#ffd15b',red='#ff5767',tau=PI*2
const X=i=>84+44*i,Y=j=>108+36*j,xy=i=>[X(i%W),Y(floor(i/W))]
const mural=new Image()
mural.src='assets/mural.webp'
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
function line(c,pts,col,w=1) {
  c.beginPath()
  for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
  c.lineWidth=w;c.strokeStyle=col;c.stroke()
}
function oval(c,x,y,w,h,col){
  c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fill()
}
function ring(c,x,y,r,col,w){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(x,y,r,0,tau);c.stroke()
}
function glow(c,x,y,r,col){
  const a=c.createRadialGradient(x,y,0,x,y,r)
  a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=a;c.fillRect(x-r,y-r,2*r,2*r)
}
function label(c,x,y,str,col,size=17){
  c.save()
  c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#090a21'
  c.fillStyle=col;c.textAlign='center'
  c.font='900 '+size+'px system-ui,sans-serif'
  c.strokeText(str,x,y);c.fillText(str,x,y)
  c.restore()
}
function pave(c,g){
  drawFrame(c,g.stage)
  c.save()
  c.beginPath();c.rect(62,90,836,396);c.clip()
  c.fillStyle='#08746d';c.fillRect(62,90,836,396)
  if(mural.naturalWidth)c.drawImage(mural,62,90,836,396)
  const stone=[['#242646','#292b4e'],['#153450','#1b3b59'],['#392141','#422548']][g.stage]
  for(let j=0;j<H;j++){
    const road=g.roads.find(l=>l.y===j)
    for(let i=0;i<W;i++){
      const x=62+i*44,y=90+j*36
      if(!g.owned(i,j)){
        c.fillStyle='#13142c';c.fillRect(x,y,44,36)
        c.fillStyle=road?'#14152c':stone[(i+j)%2];c.fillRect(x,y,43,35)
        c.fillStyle='#aab9ff16';c.fillRect(x+1,y+1,41,1)
        if(road){
          const d=road.dir
          c.fillStyle='#fcad6866'
          c.fillRect(x+3,y+1,18,1);c.fillRect(x+3,y+34,18,1)
          if(i%3===0){
            for(const a of [-5,3])line(c,[x+22+a-3*d,y+12,x+22+a+3*d,y+18,x+22+a-3*d,y+24],'#bfa9cc63',2.5)
          }else{
            c.fillStyle='#abaaed36';c.fillRect(x+17,y+17,10,2)
          }
        }else{
          c.fillStyle='#9aaff628';c.fillRect(x+20,y+17,3,2)
          c.fillStyle='#10142d4a';c.fillRect(x+2,y+31,39,4)
          if((i*7+j*3)%17===0){
            line(c,[x+4,y+1,x+13,y+9,x+10,y+16,x+15,y+20],'#13132d66',1)
          }
        }
      }else{
        c.fillStyle='#01303e44';c.fillRect(x,y,44,2);c.fillRect(x,y,2,36)
        c.fillStyle='#88fff461';c.fillRect(x+1,y+1,43,1);c.fillRect(x+1,y+1,1,35)
      }
    }
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    if(!g.owned(i,j))continue
    const x=62+i*44,y=90+j*36
    for(const [dx,dy] of [[0,1],[0,-1],[1,0],[-1,0]]){
      const outside=i+dx<0||i+dx>=W||j+dy<0||j+dy>=H
      if(!outside&&g.owned(i+dx,j+dy))continue
      const a=x+(dx===1?44:0),b=y+(dy===1?36:0)
      const edge=[a,b,a+44*abs(dy),b+36*abs(dx)]
      if(!outside)line(c,edge,'#00ded344',8)
      line(c,edge,outside?'#60f0dc':teal,outside?3:2)
    }
  }
  c.restore()
}
function effect(c,e){
  const p=1-e.ttl/e.life,x=X(e.x),y=Y(e.y),col=e.color
  c.save()
  c.globalAlpha=min(1,(1-p)*2.3)
  switch(e.type){
    case 'text':{
      // Leave the sprite visible even when a reward triggers at the top edge.
      const top=e.y<1.85
      label(c,bound(x,120,840),top?y+37+p*18:y-46-p*22,e.text,col,19+max(0,6-p*40))
      break
    }
    case 'step':ring(c,x,y,7+15*p,gold,2);break
    case 'tile':case 'snap':
      c.globalAlpha=(1-p)*.8
      c.fillStyle=col;c.fillRect(x-22,y-18,44,36)
      c.fillStyle='#fff';c.fillRect(x-1,y-6-p*25,3,5)
      break
    case 'wave':case 'seal':case 'summon':{
      const r=e.type==='wave'?155:e.type==='seal'?65:28
      ring(c,x,y,6+r*(1-(1-p)**2),col,8*(1-p)+1)
      ring(c,x,y,6+r*p,'white',2)
      break
    }
    case 'punch':case 'kick':case 'slash':{
      const k=e.type==='kick'
      c.translate(x,y-19);c.scale(e.dir,1)
      for(let j=0;j<3;j++){
        c.strokeStyle=j===1?'white':col;c.lineWidth=j===1?4:2
        c.beginPath()
        c.moveTo(13+23*p,-14+j*6)
        c.quadraticCurveTo(48+p*15,-9+j*4,k?58+24*p:47+12*p,k?22-41*p:-6+j*3)
        c.stroke()
      }
      break
    }
    case 'break':case 'hit':
      for(let i=0;i<12;i++){
        const a=i*tau/12+p*.6,r=(i%2?45:30)*p+9
        line(c,[x+cos(a)*r*.55,y-10+sin(a)*r*.55,x+cos(a)*r,y-10+sin(a)*r],i%3?col:'white',4*(1-p)+1)
      }
  }
  c.restore()
}
function trail(c,g){
  const h=g.rin
  if(!g.trail.length&&!h.move)return
  if(!g.trail.length&&g.owned(h.tx,h.ty))return
  const path=[xy(g.home),...g.trail.map(xy),[X(h.x),Y(h.y)]]
  const d=g.dragon
  const danger=!g.burst&&!h.inv&&path.slice(1).some(([x,y])=>hypot(X(d.x)-x,Y(d.y)-y)<78)
  const color=danger?red:gold
  c.save();c.lineJoin='round';c.lineCap='round'
  line(c,path.flat(),color+'35',18)
  line(c,path.flat(),color,8);line(c,path.flat(),'#fffce1',3)
  for(let i=0;i<path.length-1;i++){
    const [x,y]=path[i]
    c.fillStyle=color;c.fillRect(x-6,y-6,12,12)
    c.fillStyle='#fff8ec';c.fillRect(x-3,y-3,6,6)
  }
  c.restore()
}
function fire(c,g){
  const t=g.t
  for(let i=g.tail.length-1;i>=0;i--){
    const node=g.tail[i],r=11-i*.7,x=X(node.x),y=Y(node.y)+sin(i*.7+t*12)*3
    oval(c,x,y,r*1.5,r*1.5,'#fc274868')
    oval(c,x,y,r,r,i<4?'#ff8c20':'#ff4734')
    oval(c,x,y,r*.54,r*.6,'#ffe674')
    if(i%2){
      c.fillStyle='#ffb150';c.fillRect(x+5*sin(i+t*6),y-10-12*(t*2+i*.7)%12,2,3)
    }
  }
  glow(c,X(g.dragon.x),Y(g.dragon.y),46,'#ff482778')
}
function person(c,m,t){
  const human=m.type==='guard'||m.type==='thug'
  const x=X(m.x),y=Y(m.y)
  const p=m.fly?1-m.fly/.45:m.wind?1-m.wind/(m.type==='guard'?.38:.34):0
  const action=m.fly?'fly':m.wind?'windup':m.stun?'hit':'run'
  const lift=m.fly?37*sin(p*PI):0
  c.save()
  oval(c,x,y+11,human?17:23,5,'#070622a0')
  if(m.fly)c.globalAlpha=(1-p)**.55
  else if(m.flash&&round(m.flash*40)%2)c.globalAlpha=.38
  drawActor(c,{...m,x,y:y-lift,action,p,t})
  if(m.type==='guard'&&m.hp>0){
    c.fillStyle='#160c25';c.fillRect(x-17,y-42,34,7)
    c.fillStyle='#ff6252'
    for(let i=0;i<m.hp;i++)c.fillRect(x-15+i*8,y-40,6,3)
  }
  if(m.wind)label(c,x,y-(m.type==='guard'?43:34),'!',red,26)
  c.restore()
}
function hero(c,g,end){
  const h=g.rin,x=X(h.x),y=Y(h.y)
  let action=h.anim?h.action:h.move?'run':'idle',p=h.anim?1-h.anim/h.length:0
  const lost=g.status==='lose'
  if(end>=0){
    p=min(1,end/(lost?1.26:1))
    action=lost?'ko':'win'
    c.fillStyle='rgba(4,5,22,'+(.56*p)+')';c.fillRect(0,70,960,430)
    if(!lost){
      for(let i=0;i<26;i++){
        const a=tau*i/26+end*1.4
        line(c,[x+cos(a)*32,y+sin(a)*32,x+cos(a)*p*210,y+sin(a)*p*210],i%2?'#ffe37b70':'#fff5aa42',i%3+1)
      }
    }
    glow(c,x,y-20,80,lost?'#ff315f65':'#ffd44398')
  }else if(h.inv>1.19){action='hurt';p=(1.45-h.inv)/.26}
  c.save()
  oval(c,x,y+11,19,6,'#031024b0')
  c.strokeStyle=g.burst?gold:teal;c.lineWidth=2
  c.beginPath();c.ellipse(x,y+10,21,7,0,0,tau);c.stroke()
  if(h.inv&&end<0&&Math.floor(h.inv*12)%2)c.globalAlpha=.62
  drawRin(c,{x,y:max(y+11,132),t:g.t+max(end,0),action,p,walk:h.walk,face:h.face})
  if(g.burst&&end<0){
    ring(c,x,y-12,35+3*sin(g.t*18),teal,2)
    label(c,x,max(y-55,92),g.burst.toFixed(1)+' s',teal)
  }else if(h.y>=1.5&&g.t<2.7&&end<0&&!g.trail.length&&!g.seals&&!h.inv){
    label(c,x,max(y-58+3*sin(g.t*6),92),'1P ▼',gold,15)
  }
  c.restore()
}
export function createScene(canvas){
  const c=canvas.getContext('2d',{alpha:false})
  const cache=document.createElement('canvas')
  cache.width=canvas.width=1920;cache.height=canvas.height=840
  const floorCtx=cache.getContext('2d')
  floorCtx.setTransform(2,0,0,2,0,-146)
  let game,tiles=-1,ready=false
  return function draw(g,end=-1){
    if(game!==g||g.claimed!==tiles||ready!==mural.complete){
      game=g;tiles=g.claimed;ready=mural.complete
      pave(floorCtx,g)
    }
    const shake=reduced||end>=0?0:g.shake*21
    c.setTransform(1,0,0,1,0,0)
    c.drawImage(cache,0,0)
    c.setTransform(2,0,0,2,2*round(shake*sin(80*g.t)),2*round(shake*cos(110*g.t))-146)
    c.imageSmoothingEnabled=false
    if(shake)c.drawImage(cache,0,73,960,420)
    const t=g.t
    for(const lane of g.roads){
      const x=lane.dir>0?50:910,y=Y(lane.y)
      const alert=lane.wait<1.4
      const color=alert&&sin(t*22)>0?'#fff':alert?red:gold
      for(let i=0;i<2;i++){
        const a=x+lane.dir*(i*6-4)
        line(c,[a-4*lane.dir,y-6,a+2*lane.dir,y,a-4*lane.dir,y+6],color,3)
      }
      if(alert)label(c,x,y-11,'!',red,18)
    }
    for(const e of g.effects)if(e.type==='tile'||e.type==='step')effect(c,e)
    trail(c,g)
    fire(c,g)
    for(const m of [...g.cars,...g.men].sort((a,b)=>a.y-b.y)){
      c.save()
      if(m.v&&(m.x<.5||m.x>W-1.5||g.owned(m.x,m.y)))c.globalAlpha=.33
      person(c,m,t);c.restore()
    }
    drawActor(c,{...g.dragon,type:'dragon',x:X(g.dragon.x),y:Y(g.dragon.y),t})
    if(g.burst){c.fillStyle='#4bbcff25';c.fillRect(62,90,836,396)}
    hero(c,g,end)
    if(end<=.18){
      const texts=[]
      for(const e of g.effects){
        if(e.type==='text')texts.push(e)
        else if(e.type!=='tile'&&e.type!=='step')effect(c,e)
      }
      const shown=[]
      for(const e of texts.reverse()){
        if(shown.some(v=>abs(v.x-e.x)<2.45&&abs(v.y-e.y)<.92))continue
        shown.push(e);effect(c,e)
      }
    }
    if(g.combo>1&&end<0)label(c,810,144,g.combo+' HIT!',gold,24)
  }
}
