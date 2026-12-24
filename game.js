import {arts,branch,canLink,LINK_WINDOW} from './arts.js?v=4'
// All gameplay coordinates are tile centers. Rendering never changes simulation state.
export const W=19,H=11, AREA=(W-2)*(H-2), STEP=1/120
// Each row specifies inclusive horizontal spans of contestable land.
// A one-cell path wraps these spans, including the inside of courtyards.
const islands=[1,6,12,17],wide=[1,17],towers=[2,5,8,10,13,16]
export const stages=[
 {name:'紅灯夜市',goal:55,limit:80,speed:2.25,guards:[[12,7]],roads:[[3,1,3.4,6.3,1],[6,-1,2.6,6.7,2]],
  motif:'夜市',hint:'車と炎龍が線を切る。青緑に戻って確定！'},
 {name:'九龍水門',goal:65,limit:80,speed:2.85,guards:[[5,4],[14,8]],roads:[[2,1,3.65,5.2,2],[5,-1,4,5,1],[8,1,3.15,5.8,2]],
  motif:'三車線',hint:'車を先に通せ。蹴り飛ばした敵で車を壊せる'},
 {name:'天龍楼',goal:75,limit:90,speed:3.35,guards:[[3,3],[10,6],[15,9]],roads:[[2,-1,4.8,4.6,1],[4,1,3.1,5.8,2],[7,-1,4.35,4.65,1],[9,1,3.9,5.7,1]],
  motif:'四車線',hint:'奥義で車も炎龍も止めて一気に囲め'},
 {name:'翠玉庭',goal:66,limit:85,speed:2.95,guards:[[5,5],[14,6]],roads:[[3,1,3.65,5.3,1],[5,-1,3.05,6.5,2],[7,1,4,5.7,1]],
  rows:[[6,12],[4,14],[2,16],wide,wide,wide,[2,16],[4,14],[6,12]],dragon:[12,4],
  jade:[[8,9],[13,3],[4,6]],motif:'護符',hint:'緑の護符を囲め。車の線切りを一度防ぐ'},
 {name:'雷光港',goal:70,limit:85,speed:3.2,guards:[[6,2],[12,8],[9,5]],roads:[[2,1,4.65,4.9,1],[5,-1,3.8,5.9,2],[8,1,4.25,5.35,1]],
  rows:[wide,[2,16],[4,14],[6,12],[7,11],[6,12],[4,14],[2,16],wide],dragon:[11,2],
  boost:[[9,9],[8,6],[10,4],[5,1],[14,9]],motif:'加速',hint:'青い稲妻を踏むと1.3秒加速。狭い中央を抜けろ'},
 {name:'双月橋',goal:72,limit:90,speed:3.3,guards:[[3,4],[13,7],[15,2]],roads:[[2,-1,4.35,5.2,1],[5,1,3.25,5.9,2],[8,-1,4.15,5.2,1]],
  rows:[islands,islands,islands,wide,wide,wide,islands,islands,islands],start:[4,10],dragon:[15,5],twin:[3,3],
  warp:[[6,10],[12,0]],jade:[[2,7],[16,3]],motif:'転移',hint:'外周の紫の月を踏め。反対の島へ瞬間移動'},
 {name:'鳳凰宮',goal:75,limit:90,speed:3.6,guards:[[7,2],[3,5],[14,6],[11,8]],
  roads:[[2,1,4.2,5.3,1],[4,-1,3.95,5.1,2],[6,1,4.4,5.2,1],[8,-1,3.65,5.5,2]],
  rows:[[6,12],[6,12],[6,12],wide,wide,wide,[6,12],[6,12],[6,12]],dragon:[15,4],twin:[3,6],
  pads:[[7,10],[11,0],[0,5],[18,5]],motif:'信号',hint:'信号を踏んで通行車線を交代。消灯中は安全'},
 {name:'無極城',goal:80,limit:100,speed:3.8,guards:[[4,3],[8,6],[13,2],[15,8]],
  roads:[[2,-1,4.6,4.7,1],[4,1,3.85,5.3,2],[6,-1,4.5,4.6,1],[8,1,4.2,5,1]],
  rows:[towers,[2,16],wide,[1,4,8,10,14,17],[1,4,8,10,14,17],[1,4,8,10,14,17],wide,[2,16],[4,14]],dragon:[16,5],twin:[2,3],
  pads:[[10,10],[8,0]],warp:[[0,5],[18,5]],boost:[[9,7],[9,3],[3,5],[15,5]],jade:[[7,8],[11,2]],
  motif:'決戦',hint:'信号・護符・稲妻・転移を使い、城を落とせ'}
]
export const cell=(x,y)=>Math.round(x)+W*Math.round(y)
export const bound=(x,l,r)=>Math.max(l,Math.min(r,x))
const {floor,abs,hypot,round,sign,PI}=Math
const down=(x,t)=>Math.max(0,x-t)
const U='#59fff1',Y='#ffdd72',R='#ff6687'
export function layout(cfg){
  const board=new Uint8Array(W*H).fill(3)
  for(let y=1;y<H-1;y++){
    const row=cfg.rows?.[y-1]||wide
    for(let k=0;k<row.length;k+=2)for(let x=row[k];x<=row[k+1];x++){
      board[cell(x,y)]=0
      for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
        const i=cell(x+dx,y+dy)
        if(board[i]===3)board[i]=1
      }
    }
  }
  return board
}
export function fill(board,head,secondHead){
  // Only regions cut off from EVERY dragon become safe.
  const open=new Set([head])
  if(secondHead!=null)open.add(secondHead)
  for(const i of open){
    for(const d of [1,-1,W,-W]){
      if(board[i+d]===0)open.add(i+d)
    }
  }
  const next=[]
  for(let i=0;i<board.length;i++)if((board[i]===0||board[i]===2)&&!open.has(i))next.push(i)
  return next
}
export class City{
  constructor(stage=0,score=0,fx=()=>{}){
    this.stage=stage;this.cfg=stages[stage]
    this.fx=fx;this.score=this.base=score
    this.t=this.freeze=this.claimed=this.pending=this.stored=this.energy=this.burst=this.shake=this.streak=0
    this.status='play';this.reason='';this.hp=5;this.clock=this.cfg.limit
    this.board=layout(this.cfg)
    this.area=this.board.filter(v=>v===0).length
    this.shield=this.signal=this.boost=0
    this.notice=null
    const [x,y]=this.cfg.start||[9,10]
    this.rin={x,y,sx:x,sy:y,face:1,walk:0,action:'idle',move:0,inv:0,cd:0,anim:0}
    this.home=cell(x,y)
    this.trail=[];this.effects=[];this.tail=[];this.cars=[];this.men=[]
    const [dx,dy]=this.cfg.dragon||[stage===1?11:14,stage===2?5:3]
    this.dragon={x:dx,y:dy,vx:-.88,vy:.55,face:-1}
    this.iceTail=[]
    if(this.cfg.twin){
      const [x,y]=this.cfg.twin
      this.twin={x,y,vx:.72,vy:-.63,face:1}
    }
    this.cfg.guards.forEach(([x,y],i)=>this.man('guard',x,y,i%2?1:-1))
    for(const [x,y,dir] of [[4,8,1],[10,2,-1]]){
      const pos={x,y}
      if(this.freeTile(pos))this.man('thug',pos.x,pos.y,dir)
    }
    this.serial=2;this.spawn=2
    this.roads=this.cfg.roads.map(([y,dir,v,gap,kind],i)=>{
      const lane={y,dir,v,gap,kind,wait:gap*.78,group:this.cfg.pads?i%2:null}
      this.vehicle(lane,dir>0?4+i:14-i)
      return lane
    })
    this.nextDir=null;this.commands=[];this.form=null
    this.combo=0;this.best=0;this.ko=0;this.seals=0
  }
  get percent(){return floor(100*this.claimed/this.area)}
  active(lane){return lane.group==null||lane.group===this.signal}
  noticeFor(text){this.notice={text,until:this.t+1.45}}
  // Predict only the nearest live crossing. The same car width drives the hit test.
  crossing(){
    if(!this.trail.length||this.burst||this.rin.inv)return null
    let first=null
    for(const c of this.cars){
      if(!this.active(c)||c.dead||!c.v)continue
      for(const i of this.trail){
        if(floor(i/W)!==c.y)continue
        const distance=(i%W-c.x)*sign(c.v)-c.r
        if(distance<0)continue
        const eta=distance/abs(c.v)
        if(eta<=1.15&&(!first||eta<first.eta))first={i,eta,c}
      }
    }
    return first
  }
  get multiplier(){return this.trail.length>=9?3:this.trail.length>=5?2:1}
  get guards(){return this.men.filter(m=>m.type==='guard'&&m.hp>0).length}
  owned(x,y){return this.board[cell(x,y)]===1}
  man(type,x,y,dir){
    this.men.push({type,x,y,face:dir,dir,hp:type==='guard'?4:1,age:0,cool:.62,
      flash:0,stun:0,shift:1.15,wind:0,fly:0})
  }
  vehicle(lane,x){
    this.cars.push({x,y:lane.y,group:lane.group,face:lane.dir,type:lane.kind===1?'scooter':'cart',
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
    this.nextDir=this.form=null;this.commands.length=0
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
    const twin=this.twin
    if(free&&twin&&this.board[cell(twin.x,twin.y)]!==0)this.freeTile(twin)
    const newly=free?fill(this.board,cell(d.x,d.y),twin&&cell(twin.x,twin.y)):this.trail.slice()
    const n=newly.length,mult=this.multiplier
    for(const i of newly){
      this.board[i]=1
      this.event('tile',i%W,floor(i/W),mult>1?Y:U,'',.24+.025*(i%7))
    }
    this.claimed+=n;this.seals++
    for(const [x,y] of this.cfg.jade||[]){
      if(!newly.includes(cell(x,y)))continue
      this.shield++;this.fx('charm')
      this.event('seal',x,y,'#94ff6e','',.62)
      this.noticeFor('護符獲得　車の線切りを防ぐ　残り '+this.shield)
    }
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
  // Punches allow continuous movement. A kick plants the support foot.
  get planted(){return this.rin.cd>.36&&this.rin.action!=='upper'}
  move(dx,dy){
    const h=this.rin
    if(h.move||(!dx&&!dy)||this.planted||h.inv>1.19)return
    if(dx&&!h.anim)h.face=sign(dx)
    const x=h.x+dx,y=h.y+dy,i=cell(x,y)
    if(x<0||x>=W||y<0||y>=H)return
    if(this.board[i]===3||(this.board[i]===2&&i!==this.trail.at(-2)))return
    h.sx=h.x;h.sy=h.y;h.tx=x;h.ty=y
    h.duration=this.board[i]===1?.115:.145
    if(this.boost)h.duration*=.61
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
    if(this.status!=='play')return
    const here=([x,y])=>cell(x,y)===i
    if(this.cfg.boost?.some(here)){
      this.boost=1.3;this.fx('boost');this.event('seal',h.x,h.y,'#64caff','',.38)
    }
    if(this.cfg.pads?.some(here)){
      this.signal^=1;this.fx('switch')
      this.event('wave',h.x,h.y,this.signal?'#ff82cd':Y,'',.38)
      this.noticeFor(this.signal?'桃の車線が通行中　黄は停止':'黄の車線が通行中　桃は停止')
    }
    const gate=this.cfg.warp?.findIndex(here)??-1
    if(gate>=0){
      const [x,y]=this.cfg.warp[1-gate]
      this.fx('warp')
      this.event('seal',h.x,h.y,'#df88ff','',.6)
      this.event('seal',x,y,'#df88ff','',.6)
      h.sx=h.x=x;h.sy=h.y=y;this.home=cell(x,y)
      this.noticeFor('月門を抜けた')
    }
  }
  drop(e,direction,style){
    e.flyStyle=style
    e.hp=0;e.wind=0;e.flash=0;e.fly=.45;e.dir=direction
    this.ko++
    this.event('hit',e.x,e.y,arts[style]?.color||Y)
  }
  hit(e,kind,dir){
    if(e.hp<=0)return
    const art=arts[kind]
    const guard=e.type==='guard'
    const power=art?.damage??4
    e.hp=Math.max(0,e.hp-power)
    this.streak=2.1;this.combo++;this.best=Math.max(this.best,this.combo)
    if(e.hp)this.event('hit',e.x,e.y,art?.color||U)
    const impact=art?.keys.length>1?kind+'Hit':null
    if(!e.hp){
      this.drop(e,art?.launch?dir:0,kind)
      this.fx(impact||(art?.launch?'launch':'hit'))
      this.say(e.x,e.y,guard?'門番 撃破':art?.launch?'吹飛！':'会心！',guard?Y:U)
    }else{
      e.flash=.12;e.stun=art?.stun??.67;e.wind=0;e.cool=.45
      this.fx(impact||'hit')
    }
    if(this.trail.length){
      this.pending+=(guard&&!e.hp?650:0)+(art?.points??90)
      this.stored+=(art?.qi??6)
    }else if(kind==='burst'){
      this.score+=guard?650:90
    }
    this.freeze=art?.stop??.058;this.shake=art?.keys.length===3 ? .18 : .115
  }
  strike(kind){
    const h=this.rin
    if(kind==='burst'){
      if(this.energy<100)return
      this.form=null;this.commands.length=0
      h.anim=h.cd=0;h.action='idle'
      this.energy=0;this.burst=2.8;this.shake=.28
      this.event('wave',h.x,h.y,U,'',.66)
      for(const e of this.men)if(hypot(e.x-h.x,e.y-h.y)<3.55)this.hit(e,kind,h.face)
      for(const c of this.cars)if(hypot(c.x-h.x,c.y-h.y)<3.55)this.smash(c)
      this.fx('burst')
      this.checkClear()
      return
    }
    if(h.cd>0||h.inv>1.19)return
    const prev=this.form
    const follow=prev&&this.t<=prev.until&&canLink(prev.keys)
    const action=branch(follow?prev.keys:'',kind),art=arts[action]
    this.form={action,keys:art.keys,until:this.t+(canLink(art.keys)?LINK_WINDOW:.72),
      hits:follow?prev.hits:0}
    h.cd=art.cd;h.anim=h.length=art.length
    h.action=action;h.contact=false
    let best=art.reach+.27
    for(const e of this.men){
      if(e.hp<=0||abs(e.y-h.y)>.89)continue
      const d=abs(e.x-h.x)
      if(d<best){best=d;h.face=sign(e.x-h.x)||h.face}
    }
    this.fx(action)
  }
  // Store edges, not held buttons. Time stops during hit-stop, so a fast
  // P,P,K stays in order even if all three arrive between two renders.
  buffer(button){
    if(button==='burst'){
      if(this.energy===100)this.commands=[{button,until:this.t+.18}]
      return
    }
    if(button!=='punch'&&button!=='kick')return
    if(this.commands[0]?.button==='burst')return
    let keys=this.form&&this.t<=this.form.until?this.form.keys:''
    if(!canLink(keys)){
      if(this.rin.cd>.18)return
      keys=''
    }
    for(const prev of this.commands){
      keys=arts[branch(keys,prev.button)].keys
      if(!canLink(keys))return
    }
    this.commands.push({button,until:this.t+.25+this.commands.length*.25})
  }
  contact(){
    const h=this.rin,art=arts[h.action]
    h.contact=true
    this.event(h.action,h.x,h.y,art.color,'',art.trail,h.face)
    const targets=[...this.men].sort((a,b)=>abs(a.x-h.x)-abs(b.x-h.x))
    for(const e of targets){
      if(e.hp<=0||abs(e.y-h.y)>.89)continue
      const dist=(e.x-h.x)*h.face
      if(dist<-.45||dist>art.reach)continue
      this.hit(e,h.action,h.face)
      this.form.hits++
      if(!art.multi)break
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
      const speed=(guard?1.17:1.62)+.16*Math.min(this.stage,3)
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
    if(this.spawn<=0&&this.men.length<4+Math.min(this.stage,3)){
      this.spawn=3.2-Math.min(this.stage,3)*.35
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
      if(!this.active(lane))continue
      lane.wait-=dt
      if(lane.wait<=0){
        this.vehicle(lane,lane.dir>0?-1:W)
        lane.wait=lane.gap
      }
    }
    const h=this.rin
    this.cars=this.cars.filter(c=>{
      if(c.dead)return false
      if(!this.active(c))return true
      c.x+=c.v*dt
      const name=c.type==='cart'?'屋台':'バイク'
      if(abs(c.y-h.y)<.47&&abs(c.x-h.x)<c.r)this.hurt(name+'に衝突')
      else if(!this.burst&&!h.inv&&this.trail.length){
        // 120 Hz integration, maximum vehicle travel is 0.04 tiles per step.
        const i=this.trail.find(i=>floor(i/W)===c.y&&abs(i%W-c.x)<c.r)
        if(i!==undefined){
          if(this.shield){
            this.shield--;this.smash(c);this.fx('charm')
            this.event('seal',i%W,c.y,'#94ff6e','',.48)
            this.noticeFor('護符で車を破壊！　残り '+this.shield)
            return false
          }
          this.event('break',i%W,c.y,R,'',.48)
          this.fx('cut');this.hurt(name+'が線を切った')
        }
      }
      return c.x>-1.5&&c.x<W+.5
    })
  }
  spirit(dt,d=this.dragon,tail=this.tail){
    const h=this.rin,name=d===this.dragon?'炎龍':'氷龍'
    if(tail.length===0||this.t-tail[0].t>.048){
      tail.unshift({x:d.x,y:d.y,t:this.t});tail.length=Math.min(13,tail.length)
    }
    for(const axis of ['x','y']){
      const v=axis==='x'?'vx':'vy'
      const speed=this.cfg.speed*(1+.28*this.claimed/this.area)
      const next=d[axis]+dt*speed*d[v]
      const square=axis==='x'?cell(next,d.y):cell(d.x,next)
      if(this.board[square]===2){
        if(!this.burst&&!h.inv)this.hurt(name+'が線を切った')
        d[v]*=-1
      }else if(this.board[square]===1)d[v]*=-1
      else d[axis]=next
    }
    d.face=sign(d.vx)
    if(hypot(d.x-h.x,d.y-h.y)<.65&&!this.owned(h.x,h.y))this.hurt(name+'に接触')
  }
  tick(dt,keys={}){
    if(this.status!=='play')return
    if(keys.tap)this.nextDir=keys.tap
    if(Array.isArray(keys.act)){for(const button of keys.act)this.buffer(button)}
    else if(keys.act)this.buffer(keys.act)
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
    this.boost=down(this.boost,dt)
    for(const key of ['inv','anim','cd'])h[key]=down(h[key],dt)
    if(h.anim>0&&!h.contact&&1-h.anim/h.length>=arts[h.action].contact)this.contact()
    if(!h.anim){
      h.action='idle'
      if(h.move&&h.tx!==h.sx)h.face=sign(h.tx-h.sx)
    }
    if(this.status!=='play')return
    if(this.form?.until<this.t)this.form=null
    while(this.commands[0]?.until<this.t)this.commands.shift()
    const attack=this.commands[0]?.button||keys.held
    if(attack&&(!h.cd||attack==='burst')){
      this.commands.shift()
      this.strike(attack)
    }
    if(this.status!=='play')return
    if(h.move){
      h.move=down(h.move,dt)
      const f=1-h.move/h.duration
      h.x=h.sx+(h.tx-h.sx)*f;h.y=h.sy+(h.ty-h.sy)*f
      h.walk+=dt*22
      if(!h.move)this.arrive()
    }
    if(this.status!=='play')return
    if(!h.move&&!this.planted){
      const dir=this.nextDir||keys.dir
      if(dir)this.move(...dir)
      this.nextDir=null
    }
    if(!this.burst){
      this.traffic(dt)
      if(this.status!=='play')return
      this.spirit(dt)
      if(this.twin&&this.status==='play')this.spirit(dt,this.twin,this.iceTail)
    }
    if(this.status==='play'){this.updateMen(dt);this.checkClear()}
  }
}
