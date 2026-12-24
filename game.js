// All gameplay coordinates are tile centers. Rendering never changes simulation state.
export const W=19,H=11, AREA=(W-2)*(H-2), STEP=1/120
export const stages=[
 {name:'紅灯夜市',goal:55,limit:80,speed:2.25,guards:[[12,7]],roads:[[3,1,3.4,6.3,1],[6,-1,2.6,6.7,2]]},
 {name:'九龍水門',goal:65,limit:80,speed:2.85,guards:[[5,4],[14,8]],roads:[[2,1,3.65,5.2,2],[5,-1,4,5,1],[8,1,3.15,5.8,2]]},
 {name:'天龍楼',goal:75,limit:90,speed:3.35,guards:[[3,3],[10,6],[15,9]],roads:[[2,-1,4.8,4.6,1],[4,1,3.1,5.8,2],[7,-1,4.35,4.65,1],[9,1,3.9,5.7,1]]}
]
export const cell=(x,y)=>Math.round(x)+W*Math.round(y)
export const bound=(x,l,r)=>Math.max(l,Math.min(r,x))
const {floor,abs,hypot,round,sign,PI}=Math
const down=(x,t)=>Math.max(0,x-t)
const U='#59fff1',Y='#ffdd72',R='#ff6687'
export function fill(board,head){
  // A four-connected flood from the dragon leaves the newly enclosed districts.
  const open=new Set([head])
  for(const i of open){
    for(const d of [1,-1,W,-W]){
      if(board[i+d]===0)open.add(i+d)
    }
  }
  const next=[]
  for(let i=0;i<board.length;i++)if(board[i]!==1&&!open.has(i))next.push(i)
  return next
}
export class City{
  constructor(stage=0,score=0,fx=()=>{}){
    this.stage=stage;this.cfg=stages[stage]
    this.fx=fx;this.score=this.base=score
    this.t=this.freeze=this.claimed=this.pending=this.stored=this.energy=this.burst=this.shake=this.streak=0
    this.status='play';this.reason='';this.hp=5;this.clock=this.cfg.limit
    this.board=new Uint8Array(W*H)
    for(let i=0;i<W*H;i++)this.board[i]=+(i<W||i>=W*(H-1)||i%W===0||i%W===W-1)
    this.rin={x:9,y:10,sx:9,sy:10,face:1,walk:0,action:'idle',move:0,inv:0,cd:0,anim:0}
    this.home=cell(9,10)
    this.trail=[];this.effects=[];this.tail=[];this.cars=[];this.men=[]
    this.dragon={x:stage===1?11:14,y:stage===2?5:3,vx:-.88,vy:.55,face:-1}
    this.cfg.guards.forEach(([x,y],i)=>this.man('guard',x,y,i%2?1:-1))
    this.man('thug',4,8,1);this.man('thug',10,2,-1)
    this.serial=2;this.spawn=2
    this.roads=this.cfg.roads.map(([y,dir,v,gap,kind],i)=>{
      const lane={y,dir,v,gap,kind,wait:gap*.78}
      this.vehicle(lane,dir>0?4+i:14-i)
      return lane
    })
    this.nextDir=null;this.nextAct=null
    this.combo=0;this.best=0;this.ko=0;this.seals=0
  }
  get percent(){return floor(100*this.claimed/AREA)}
  get multiplier(){return this.trail.length>=9?3:this.trail.length>=5?2:1}
  get guards(){return this.men.filter(m=>m.type==='guard'&&m.hp>0).length}
  owned(x,y){return this.board[cell(x,y)]===1}
  man(type,x,y,dir){
    this.men.push({type,x,y,face:dir,dir,hp:type==='guard'?4:1,age:0,cool:.62,
      flash:0,stun:0,shift:1.15,wind:0,fly:0})
  }
  vehicle(lane,x){
    this.cars.push({x,y:lane.y,face:lane.dir,type:lane.kind===1?'scooter':'cart',
      v:lane.dir*lane.v,r:lane.kind===1?.69:.89,dead:false})
  }
  event(type,x,y,color=U,text='',life=.4,dir=1){
    this.effects.push({type,x,y,color,text,life,ttl:life,dir})
  }
  say(x,y,text,color=Y){this.event('text',bound(x,1.2,W-2.2),bound(y,1.3,H-1),color,text,.78)}
  charge(n){
    const e=this.energy
    this.energy=Math.min(100,e+n)
    if(e<100&&this.energy>=100){this.fx('ready');this.say(this.rin.x,this.rin.y,'奥義 解禁',U)}
  }
  lose(why){
    if(this.status!=='play')return
    this.status='lose';this.reason=why;this.fx('lose')
  }
  hurt(why){
    const h=this.rin
    if(this.status!=='play'||h.inv||this.burst||!this.trail.length)return
    this.hp--;this.reason=why
    this.fx('hurt');this.freeze=.085;this.shake=.27
    this.event('break',h.x,h.y,R)
    for(const i of this.trail){
      this.board[i]=0
      this.event('snap',i%W,floor(i/W),R,'',.34)
    }
    this.trail.length=0;this.pending=this.stored=this.combo=this.streak=0
    h.move=h.anim=h.cd=0;h.inv=1.45;h.action='idle'
    this.nextDir=this.nextAct=null
    if(!this.hp){this.lose(why);return}
    h.sx=h.x=this.home%W;h.sy=h.y=floor(this.home/W)
    this.say(h.x,h.y,why,R)
  }
  freeTile(actor){
    let best=-1,dist=Infinity
    this.board.forEach((v,i)=>{
      if(v!==0)return
      const d=hypot(i%W-actor.x,floor(i/W)-actor.y)
      if(d<dist){best=i;dist=d}
    })
    if(best<0)return false
    actor.x=best%W;actor.y=floor(best/W)
    return true
  }
  bank(){
    const d=this.dragon
    // A time stop can leave the dragon on a drawn tile. Pick a real flood seed.
    const free=this.board[cell(d.x,d.y)]===0||this.freeTile(d)
    const newly=free?fill(this.board,cell(d.x,d.y)):this.trail.slice()
    const n=newly.length,mult=this.multiplier
    for(const i of newly){
      this.board[i]=1
      this.event('tile',i%W,floor(i/W),mult>1?Y:U,'',.24+.025*(i%7))
    }
    this.claimed+=n;this.seals++
    let caught=0
    for(const e of this.men){
      if(e.hp>0&&this.owned(e.x,e.y)){
        if(e.type==='guard'&&e.hp>2&&this.freeTile(e)){
          e.hp-=2;e.stun=1.1;e.wind=0;e.flash=.15
          this.say(e.x,e.y,'門番 −2',Y)
          this.pending+=280
          continue
        }
        this.pending+=e.type==='guard'?700:180
        this.drop(e,0);caught++
      }
    }
    const points=mult*(n*30+this.pending)
    this.score+=points
    this.trail.length=0
    const h=this.rin
    this.charge(this.stored+Math.ceil(1.1*n)+mult*4+5*caught)
    this.pending=this.stored=0
    this.fx(mult===3||n>=25?'big':'seal')
    this.event('seal',h.x,h.y,mult>1?Y:U,'',.56)
    this.say(h.x,h.y,(mult>1?'×'+mult+'  ':'')+'+'+points,mult>1?Y:U)
    this.banked={n,mult,points,caught,until:this.t+1.5}
    this.freeze=n>=18?.095:.04
    this.checkClear()
  }
  checkClear(){
    if(this.status==='play'&&this.percent>=this.cfg.goal&&!this.guards&&!this.trail.length){
      this.status=this.stage===stages.length-1?'win':'clear'
      this.bonus=100*this.hp+floor(this.clock)*20
      this.score+=this.bonus
      this.fx(this.status)
    }
  }
  move(dx,dy){
    const h=this.rin
    if(h.move||(!dx&&!dy)||h.cd>.36||h.inv>1.19)return
    if(dx)h.face=sign(dx)
    const x=h.x+dx,y=h.y+dy,i=cell(x,y)
    if(x<0||x>=W||y<0||y>=H)return
    if(this.board[i]===2&&i!==this.trail.at(-2))return
    h.sx=h.x;h.sy=h.y;h.tx=x;h.ty=y
    h.duration=this.board[i]===1?.115:.145
    h.move=h.duration;this.fx('step')
  }
  arrive(){
    const h=this.rin,i=cell(h.tx,h.ty)
    h.x=h.tx;h.y=h.ty
    if(this.board[i]===1){
      if(this.trail.length)this.bank()
      this.home=i
    }else if(this.board[i]===2){
      this.board[this.trail.pop()]=0
    }else{
      this.board[i]=2;this.trail.push(i)
      this.event('step',h.x,h.y,Y,'',.21)
      if([5,9].includes(this.trail.length))this.say(h.x,h.y,'×'+this.multiplier,Y)
    }
  }
  drop(e,direction){
    e.hp=0;e.wind=0;e.flash=0;e.fly=.45;e.dir=direction
    this.ko++
    this.event('hit',e.x,e.y,Y)
  }
  hit(e,kind,dir){
    if(e.hp<=0)return
    const punch=kind==='punch',kick=kind==='kick'
    const guard=e.type==='guard'
    const power=punch?2:kick?1:4
    e.hp=Math.max(0,e.hp-power)
    this.streak=2.1;this.combo++;this.best=Math.max(this.best,this.combo)
    this.event('hit',e.x,e.y,punch?Y:U)
    if(!e.hp){
      this.drop(e,kick?dir:0)
      this.fx(kick?'launch':'hit')
      this.say(e.x,e.y,guard?'門番 撃破':kick?'吹飛！':'会心！',guard?Y:U)
    }else{
      e.flash=.12;e.stun=punch?.39:.67;e.wind=0;e.cool=.45
      this.fx('hit')
    }
    if(this.trail.length){
      this.pending+=(guard&&!e.hp?650:0)+(punch?240:90)
      this.stored+=punch?16:6
    }else if(kind==='burst'){
      this.score+=guard?650:90
    }
    this.freeze=punch?.034:.058;this.shake=.115
  }
  strike(kind){
    const h=this.rin
    if(kind==='burst'){
      if(this.energy<100)return
      this.energy=0;this.burst=2.8;this.shake=.28
      this.event('wave',h.x,h.y,U,'',.66)
      for(const e of this.men)if(hypot(e.x-h.x,e.y-h.y)<3.55)this.hit(e,kind,h.face)
      for(const c of this.cars)if(hypot(c.x-h.x,c.y-h.y)<3.55)this.smash(c)
      this.fx('burst')
      this.checkClear()
      return
    }
    if(h.cd>0||h.inv>1.19)return
    const kick=kind==='kick',reach=kick?1.78:1.16
    h.cd=kick?.49:.224;h.anim=h.length=kick?.38:.21
    h.action=kind;h.contact=false
    let best=reach+.38
    for(const e of this.men){
      if(e.hp<=0||abs(e.y-h.y)>.89)continue
      const d=abs(e.x-h.x)
      if(d<best){best=d;h.face=sign(e.x-h.x)||h.face}
    }
    this.fx(kind)
  }
  contact(){
    const h=this.rin,kick=h.action==='kick'
    h.contact=true
    this.event(kick?'kick':'punch',h.x,h.y,kick?U:Y,'',kick?.18:.12,h.face)
    let front=false
    const targets=[...this.men].sort((a,b)=>abs(a.x-h.x)-abs(b.x-h.x))
    for(const e of targets){
      if(e.hp<=0||abs(e.y-h.y)>.89)continue
      const dist=(e.x-h.x)*h.face
      if(dist<-.45||dist>(kick?1.85:1.27))continue
      if(!kick&&front)continue
      this.hit(e,h.action,h.face);front=true
    }
    this.checkClear()
  }
  smash(c){
    if(c.dead)return
    c.dead=true;this.fx('shatter');this.shake=.165
    this.event('break',c.x,c.y,Y)
    if(this.trail.length){this.pending+=320;this.stored+=10}
  }
  updateMen(dt){
    const h=this.rin
    for(const e of this.men){
      e.age+=dt
      const guard=e.type==='guard'
      if(e.fly){
        e.fly=down(e.fly,dt)
        e.x+=dt*e.dir*12
        if(e.dir){
          for(const c of this.cars)if(abs(c.x-e.x)<1.03&&abs(c.y-e.y)<.65)this.smash(c)
          for(const m of this.men)if(m.hp>0&&hypot(e.x-m.x,e.y-m.y)<.73)this.hit(m,'launch',e.dir)
        }
        continue
      }
      if(!e.hp||this.burst)continue
      for(const k of ['cool','flash','stun'])e[k]=down(e[k],dt)
      if(e.stun)continue
      const dx=h.x-e.x,dy=h.y-e.y,d=hypot(dx,dy)
      if(e.wind){
        e.wind=down(e.wind,dt)
        if(!e.wind){
          this.event('slash',e.x,e.y,R,'',.2,e.face)
          if(abs(dx)<(guard?1.46:1.16)&&abs(dy)<.81)this.hurt(guard?'門番の一撃':'拳士の一撃')
          e.cool=guard?1.14:.82
        }
        continue
      }
      if(this.trail.length&&abs(dx)<(guard?1.16:.94)&&abs(dy)<.76&&!e.cool){
        e.wind=guard?.38:.34;e.face=sign(dx)||e.face;this.fx('danger')
        continue
      }
      const seeks=this.trail.length&&d<(guard?4.8:6.5)
      const speed=(guard?1.17:1.62)+.16*this.stage
      if(seeks&&abs(dx)>.15)e.dir=sign(dx)
      e.face=e.dir
      const ny=e.y+sign(dy)*speed*dt
      if(seeks&&abs(dy)>.38&&abs(dx)<1.6&&!this.owned(e.x,ny)){
        e.y=ny
      }else{
        const xx=e.x+dt*speed*e.dir
        if(!this.owned(xx,e.y))e.x=xx
        else e.dir*=-1
      }
    }
    this.men=this.men.filter(m=>m.hp>0||m.fly>0)
    this.spawn-=dt
    if(this.spawn<=0&&this.men.length<4+this.stage){
      this.spawn=3.2-this.stage*.35
      let i
      for(let k=0;k<AREA;k++){
        i=(++this.serial*47)%(W*H)
        if(this.board[i]===0&&hypot(i%W-h.x,floor(i/W)-h.y)>4){
          this.man('thug',i%W,floor(i/W),i%2?1:-1)
          this.event('summon',i%W,floor(i/W),R,'',.5)
          break
        }
      }
    }
  }
  traffic(dt){
    for(const lane of this.roads){
      lane.wait-=dt
      if(lane.wait<=0){
        this.vehicle(lane,lane.dir>0?-1:W)
        lane.wait=lane.gap
      }
    }
    const h=this.rin
    this.cars=this.cars.filter(c=>{
      if(c.dead)return false
      c.x+=c.v*dt
      if(abs(c.y-h.y)<.47&&abs(c.x-h.x)<c.r)this.hurt(c.type==='cart'?'屋台に衝突':'バイクに衝突')
      return c.x>-1.5&&c.x<W+.5
    })
  }
  spirit(dt){
    const d=this.dragon,h=this.rin
    if(this.tail.length===0||this.t-this.tail[0].t>.048){
      this.tail.unshift({x:d.x,y:d.y,t:this.t});this.tail.length=Math.min(13,this.tail.length)
    }
    for(const axis of ['x','y']){
      const v=axis==='x'?'vx':'vy'
      const speed=this.cfg.speed*(1+.28*this.claimed/AREA)
      const next=d[axis]+dt*speed*d[v]
      const square=axis==='x'?cell(next,d.y):cell(d.x,next)
      if(this.board[square]===2){
        if(!this.burst&&!h.inv)this.hurt('炎龍が線を切った')
        d[v]*=-1
      }else if(this.board[square]===1)d[v]*=-1
      else d[axis]=next
    }
    d.face=sign(d.vx)
    if(hypot(d.x-h.x,d.y-h.y)<.65&&!this.owned(h.x,h.y))this.hurt('炎龍に接触')
  }
  tick(dt,keys={}){
    if(this.status!=='play')return
    if(keys.tap)this.nextDir=keys.tap
    if(keys.act)this.nextAct={button:keys.act,until:this.t+.18}
    if(this.freeze>0){this.freeze=down(this.freeze,dt);return}
    const h=this.rin
    this.t+=dt
    this.clock=down(this.clock,dt)
    if(!this.clock){this.lose('時間切れ');return}
    this.shake=down(this.shake,dt)
    this.streak=down(this.streak,dt)
    if(!this.streak)this.combo=0
    this.effects=this.effects.filter(e=>(e.ttl-=dt)>0)
    this.burst=down(this.burst,dt)
    for(const key of ['inv','anim','cd'])h[key]=down(h[key],dt)
    if(h.anim>0&&!h.contact&&h.anim<h.length*.71)this.contact()
    if(!h.anim)h.action='idle'
    if(this.nextAct?.until<this.t)this.nextAct=null
    const attack=this.nextAct?.button||keys.held
    if(attack&&(!h.cd||attack==='burst')){this.strike(attack);this.nextAct=null}
    if(this.status!=='play')return
    if(h.move){
      h.move=down(h.move,dt)
      const f=1-h.move/h.duration
      h.x=h.sx+(h.tx-h.sx)*f;h.y=h.sy+(h.ty-h.sy)*f
      h.walk+=dt*22
      if(!h.move)this.arrive()
    }
    if(this.status!=='play')return
    if(!h.move&&h.cd<=.36){
      const dir=this.nextDir||keys.dir
      if(dir)this.move(...dir)
      this.nextDir=null
    }
    if(!this.burst){
      this.traffic(dt)
      if(this.status!=='play')return
      this.spirit(dt)
    }
    if(this.status==='play'){this.updateMen(dt);this.checkClear()}
  }
}
