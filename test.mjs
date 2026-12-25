import test from 'node:test'
import assert from 'node:assert/strict'
import {City,fill,STEP,W,H,AREA,cell,stages} from './game.js'
import {beats,tally} from './beats.js'
import {readStick} from './pad.js'

const dirs={U:[0,-1],R:[1,0],D:[0,1],L:[-1,0]}
function frames(g,n,keys={}){
  for(let i=0;i<n;i++)g.tick(STEP,keys)
}
// Wait for an individual tap to settle without skipping any simulation steps.
function step(g,key,held){
  g.tick(STEP,{tap:dirs[key],held})
  let n=0
  while(g.status==='play'&&(g.nextDir||g.rin.move||g.freeze||g.rin.inv>1.19)){
    assert.ok(++n<120,'movement failed to settle')
    g.tick(STEP,{held})
  }
}
function walk(g,path,held){
  for(const key of path)step(g,key,held)
}
function training(stage=0){
  const g=new City(stage)
  g.men=[];g.cars=[];g.roads=[];g.spawn=Infinity
  g.dragon.vx=g.dragon.vy=0
  if(g.twin)g.twin.vx=g.twin.vy=0
  g.sounds=[];g.fx=k=>g.sounds.push(k)
  return g
}
function checkBoard(g){
  const counts=[0,0,0,0]
  for(const tile of g.board)counts[tile]++
  assert.equal(counts[1],W*H-counts[3]-g.area+g.claimed)
  assert.equal(counts[2],g.trail.length)
  assert.equal(counts[0],g.area-g.claimed-g.trail.length)
  assert.equal(g.percent,Math.floor(100*g.claimed/g.area))
  assert.ok(g.trail.every(i=>g.board[i]===2))
  assert.equal(new Set(g.trail).size,g.trail.length)
  assert.ok(g.rin.x>=0&&g.rin.x<W&&g.rin.y>=0&&g.rin.y<H)
  assert.notEqual(g.board[cell(g.rin.x,g.rin.y)],3)
  assert.ok(g.energy>=0&&g.energy<=100)
}

test('stick starts outside the dead zone and stops near the centre',()=>{
  assert.equal(readStick(.1,-.1).key,null)
  assert.equal(readStick(0,-.2).key,'up')
  assert.equal(readStick(0,-.17,'up').key,'up')
  assert.equal(readStick(0,-.1,'up').key,null)
  assert.deepEqual(readStick(0,0,'left'),{key:null,x:0,y:0})
})

test('stick keeps one axis through small diagonal changes and clamps thumb travel',()=>{
  assert.equal(readStick(.6,.55,'down').key,'down')
  assert.equal(readStick(.6,.4,'down').key,'right')
  assert.equal(readStick(.55,-.6,'right').key,'right')
  assert.equal(readStick(.4,-.6,'right').key,'up')
  assert.equal(readStick(-.25,0,'right').key,'left')
  const {key,x,y}=readStick(-4,3)
  assert.equal(key,'left')
  assert.equal(Math.hypot(x,y),.5)
  assert.ok(Math.abs(3*x+4*y)<1e-10)
})

test('a cut keeps only the region connected to the dragon open',()=>{
  const {board}=new City()
  for(let y=1;y<H-1;y++)board[cell(4,y)]=2
  const a=fill(board,cell(15,2)),b=fill(board,cell(2,3))
  assert.equal(a.length,4*(H-2))
  assert.equal(b.length,(W-1-4)*(H-2))
  assert.ok(a.every(i=>i%W<=4))
  assert.ok(b.every(i=>i%W>=4))
  assert.equal(new Set([...a,...b]).size,AREA)
})

