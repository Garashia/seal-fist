import {drawRin} from './rin.js?v=4'
import {drawActor} from './actors.js?v=2'
import {drawFrame,drawVoid} from './frame.js?v=2'
import {W,H,cell,bound} from './game.js?v=4'
import {arts} from './arts.js?v=4'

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
  if(g.cfg.rows)drawVoid(c,g.stage)
  c.beginPath()
  for(let i=0;i<g.board.length;i++){
    if(g.board[i]!==3)c.rect(62+i%W*44,90+floor(i/W)*36,44,36)
  }
  c.clip()
  c.fillStyle='#08746d';c.fillRect(62,90,836,396)
  if(mural.naturalWidth)c.drawImage(mural,62,90,836,396)
  const stone=[['#242646','#292b4e'],['#153450','#1b3b59'],['#392141','#422548'],
    ['#14333c','#1a3b42'],['#1e2251','#282c59'],['#252546','#2f3053'],
    ['#432237','#512a39'],['#272039','#352a41']][g.stage]
  for(let j=0;j<H;j++){
    const road=g.roads.find(l=>l.y===j)
    for(let i=0;i<W;i++){
      if(g.board[cell(i,j)]===3)continue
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
      const outside=i+dx<0||i+dx>=W||j+dy<0||j+dy>=H||g.board[cell(i+dx,j+dy)]===3
      if(!outside&&g.owned(i+dx,j+dy))continue
      const a=x+(dx===1?44:0),b=y+(dy===1?36:0)
      const edge=[a,b,a+44*abs(dy),b+36*abs(dx)]
      if(!outside)line(c,edge,'#00ded344',8)
      line(c,edge,outside&&g.cfg.rows?'#ffcb67':outside?'#60f0dc':teal,outside?4:2)
    }
  }
  c.restore()
}
const pink='#ff75c4',lime='#a2ff76'
function polygon(c,points,col){
  c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fillStyle=col;c.fill()
}
function features(c,g){
  const t=reduced?0:g.t,beat=sin(t*5)
  if(g.cfg.pads)for(const road of g.roads){
    const on=g.active(road),col=road.group?pink:gold,y=Y(road.y)
    for(let i=1;i<W-1;i++){
      const tile=g.board[cell(i,road.y)]
      if(tile===1||tile===3)continue
      const x=X(i)
      c.fillStyle=on?col+'22':'#0a0d20af'
      c.fillRect(x-22,y-18,44,36)
      c.fillStyle=on?col:'#586278'
      if(on){
        c.fillRect(x-22,y-17,44,2);c.fillRect(x-22,y+15,44,2)
      }else{
        c.fillRect(x-4,y-4,3,8);c.fillRect(x+1,y-4,3,8)
      }
    }
  }
  for(const [i,j] of g.cfg.jade||[]){
    if(g.owned(i,j))continue
    const x=X(i),y=Y(j)+round(beat*2)
    glow(c,x,y,24,'#89fe555c')
    polygon(c,[x-12,y-10,x,y-14,x+12,y-10,x+11,y+4,x,y+14,x-11,y+4],lime)
    polygon(c,[x-9,y-8,x,y-11,x+9,y-8,x+8,y+3,x,y+10,x-8,y+3],'#034b37')
    polygon(c,[x,y-8,x+5,y-1,x,y+6,x-5,y-1],'#d7ff83')
    c.fillStyle='#fff';c.fillRect(x-8,y-10,6,2);c.fillRect(x-1,y-3,2,5)
  }
  for(const [i,j] of g.cfg.boost||[]){
    const x=X(i),y=Y(j)
    c.fillStyle='#09254b';c.fillRect(x-16,y-14,32,28)
    line(c,[x-13,y-7,x-13,y-11,x+13,y-11,x+13,y-7],'#4fdfff',2)
    line(c,[x-13,y+7,x-13,y+11,x+13,y+11,x+13,y+7],'#4fdfff',2)
    glow(c,x,y,22,'#2496ff88')
    polygon(c,[x-1,y-10,x+8,y-10,x+2,y-2,x+8,y-2,x-5,y+11,x-1,y+2,x-8,y+2],beat<0?'#6fe9ff':'#d4ffff')
  }
  for(const [i,j] of g.cfg.warp||[]){
    const x=X(i),y=Y(j)
    glow(c,x,y,28,'#da6cffaa')
    oval(c,x,y,16,16,'#361857')
    ring(c,x,y,15,'#e7a3ff',2)
    oval(c,x,y,10,10,'#fff5ce')
    oval(c,x+4,y-3,9,9,'#361857')
    for(let k=0;k<3;k++){
      c.fillStyle='#fff'
      c.fillRect(round(x+16*cos(t*2+k*tau/3))-1,round(y+16*sin(t*2+k*tau/3))-1,3,3)
    }
  }
  for(const [i,j] of g.cfg.pads||[]){
    const x=X(i),y=Y(j)
    c.fillStyle='#090e21';c.fillRect(x-19,y-13,38,26)
    c.strokeStyle=g.signal?pink:gold;c.lineWidth=2;c.strokeRect(x-18,y-12,36,24)
    for(const k of [0,1]){
      const a=x+(k?8:-8),col=k?pink:gold
      oval(c,a,y,6,6,g.signal===k?col:col+'45')
      if(g.signal===k){glow(c,a,y,12,col+'aa');c.fillStyle='white';c.fillRect(a-3,y-3,3,3)}
    }
  }
}
// The stroke starts at the extended fist or foot. Each arc has its own
// center, radii, start and end angles, and thickness, in Rin's world units.
const strikes={
  punch:{x:35,y:-38},
  cross:{x:36,y:-25},
  upper:{x:25,y:-56,arc:[12,-35,58,30,1.32,-1.70,12]},
  kick:{x:36,y:-36,arc:[24,-16,57,27,-1.44,.16,7]},
  sweep:{x:40,y:-6,arc:[24,-8,60,10,2.91,-.67,7]},
  wheel:{x:35,y:-46,arc:[35,-23,64,34,-1.93,.31,12]}
}
function crescent(c,arc,p,col){
  const [x,y,w,h,a,b,size]=arc
  const front=.86+.14*min(1,p*4),back=p*p
  // Taper both ends, leaving a thin pearl-white ridge at the leading edge.
  function ribbon(offset,width,delay,fill){
    const path=[],inner=[]
    for(let i=0;i<=24;i++){
      const s=i/24,angle=a+(b-a)*(back+(front-back)*s-delay)
      const dx=cos(angle),dy=sin(angle)
      const weight=sin(PI*s)*(.36+s)*(1-p*.65)
      const u=x+(w+offset)*dx,v=y+(h+offset)*dy
      path.push(u,v)
      inner.push(v-dy*width*weight,u-dx*width*weight)
    }
    polygon(c,path.concat(inner.reverse()),fill)
  }
  ribbon(4,size+12,.035,col+'40')
  ribbon(0,size,0,col)
  ribbon(-1,size*.43,0,'#fffcef')
  ribbon(5,2,.09,col)
  ribbon(-size-2,2,.15,col+'be')
}
// p is elapsed time since contact divided by the lifetime of this stroke.
// x and y are the same foot anchor as drawRin, also in the move viewer.
export function drawStrike(c,{x,y,action,face=1,scale=1,p=0,color}){
  const s=strikes[action]
  if(!s||p<0||p>=1)return
  const col=color||arts[action].color
  c.save();c.translate(x,y);c.scale(face*scale,scale)
  c.globalAlpha*=min(1,(1-p)*1.8)
  if(reduced)p=.08
  if(s.arc){
    crescent(c,s.arc,p,col)
    if(!reduced){
      const [u,v,w,h,a,b]=s.arc
      for(let i=0;i<7;i++){
        const k=a+(b-a)*(.24+i*.102+p*.15)
        const r=3+p*(i%2?16:9)
        const j=round(u+cos(k)*(w+r)),m=round(v+sin(k)*(h+r))
        c.fillStyle=i%3?col:'#fff'
        c.fillRect(j,m,2,2)
      }
    }
  }else{
    const deep=action==='cross',start=s.x+p*14,end=arts[action].reach*44-4+min(1,p*4)*5
    c.save();c.translate(s.x,s.y)
    if(deep)c.rotate(-.14)
    const l=start-s.x,r=end-s.x,h=(deep?6:4)*(1-p*.7)
    polygon(c,[l-6,0,r-8,-h*1.6,r+3,0,r-8,h*1.6],col+'5a')
    polygon(c,[l,0,r-8,-h,r,0,r-8,h],col)
    polygon(c,[l,0,r-6,-h*.47,r,0,r-6,h*.47],'#fffce0')
    for(const d of [-1,1]){
      polygon(c,[l-16,d*(h+3),r-7,d*h,r-14,d*(h+2)],col)
      if(deep)polygon(c,[l-6,d*12,r-1,d*5,r-9,d*9],'#fffacb')
    }
    c.restore()
  }
  if(!reduced&&p<.46){
    const r=(1-p/.46)*(s.arc?5:3.5)
    glow(c,s.x,s.y,3*r,col+'9a')
    c.fillStyle='#fffee2'
    c.fillRect(s.x-r,s.y-1,2*r,2);c.fillRect(s.x-1,s.y-r,2,2*r)
  }
  c.restore()
}
// A compact, solid flash reads at the frozen impact frame. Splinters
// separate afterwards, revealing the stagger or launch beneath them.
export function drawSpark(c,{x,y,scale=1,p=0,color=arts.punch.color}){
  if(p<0||p>=1)return
  c.save();c.translate(x,y);c.scale(scale,scale)
  c.globalAlpha*=min(1,(1-p)*1.65)
  if(!reduced){
    const t=1-(1-p)**2
    for(let i=0;i<11;i++){
      const a=i*tau/11+.19,dx=cos(a),dy=sin(a)
      const r=10+t*(i%2?28:17),b=r-12*(1-p),w=2*(1-p)
      const u=round(r*dx),v=round(r*dy+8*p*p)
      polygon(c,[u,v,b*dx-dy*w,b*dy+dx*w,b*dx+dy*w,b*dy-dx*w],i%3?color:'#fff')
      c.fillStyle=color;c.fillRect(u,v,2,2)
    }
  }
  const flash=reduced?1-p:1-p*3.1
  if(flash>0){
    const r=18*flash
    glow(c,0,0,r*1.65,color+'b5')
    c.rotate(.28)
    for(const k of [1,.64]){
      const l=r*k,w=l*.26
      polygon(c,[0,-l,w,-w,l,0,w,w,0,l,-w,w,-l,0,-w,-w],k===1?color:'#fff')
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
      // Leave room for high kicks and lift the reward out of the punch arc.
      const top=e.y<2.25
      label(c,bound(x,120,840),top?y+37+p*18:y-65-p*20,e.text,col,18+max(0,4-p*30))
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
    case 'punch':case 'kick':case 'cross':case 'sweep':case 'upper':case 'wheel':
      drawStrike(c,{x,y:max(y+11,132),action:e.type,face:e.dir,p,color:col})
      break
    case 'slash':{
      c.translate(x,y-19);c.scale(e.dir,1)
      for(let j=0;j<3;j++){
        c.strokeStyle=j===1?'white':col;c.lineWidth=j===1?4:2
        c.beginPath()
        c.moveTo(13+23*p,-14+j*6)
        c.quadraticCurveTo(48+p*15,-9+j*4,47+12*p,-6+j*3)
        c.stroke()
      }
      break
    }
    case 'hit':drawSpark(c,{x,y:y-12,p,color:col});break
    case 'break':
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
  const warning=g.crossing()
  const danger=!g.burst&&!h.inv&&((warning&&!g.shield)||[g.dragon,g.twin].some(d=>
    d&&path.slice(1).some(([x,y])=>hypot(X(d.x)-x,Y(d.y)-y)<78)))
  const color=danger?red:gold
  c.save();c.lineJoin='round';c.lineCap='round'
  line(c,path.flat(),color+'35',18)
  line(c,path.flat(),color,8);line(c,path.flat(),'#fffce1',3)
  for(let i=0;i<path.length-1;i++){
    const [x,y]=path[i]
    c.fillStyle=color;c.fillRect(x-6,y-6,12,12)
    c.fillStyle='#fff8ec';c.fillRect(x-3,y-3,6,6)
  }
  if(warning){
    const {i,eta,c:car}=warning,[x,y]=xy(i),ink=g.shield?lime:red
    line(c,[x,y,X(car.x),y],ink+'5e',12)
    ring(c,x,y,12+eta*8,ink,3)
    label(c,x,y-18,g.shield?'護':eta.toFixed(1)+'s',ink,16)
  }
  c.restore()
}
function fire(c,g,d,tail,cold=false){
  const t=g.t
  for(let i=tail.length-1;i>=0;i--){
    const node=tail[i],r=11-i*.7,x=X(node.x),y=Y(node.y)+sin(i*.7+t*12)*3
    oval(c,x,y,r*1.5,r*1.5,cold?'#553efe80':'#fc274868')
    oval(c,x,y,r,r,cold?'#4bb3ff':i<4?'#ff8c20':'#ff4734')
    oval(c,x,y,r*.54,r*.6,cold?'#bcf1ff':'#ffe674')
    if(i%2){
      c.fillStyle=cold?'#a0eeff':'#ffb150';c.fillRect(x+5*sin(i+t*6),y-10-12*(t*2+i*.7)%12,2,3)
    }
  }
  glow(c,X(d.x),Y(d.y),46,cold?'#267fff94':'#ff482778')
}
function person(c,m,t){
  const human=m.type==='guard'||m.type==='thug'
  const x=X(m.x),y=Y(m.y)
  const p=m.fly?1-m.fly/.45:m.wind?1-m.wind/(m.type==='guard'?.38:.34):0
  const action=m.fly?'fly':m.wind?'windup':m.stun?'hit':'run'
  const style=m.flyStyle
  const height=style==='upper'?62:style==='sweep'?10:37
  const lift=m.fly?min(height,max(10,y-106))*sin(p*PI):0
  let spin=p
  if(m.fly&&!reduced){
    if(style==='wheel')spin=p*2.7
    if(style==='sweep')spin=.6*min(1,p*2.8)
  }
  c.save()
  oval(c,x,y+11,human?17:23,5,'#070622a0')
  if(m.fly)c.globalAlpha=(1-p)**.55
  else if(m.flash&&round(m.flash*40)%2)c.globalAlpha=.38
  drawActor(c,{...m,x,y:y-lift,action,p:spin,t})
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
      // Sweep over only the land the player actually took on this board.
      const radius=end*1150
      for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
        const u=X(i),v=Y(j),dist=hypot(u-x,v-y)
        if(!g.owned(i,j)||dist>radius)continue
        const w=1-bound((radius-dist)/175,0,1)
        c.fillStyle='rgba(255,210,87,'+(.15+.55*w)+')'
        c.fillRect(u-21,v-17,42,34)
        if(w>.25){
          c.fillStyle='#fff1a0'
          c.fillRect(u-2,v-12+12*w,4,8)
        }
      }
      if(!reduced)for(let i=0;i<34;i++){
        const a=tau*i/34+end*.18,r=(60+23*(i%5))*end*2
        line(c,[x+cos(a)*r*.52,y+sin(a)*r*.52,x+cos(a)*r,y+sin(a)*r],i%2?'#ffe37b9f':'#fff5aa77',i%3+1)
      }
    }
    glow(c,x,y-20,80,lost?'#ff315f65':'#ffd44398')
  }else if(h.inv>1.19){action='hurt';p=(1.45-h.inv)/.26}
  c.save()
  oval(c,x,y+11,19,6,'#031024b0')
  c.strokeStyle=g.burst?gold:teal;c.lineWidth=2
  c.beginPath();c.ellipse(x,y+10,21,7,0,0,tau);c.stroke()
  if(h.inv&&end<0&&Math.floor(h.inv*12)%2)c.globalAlpha=.62
  if(g.boost){
    glow(c,x,y,29,'#1685ff99')
    for(let k=0;k<4;k++){
      const a=x+14*(k%2?1:-1),b=y-((g.t*90+k*5)%22)
      line(c,[a,b,a,b-9],'#6adfff',2)
    }
  }
  if(g.shield){
    c.strokeStyle=lime;c.lineWidth=2
    c.beginPath();c.ellipse(x,y+10,25,10,0,0,tau);c.stroke()
  }
  drawRin(c,{x,y:max(y+11,132),t:g.t+max(end,0),action,p,walk:h.walk,face:h.face})
  if(g.burst&&end<0){
    ring(c,x,y-12,35+3*sin(g.t*18),teal,2)
    label(c,x,max(y-55,92),g.burst.toFixed(1)+' s',teal)
  }else if(h.y>=1.5&&g.t<2.7&&end<0&&!g.trail.length&&!g.seals&&!h.inv&&!h.anim&&!g.combo){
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
    features(c,g)
    for(const lane of g.roads){
      const x=lane.dir>0?50:910,y=Y(lane.y)
      if(!g.active(lane)){
        label(c,x,y+5,'Ⅱ','#b7bacb',16)
        continue
      }
      const alert=lane.wait<1.4
      const color=alert&&sin(t*22)>0?'#fff':alert?red:lane.group?pink:gold
      for(let i=0;i<2;i++){
        const a=x+lane.dir*(i*6-4)
        line(c,[a-4*lane.dir,y-6,a+2*lane.dir,y,a-4*lane.dir,y+6],color,3)
      }
      if(alert)label(c,x,y-11,'!',red,18)
    }
    for(const e of g.effects)if(e.type==='tile'||e.type==='step')effect(c,e)
    trail(c,g)
    fire(c,g,g.dragon,g.tail)
    if(g.twin)fire(c,g,g.twin,g.iceTail,true)
    for(const m of [...g.cars,...g.men].sort((a,b)=>a.y-b.y)){
      c.save()
      if(m.v&&!g.active(m))c.globalAlpha=.18
      else if(m.v&&(m.x<.5||m.x>W-1.5||g.owned(m.x,m.y)||g.board[cell(m.x,m.y)]===3))c.globalAlpha=.38
      person(c,m,t);c.restore()
    }
    drawActor(c,{...g.dragon,type:'dragon',x:X(g.dragon.x),y:Y(g.dragon.y),t})
    if(g.twin)drawActor(c,{...g.twin,type:'dragon',ice:true,x:X(g.twin.x),y:Y(g.twin.y),t})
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

// Reuse the actual terrain and item painter for the district selector.
export function preview(canvas,g){
  const c=canvas.getContext('2d')
  canvas.width=480;canvas.height=210
  c.setTransform(.5,0,0,.5,0,-36.5)
  const paint=()=>{pave(c,g);features(c,g)}
  paint()
  if(!mural.complete)mural.addEventListener('load',paint,{once:true})
}