test('new districts have distinct outlines, connected unclaimed land and unreachable void tiles',()=>{
  const shapes=new Set()
  for(let i=3;i<stages.length;i++){
    const g=training(i)
    const shape=Array.from(g.board,v=>+(v===3)).join('')
    assert.ok(shape.includes('1'))
    assert.ok(!shapes.has(shape),g.cfg.name)
    shapes.add(shape)
    assert.equal(g.board[g.home],1)
    assert.equal(g.board[cell(g.dragon.x,g.dragon.y)],0)
    assert.ok(g.area>0&&g.area<AREA)
    assert.deepEqual(fill(g.board,cell(g.dragon.x,g.dragon.y)),[])
    // Check the entire contour, including concave corners and holes.
    for(let j=0;j<g.board.length;j++){
      if(g.board[j]===3)continue
      const x=j%W,y=Math.floor(j/W)
      for(const [dx,dy] of Object.values(dirs)){
        if(x+dx<0||x+dx>=W||y+dy<0||y+dy>=H)continue
        if(g.board[cell(x+dx,y+dy)]!==3)continue
        assert.equal(g.board[j],1)
        Object.assign(g.rin,{x,y})
        g.move(dx,dy)
        assert.equal(g.rin.move,0,g.cfg.name)
      }
    }
    checkBoard(g)
  }
})

test('a turn can be buffered, but a tap cannot cross an older segment or leave the map',()=>{
  const g=training()
  step(g,'D')
  assert.equal(g.rin.y,H-1)
  g.tick(STEP,{tap:dirs.U})
  g.tick(STEP,{tap:dirs.R})
  frames(g,60)
  assert.deepEqual(g.trail,[cell(9,9),cell(10,9)])
  walk(g,'UL')
  const trail=g.trail.slice()
  step(g,'D')
  assert.deepEqual(g.trail,trail)
  walk(g,'RDL')
  assert.deepEqual(g.trail,[cell(9,9)])
  checkBoard(g)
})

test('the introductory cut claims eight tiles for 480 points without taking damage',()=>{
  const g=new City()
  walk(g,'UURRRDD')
  assert.deepEqual([g.hp,g.claimed,g.score,g.banked.mult],[5,8,480,2])
  checkBoard(g)
})

test('exposure raises the multiplier, retreat lowers it, and only a closed cut pays',()=>{
  const g=training()
  walk(g,'UUUU')
  assert.equal(g.multiplier,1)
  step(g,'U')
  assert.equal(g.multiplier,2)
  step(g,'D')
  assert.equal(g.multiplier,1)
  walk(g,'UUUUU')
  assert.equal(g.multiplier,3)
  assert.equal(g.score+g.energy+g.claimed,0)
  assert.ok(g.effects.some(e=>e.text==='×3'))
  step(g,'U')
  assert.equal(g.banked.mult,3)
  assert.equal(g.score,g.claimed*30*3)
  assert.equal(g.energy,100)
  assert.ok(g.effects.some(e=>e.type==='seal'))
  assert.ok(g.sounds.includes('big')&&g.sounds.includes('ready'))
  checkBoard(g)
})

test('a punch interrupts a wind-up and banks its reward only after returning home',()=>{
  const g=training()
  step(g,'U')
  g.man('thug',8.2,9,1)
  const e=g.men[0]
  e.cool=0
  g.tick(STEP)
  assert.ok(e.wind>0&&g.sounds.includes('danger'))
  g.tick(STEP,{act:'punch'})
  assert.equal(g.rin.face,-1)
  assert.equal(e.hp,1)
  frames(g,20)
  assert.equal(e.hp,0)
  assert.equal(g.hp,5)
  assert.ok(g.pending>0&&g.stored>0)
  assert.equal(g.score+g.energy,0)
  const bonus=g.pending,qi=g.stored
  step(g,'D')
  assert.equal(g.score,g.claimed*30+bonus)
  assert.ok(g.energy>=qi)
  assert.equal(g.pending+g.stored,0)
  checkBoard(g)
})

test('a launched enemy breaks a vehicle and hits another fighter',()=>{
  const g=training()
  step(g,'U')
  g.man('thug',10.3,9,-1)
  g.man('thug',13,9,-1)
  g.vehicle({y:9,dir:1,kind:2,v:0},11.8)
  g.tick(STEP,{act:'kick'})
  frames(g,62)
  assert.equal(g.ko,2)
  assert.equal(g.cars.length,0)
  assert.ok(g.sounds.includes('launch')&&g.sounds.includes('shatter'))
  assert.ok(g.pending>=320)
  assert.equal(g.score,0)
})

test('punch targets the nearest fighter in range, ignoring a closer adjacent lane',()=>{
  const g=training()
  step(g,'U')
  g.man('thug',9.1,8,-1)
  g.man('thug',7.8,9,1)
  g.man('thug',7.95,9,1)
  g.tick(STEP,{act:'punch'})
  assert.equal(g.rin.face,-1)
  frames(g,16)
  assert.deepEqual(g.men.map(e=>e.hp),[1,1,0])
})

test('the short punch pays more, the slower kick reaches farther and stuns longer',()=>{
  function attack(act){
    const g=training()
    step(g,'U')
    g.man('guard',10,9,-1)
    g.man('guard',10.8,9,-1)
    g.tick(STEP,{act})
    frames(g,16)
    return g
  }
  const a=attack('punch'),b=attack('kick')
  assert.deepEqual(a.men.map(e=>e.hp),[2,4])
  assert.deepEqual(b.men.map(e=>e.hp),[3,3])
  assert.ok(a.rin.cd<b.rin.cd&&a.men[0].stun<b.men[0].stun)
  assert.ok(a.pending>b.pending&&a.stored>b.stored)
})

test('enclosing a healthy guard wounds and displaces it, a second enclosure finishes it',()=>{
  const g=training()
  g.man('guard',3,3,1)
  const guard=g.men[0]
  walk(g,'U'.repeat(H-1))
  assert.equal(guard.hp,2)
  assert.ok(guard.stun>0)
  assert.equal(g.board[cell(guard.x,guard.y)],0)
  assert.equal(g.status,'play')
  walk(g,'RRR'+'D'.repeat(H-1))
  assert.equal(g.guards,0)
  assert.equal(g.status,'clear')
  checkBoard(g)
})

test('crossing vehicles damage exposed Rin once, erase unbanked rewards and leave owned land intact',()=>{
  const g=training()
  walk(g,'URD')
  const safe=cell(10,9),score=g.score,energy=g.energy,claimed=g.claimed
  g.vehicle({y:10,dir:1,kind:1,v:0},10)
  frames(g,15)
  assert.equal(g.hp,5)
  walk(g,'UU')
  g.man('thug',11,8,-1)
  frames(g,16,{held:'punch'})
  assert.ok(g.pending&&g.stored)
  g.vehicle({y:8,dir:1,kind:2,v:0},10)
  frames(g,3)
  assert.equal(g.hp,4)
  assert.ok(g.rin.inv>0&&g.freeze>0)
  assert.equal(cell(g.rin.x,g.rin.y),safe)
  assert.equal(g.pending+g.stored+g.trail.length+g.combo,0)
  assert.deepEqual([g.score,g.energy,g.claimed],[score,energy,claimed])
  assert.ok(g.sounds.includes('hurt')&&g.effects.some(e=>e.type==='snap'))
  checkBoard(g)
})

test('scooters and carts cut a distant trail from either direction and only erase pending rewards',()=>{
  for(const kind of [1,2])for(const dir of [-1,1]){
    const g=training()
    walk(g,'URD')
    const banked=[g.score,g.energy,g.claimed]
    walk(g,'UUUUUU')
    g.man('thug',11,4,-1)
    frames(g,16,{held:'punch'})
    assert.ok(g.pending&&g.stored)
    assert.equal(g.board[cell(10,7)],2)
    assert.deepEqual([g.rin.x,g.rin.y],[10,4])
    g.vehicle({y:7,dir,kind,v:4},10-2*dir)
    const warning=g.crossing()
    assert.equal(warning.i,cell(10,7))
    assert.equal(warning.eta,(2-g.cars[0].r)/4)
    frames(g,65)
    assert.equal(g.hp,4)
    assert.equal(g.crossing(),null)
    assert.match(g.reason,/線/)
    assert.ok(g.sounds.includes('cut'))
    assert.equal(g.sounds.filter(s=>s==='hurt').length,1)
    assert.deepEqual([g.rin.x,g.rin.y],[10,9])
    assert.equal(g.pending+g.stored+g.trail.length,0)
    assert.deepEqual([g.score,g.energy,g.claimed],banked)
    checkBoard(g)
  }
})

test('a jade charm is collected only after closure and absorbs exactly one remote cut',()=>{
  const g=training(3)
  walk(g,'UULL')
  assert.equal(g.shield,0)
  // The charm at (8,9) is inside the loop, not directly on the path.
  walk(g,'DD')
  assert.equal(g.shield,1)
  assert.equal(g.board[cell(8,9)],1)
  walk(g,'UUUUU')
  const trail=g.trail.slice()
  assert.ok(trail.includes(cell(7,7)))
  g.vehicle({y:7,dir:1,kind:1,v:3},7)
  g.tick(STEP)
  assert.equal(g.cars.length,0)
  assert.equal(g.shield,0)
  assert.equal(g.hp,5)
  assert.deepEqual(g.trail,trail)
  g.vehicle({y:7,dir:-1,kind:2,v:4},7)
  g.tick(STEP)
  assert.equal(g.hp,4)
  assert.equal(g.trail.length,0)
  checkBoard(g)
})

test('a charm cannot block a vehicle hitting Rin directly',()=>{
  const g=training(3)
  walk(g,'ULD')
  assert.equal(g.shield,1)
  walk(g,'UU')
  g.vehicle({y:8,dir:1,kind:1,v:3},8)
  g.tick(STEP)
  assert.equal(g.shield,1)
  assert.equal(g.hp,4)
  checkBoard(g)
})

test('a lightning tile speeds up the following moves temporarily',()=>{
  const g=training(4)
  step(g,'U')
  assert.ok(g.boost>0)
  const duration=g.rin.duration
  step(g,'U')
  assert.ok(g.rin.duration<duration)
  frames(g,160)
  assert.equal(g.boost,0)
  step(g,'U')
  assert.equal(g.rin.duration,duration)
  checkBoard(g)
})

test('the moon gate banks the line before moving Rin, updates home and works both ways',()=>{
  const g=training(5)
  walk(g,'URRD')
  assert.equal(g.trail.length,0)
  assert.equal(g.claimed,3)
  assert.deepEqual([g.rin.x,g.rin.y],[12,0])
  assert.equal(g.home,cell(12,0))
  frames(g,40)
  assert.equal(g.sounds.filter(s=>s==='warp').length,1)
  walk(g,'RL')
  assert.deepEqual([g.rin.x,g.rin.y],[6,10])
  assert.equal(g.home,cell(6,10))
  checkBoard(g)
})

test('signal pads exchange moving traffic and paused lanes, including their spawn timers',()=>{
  const g=new City(6)
  const a=g.cars[0],b=g.cars[1],x=a.x,z=b.x
  const first=g.roads[0],second=g.roads[1],wait=second.wait
  frames(g,30)
  assert.notEqual(a.x,x)
  assert.equal(b.x,z)
  assert.equal(second.wait,wait)
  walk(g,'LL')
  assert.equal(g.signal,1)
  const stopped=a.x,left=first.wait
  frames(g,30)
  assert.equal(a.x,stopped)
  assert.equal(first.wait,left)
  assert.notEqual(b.x,z)
  assert.ok(second.wait<wait)
  walk(g,'RL')
  assert.equal(g.signal,0)
  checkBoard(g)
})

test('a stopped lane is harmless to both Rin and her line',()=>{
  const g=training(6)
  g.vehicle({y:8,dir:1,group:1,kind:1,v:4},9)
  walk(g,'UUUU')
  assert.equal(g.hp,5)
  assert.equal(g.trail.length,4)
  assert.equal(g.cars[0].x,9)
  assert.equal(g.crossing(),null)
  checkBoard(g)
})

test('crossing banked territory, a retracted line or an unrelated lane does not cut the remaining line',()=>{
  const g=training()
  walk(g,'URDUUUUUD')
  assert.equal(g.board[cell(10,9)],1)
  assert.equal(g.board[cell(10,5)],0)
  const trail=g.trail.slice()
  assert.equal(trail.length,3)
  for(const y of [9,5,2])g.vehicle({y,dir:1,kind:1,v:4},8)
  frames(g,120)
  assert.equal(g.hp,5)
  assert.deepEqual(g.trail,trail)
  checkBoard(g)
})

test('time stop, recovery and destroyed vehicles protect a distant line',()=>{
  for(const protection of ['burst','recovery','smashed']){
    const g=training()
    walk(g,'UUUUUU')
    g.vehicle({y:9,dir:1,kind:1,v:4},7)
    if(protection==='burst'){
      g.charge(100)
      g.tick(STEP,{act:'burst'})
    }else if(protection==='recovery')g.rin.inv=1
    else g.smash(g.cars[0])
    frames(g,90)
    assert.equal(g.hp,5)
    assert.equal(g.trail.length,6)
    if(protection==='burst'){
      assert.equal(g.cars[0].x,7)
      frames(g,320)
      assert.equal(g.hp,4)
      assert.equal(g.trail.length,0)
    }
    checkBoard(g)
  }
})

test('the dragon can break the line away from Rin',()=>{
  const g=training()
  walk(g,'UUUU')
  Object.assign(g.dragon,{x:9.51,y:9,vx:-1})
  frames(g,2)
  assert.equal(g.hp,4)
  assert.equal(g.trail.length,0)
  assert.equal(g.rin.y,H-1)
  checkBoard(g)
})

test('a cut separating the two dragons only claims the drawn cells',()=>{
  const g=training(5)
  walk(g,'U'.repeat(H-1))
  assert.equal(g.claimed,H-2)
  assert.equal(g.board[cell(g.twin.x,g.twin.y)],0)
  assert.equal(g.board[cell(g.dragon.x,g.dragon.y)],0)
  for(let y=1;y<H-1;y++)assert.equal(g.board[cell(4,y)],1)
  checkBoard(g)
})

test('the ice dragon also cuts a distant line and ignores vehicle charms',()=>{
  const g=training(5)
  walk(g,'UUUU')
  g.shield=1
  Object.assign(g.twin,{x:4.51,y:9,vx:-1})
  frames(g,2)
  assert.equal(g.hp,4)
  assert.equal(g.shield,1)
  assert.match(g.reason,/氷龍/)
  assert.equal(g.trail.length,0)
  checkBoard(g)
})

test('crossing both dragons during a burst preserves two valid flood origins',()=>{
  const g=training(5)
  Object.assign(g.twin,{x:4,y:7,vx:1})
  Object.assign(g.dragon,{x:4,y:4,vx:-1})
  g.charge(100)
  g.tick(STEP,{act:'burst'})
  walk(g,'UUUUUUU')
  assert.equal(g.twin.x,4)
  assert.equal(g.dragon.x,4)
  walk(g,'UUU')
  assert.ok(g.burst>0)
  assert.equal(g.board[cell(g.twin.x,g.twin.y)],0)
  assert.equal(g.board[cell(g.dragon.x,g.dragon.y)],0)
  assert.equal(g.trail.length,0)
  checkBoard(g)
})

test('after taking the last guard down, a forced retreat also settles a completed objective',()=>{
  const g=training()
  g.man('guard',15,7,-1)
  walk(g,'RR'+'U'.repeat(H-1)+'DR')
  assert.ok(g.percent>=g.cfg.goal&&g.trail.length&&g.guards)
  Object.assign(g.men[0],{x:13,y:1,hp:2,stun:1})
  frames(g,16,{held:'punch'})
  assert.equal(g.guards,0)
  assert.equal(g.status,'play')
  g.vehicle({y:1,dir:1,kind:1,v:0},12)
  g.tick(STEP)
  assert.equal(g.hp,4)
  assert.equal(g.status,'clear')
  checkBoard(g)
})

test('only a full meter stops incoming traffic and the dragon temporarily',()=>{
  const g=new City()
  g.charge(99)
  g.tick(STEP,{act:'burst'})
  assert.equal(g.burst,0)
  assert.equal(g.energy,99)
  g.charge(1)
  const car=g.cars[0],x=car.x,dx=g.dragon.x
  g.tick(STEP,{act:'burst'})
  frames(g,60)
  assert.equal(g.energy,0)
  assert.ok(g.burst>0)
  assert.equal(g.dragon.x,dx)
  assert.equal(car.x,x)
  frames(g,360)
  assert.equal(g.burst,0)
  assert.notEqual(g.dragon.x,dx)
  assert.notEqual(car.x,x)
})

test('crossing a time-stopped dragon leaves no orphaned trail or trapped flood seed',()=>{
  const g=training()
  g.dragon.x=12;g.dragon.y=6
  walk(g,'U'.repeat(H-1)+'D'.repeat(6))
  g.tick(STEP,{act:'burst'})
  walk(g,'RRR')
  assert.ok(g.burst>0)
  assert.equal(g.board[cell(12,6)],2)
  walk(g,'R'.repeat(6))
  assert.equal(g.trail.length,0)
  assert.equal(g.board[cell(g.dragon.x,g.dragon.y)],0)
  checkBoard(g)
})

test('timeout and loss of the final life are terminal',()=>{
  for(const timeUp of [true,false]){
    const g=training()
    step(g,'U')
    if(timeUp)g.clock=STEP
    else {
      g.hp=1
      g.vehicle({y:9,dir:1,kind:1,v:0},9)
    }
    g.tick(STEP)
    assert.equal(g.status,'lose')
    assert.ok(g.reason)
    assert.equal(g.sounds.filter(k=>k==='lose').length,1)
    const snap=JSON.stringify(g)
    frames(g,60,{dir:dirs.D,held:'punch'})
    assert.equal(JSON.stringify(g),snap)
  }
})

// Ordinary game inputs only. No board, timer, enemy or meter changes.
test('a reproducible route clears all districts with score carried across stages',()=>{
  const routes=[
    ['L1 U10','punch',336],
    ['L3 U10 D5 !','kick',240],
    ['L5 U10 D6 !','punch',336],
    ['R4 U1 R2 U1 R2 U1 R1 U2 L18 R9 ! D5','punch',0],
    ['R2 U10 D3 !','kick',336],
    ['U10 R3 D3 R11 D3 ! L14','punch',0],
    ['L4 U3 L5 U2 R18 L8 ! D5','punch',336],
    ['U10 L5 ! D10','punch',288],
  ]
  assert.equal(routes.length,stages.length)
  let score=0
  for(const [i,[path,held,wait]] of routes.entries()){
    const g=new City(i,score)
    frames(g,wait)
    for(const cmd of path.split(' ')){
      if(cmd==='!')g.tick(STEP,{act:'burst'})
      else walk(g,cmd[0].repeat(Number(cmd.slice(1))),held)
      checkBoard(g)
    }
    assert.equal(g.status,i===stages.length-1?'win':'clear',g.cfg.name)
    assert.ok(g.score>score&&g.hp>0&&g.clock>0)
    assert.ok(g.percent>=g.cfg.goal)
    assert.equal(g.guards+g.trail.length,0)
    assert.equal(tally(g,0).total,g.score-g.bonus)
    assert.equal(tally(g,beats(g.status==='win').loop).total,g.score)
    score=g.score
  }
})

for(const final of [false,true]){
  test((final?'final':'district')+' tally settles on the downbeat and is safe to replay or skip',()=>{
    const {impact,coins,hearts,seal,loop}=beats(final)
    assert.equal(loop,final?8:5)
    assert.equal(impact,final?5:2.5)
    assert.ok(impact<coins&&coins<hearts&&hearts<seal&&seal<loop)
    for(const hp of [1,3,5])for(const clock of [.2,1,64.99,100]){
      const seconds=Math.floor(clock),bonus=100*hp+20*seconds
      const g=Object.freeze({hp,clock,bonus,score:9870+bonus,status:final?'win':'clear'})
      for(const t of [loop,0,coins,hearts,seal,loop,loop+100]){
        assert.deepEqual(tally(g,t),{
          seconds,timePaid:t>=hearts?seconds:0,lifePaid:t>=seal?hp:0,
          total:9870+(t>=hearts?seconds*20:0)+(t>=seal?hp*100:0)
        })
      }
      let prev=9870
      for(let i=0;i<=loop*60;i++){
        const {total}=tally(g,i/60)
        assert.ok(total>=prev&&total<=g.score)
        prev=total
      }
    }
  })
}

// Attack inputs below go through the same buffer and fixed step as the game.
function spar(){
  const g=training()
  step(g,'U')
  g.man('guard',10,9,-1)
  return g
}
function combo(g,keys){
  g.tick(STEP,{act:Array.from(keys,k=>k==='P'?'punch':'kick')})
}
for(const [keys,move,points,energy] of [
  ['PK','sweep',1020,24],['PPP','upper',1470,50],['PPK','wheel',1210,36]
]){
  test(keys+' connects on a fresh guard and settles only when the line closes',()=>{
    const g=spar(),e=g.men[0]
    combo(g,keys)
    assert.equal(g.rin.action,'punch')
    frames(g,19)
    assert.equal(e.hp,2)
    if(keys.length===3){
      frames(g,35)
      assert.equal(e.hp,1)
      assert.equal(g.rin.action,'cross')
    }
    for(let n=0;n<110&&e.hp;n++)g.tick(STEP)
    assert.equal(g.form.action,move)
    assert.equal(g.form.hits,keys.length)
    assert.equal(g.combo,keys.length)
    assert.equal(g.sounds.filter(s=>s===move+'Hit').length,1)
    assert.equal(e.hp,0);assert.equal(e.flyStyle,move)
    assert.equal(g.pending,points);assert.equal(g.stored,energy)
    assert.equal(g.energy+g.score,0)
    step(g,'D')
    assert.equal(g.score,g.claimed*30+points)
    assert.ok(g.energy>=energy)
    assert.equal(g.pending+g.stored,0)
  })
}

test('holding punch chains automatically, but a deliberate kick takes priority during hit-stop',()=>{
  for(const stage of [1,2,3]){
    const g=spar()
    for(let i=0;i<110&&g.combo<stage;i++)g.tick(STEP,{held:'punch'})
    assert.ok(g.freeze)
    if(stage<3)g.tick(STEP,{act:'kick',held:'punch'})
    for(let n=0;n<90&&!g.ko;n++)g.tick(STEP,{held:'punch'})
    assert.equal(g.form.action,['','sweep','wheel','upper'][stage])
    assert.equal(g.ko,1)
  }
})
test('an expired link or a standalone kick cannot incorrectly start a finisher',()=>{
  const g=spar()
  combo(g,'P')
  frames(g,76)
  assert.equal(g.form,null)
  combo(g,'K')
  assert.equal(g.rin.action,'kick')
  frames(g,22)
  assert.equal(g.men[0].hp,1)
  assert.equal(g.form.keys,'K')
})
test('empty opening swings can lead into a hit, without awarding phantom hits',()=>{
  const g=spar()
  g.men[0].x=11.2
  g.men[0].stun=2
  combo(g,'PPK')
  frames(g,96)
  assert.equal(g.men[0].hp,2)
  assert.equal(g.form.keys,'PPK')
  assert.equal(g.form.hits,1)
  assert.equal(g.combo,1)
  assert.equal(g.pending,160)
})
test('only the chain ending in a turning kick launches the guard into a car',()=>{
  for(const keys of ['PPP','PPK','PK']){
    const g=spar()
    g.vehicle({dir:1,kind:2,v:0,y:9},13)
    combo(g,keys)
    frames(g,152)
    assert.equal(g.cars.length,keys==='PPK'?0:1)
    assert.equal(g.sounds.includes('shatter'),keys==='PPK')
  }
})
test('the sweep catches the front row and leaves other lanes alone',()=>{
  const g=spar()
  g.man('guard',10.8,9,-1)
  g.man('thug',10,8,1)
  for(const e of g.men)e.stun=2
  combo(g,'PK')
  frames(g,62)
  assert.deepEqual(g.men.map(e=>e.hp),[0,2,1])
  assert.ok(g.men[1].stun>.76)
  assert.equal(g.form.hits,3)
})
test('line loss and burst cut off a queued combo before it can restart',()=>{
  for(const burst of [false,true]){
    const g=spar()
    combo(g,'PPK')
    frames(g,17)
    assert.equal(g.commands.length,2)
    if(burst){
      g.energy=100
      g.tick(STEP,{act:'burst'})
      assert.ok(g.burst)
    }else g.hurt('cut')
    assert.equal(g.form,null)
    assert.equal(g.commands.length,0)
    frames(g,99)
    assert.equal(g.rin.action,'idle')
    assert.ok(!g.sounds.includes('cross')&&!g.sounds.includes('wheel'))
  }
})
