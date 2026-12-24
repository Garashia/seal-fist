// 封街拳 • original chip score. One symbol per sixteenth, '-' holds the note.
// Pentatonic steps D F G A C, plus a chromatic pickup into the cadence.
const pitch={0:60,1:62,2:65,3:67,4:69,5:72,6:74,7:77,8:79,9:81,x:73,b:70}
const chords={
  d:[38,45,50,53,57,60,62], c:[36,43,48,52,55,58,60],
  b:[34,41,46,50,53,57,58], a:[33,40,45,49,52,55,57],
  g:[31,38,43,46,50,53,55], f:[41,48,53,57,60,64,65]
}
const bars={
  // "Red Lantern" — courtyard, rooftop answer, drum turn.
  A:'d 6--4 356- ..4- 32.1', B:'c 3-.5 --43 2.3. 5---',
  C:'b 2.46 -7-6 4.3- ..23', D:'a 4--3 2.1- .x-- 4.5.',
  E:'d 6--4 356- .6.7 8-76', F:'c 5.3- .5-3 ..2. 35-3',
  G:'g 2-3- -5.6 8-76 5.32', H:'d 1--. .4.5 6--- ....',
  I:'g 8--- --87 6-5. 3.56', J:'d 7--6 4-24 6--- -..4',
  K:'b 6--. 7-6. 4--3 2-34', L:'c 5.53 -5-- .6.7 8---',
  M:'g .8.8 --67 8--7 6.53', N:'d 4.67 9--- .8.7 6-4-',
  O:'b 2.3. 46-- 7-64 3-2-', P:'a 4--- -3.2 x--- .3.4',
  Q:'d 1..1 .3.4 ..6. 4-3.', R:'d .2.3 4... .... 6.54',
  S:'c 3..3 .2.0 ..3. 5-3.', T:'a 4--- .... ..x. 4.5.',
  // "Paper gates" — a quieter variation for the title.
  U:'d 1--- ..34 6--- -..4', V:'b 2--3 .46- .... 7-65',
  W:'g 3--- .56- ..3. 2--1', X:'a 4--- ---- ..x- 4.5.',
  Y:'d 6--- .76- 4--3 .2.1', Z:'c 0-.3 --.2 3--- .5--',
  // "Moon in the Reeds" — flute and plucked strings trade the descending turn.
  a:'f .4-5 7--- -654 2--.', b:'g .356 8--. 6--- ..53',
  c:'b 2--- .4.3 2-1- ..23', d:'c 5--- ---- .35- 4-3.',
  e:'f .4-5 7--- .89- -875', f:'g 6-3- .56- 8--- ..67',
  g:'b 9--- ..87 6-4- .532', h:'f 4--- -3-2 ---- ....',
  i:'d 1..4 ..6. .4-3 2-1.', j:'c 3..5 ..8. .76- 5-3.',
  k:'b 2..6 ..7. 6-7- .6.4', l:'a 4--. 3-2- .x-- ..34',
  m:'d .6-4 .56- 9--- -876', n:'b .7-6 .46- 7--- -432',
  o:'g 3--- .56- 8-7- .65.', p:'c 3--- ---- .2.3 5---',
  // "Thunder Express" — a jagged five-note hook over clipped bass octaves.
  q:'d 1.61 .4.6 1.6. 7-64', r:'b .2.7 26.4 ..67 6-4.',
  s:'g 3.83 .6.8 3.8. 9-86', t:'a 4.34 .2.4 x--- 45-4',
  u:'d 1.61 .4.6 1.6. 9-87', v:'c 5-35 .6.8 -7.6 -535',
  w:'b 2.72 .6.7 8.67 6.42', x:'a 4--- x.4. .34. .5.4',
  y:'g 8-8. 6-8. 9-8. 6-53', z:'b 7-7. 6-7. 9-7. 6-42',
  0:'d 6-6. 4-6. 9-86 4.32', 1:'c 5-3. .5-3 .8-7 6-53',
  2:'g 8--- .8.9 -.86 3.56', 3:'b 7--- .7.9 -.76 2.46',
  4:'a 4.4. 42.4 .3.4 .2.4', 5:'a x--. .x-3 4... .5.4'
}
// Two endings in major pentatonic. Each column is 125 ms at 120 BPM.
// Uppercase is the higher octave. F and C are sharp, * is the high D.
const fanPitch={d:62,e:64,f:66,g:67,a:69,b:71,C:73,D:74,E:76,F:78,G:79,A:81,B:83,'*':86}
const voicings={
  q:[38,45,50,57,62,64], d:[38,45,50,54,57,64],
  b:[35,42,47,50,54,57], g:[31,38,43,47,50,57],
  s:[33,40,45,50,52,57], a:[33,40,45,49,52,59],
  e:[40,47,52,55,59,62], f:[42,49,54,57,61,64]
}
function phrase(score){
  const line=score.replaceAll(' ','')
  return Array.from(line,(p,i)=>{
    if(!fanPitch[p])return null
    let n=1
    while(line[i+n]==='-')n++
    return [fanPitch[p],n]
  })
}
function suite(key,intro,beats,bars){
  return {bpm:120,key,intro:phrase(intro),beats,
    refrain:bars.map(([chord,line])=>({chord:voicings[chord],notes:phrase(line)}))}
}
const themes={
  title:{bpm:100,key:-5,form:'UVWXYZWH'},
  street:{bpm:136,key:0,form:'ABCDEFGH'+'IJKLMNOP'+'QRSTAFGH'},
  jade:{bpm:122,key:-2,form:'abcdefghijklmnop'},
  storm:{bpm:150,key:3,form:'qrstuvwxyz012345'},
  final:{bpm:156,key:2,form:'IJKPMNOP'+'QRSDEFGH'+'ABCDEFOP'},
  // "Gold on the Rooftops" — a short 4+4+2 fanfare, then a dancing answer.
  victory:suite(0,
    'd--. a..b D--a bD.E F-E. A--- ..ED b.a. bDE- D---','qqbbadggad',[
      ['d','D--- .abD F--E D.a.'], ['a','E--. .fb- a--- .fe.'],
      ['b','D--b .a-b D--F E.D-'], ['g','b--- -.a. g--. abD-'],
      ['d','F--E D-ab --ab D..F'], ['f','A--- F.E- a--. .fa-'],
      ['g','b-D- --ba g--- .a..'], ['a','E--. .C-E b-a. ..ab']
    ]),
  // "Eight Lights at Dawn" — modulate E minor to E major after the final fight.
  coronation:suite(2,
    'd--. ..ea b--- D.ba b.D. E--D F-ED A--- --FE D..E F--- ---- D-E. F-A- B-AE *---',
    'qqggbsddgsddbdad',[
      ['d','F--- ---- .ED- a-b-'], ['a','E--- a--. ..bC E---'],
      ['b','D--- ---- b-D- F--E'], ['g','D-b- --a. g--- ..ab'],
      ['e','E--b .D-E G--- F-E.'], ['f','F--- ..EF A--- .FE.'],
      ['g','D--- .ab- D--- E-D-'], ['s','E--- ---- .... abDE'],
      ['b','F--- .AF- E-D- .b..'], ['f','a--- b-E. F--- .ab.'],
      ['g','D-EF --ED b--- .a-g'], ['d','f--- .abD a--- ....'],
      ['e','E--b .D-E G--- F-E.'], ['a','C--- .abC E--- --.a'],
      ['d','D--- ---- .b-a f-e-'], ['s','d--- ---- ..ab D--E']
    ])
}
const music=Object.fromEntries(Object.entries(bars).map(([id,bar])=>{
  const line=bar.slice(2).replaceAll(' ','')
  const notes=Array.from(line,(c,i)=>{
    if(!pitch[c])return null
    let length=1
    while(line[i+length]==='-')length++
    return [pitch[c],length]
  })
  return [id,{chord:chords[bar[0]],notes}]
}))
const hz=n=>440*2**((n-69)/12)
const sin=t=>Math.sin(2*Math.PI*t)
const decay=x=>Math.exp(-x)

// Pitch sweeps, band-limited noise and bright inharmonic partials for the kit.
// A fixed seed gives identical drum attacks on every device.
function makeKit(c){
  let seed=539
  function sample(len,fn){
    const rate=c.sampleRate
    const b=c.createBuffer(1,Math.ceil(rate*len),rate),data=b.getChannelData(0)
    const slow=1-decay(3500/rate),fast=1-decay(17500/rate)
    let lo=0,mid=0
    for(let i=0;i<data.length;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0
      const n=seed/2147483648-1,t=i/rate
      lo+=(n-lo)*slow
      mid+=(n-mid)*fast
      data[i]=fn(t,lo,mid-lo,n-mid)*Math.min(1,t*4200,(len-t)*110)
    }
    return b
  }
  return {
    // The gong glides up to pitch as the metal settles. The sharp
    // strike on the barrel drum resonates against its much lower fundamental.
    gong:sample(2.05,(t,l,m,h)=>{
      const u=t-.009*(1-decay(9*t))
      return (.38*sin(196*u)+.22*sin(292*u)+.16*sin(411*u)+.08*sin(796*u))*
        (1-.16*sin(4.6*t))*decay(2.3*t)+(.7*m+.5*h)*decay(20*t)
    }),
    taiko:sample(.8,(t,l,m)=>{
      const u=t+.021*(1-decay(33*t))
      return (.64*sin(52*u)+.24*sin(84*u)+.09*sin(151*u))*decay(7*t)
        +(.8*l+.25*m)*decay(88*t)+.25*sin(193*t)*decay(54*t)
    }),
    bloom:sample(.94,(t,l,m,h)=>.61*sin(67*t+1.7*(1-decay(23*t)))*decay(11*t)
      +(l+.46*m+.27*h)*(.65+.32*sin(92*t)+.19*sin(187*t))*decay(4.4*t)),
    drum:sample(.32,(t,l,m)=>.99*sin(61*t+2.6*(1-decay(65*t)))*decay(15*t)+.58*m*decay(t*250)),
    tom:sample(.34,(t,l,m)=>(.63*sin(111*t+1.8*(1-decay(31*t)))+.26*sin(183*t))*
      decay(t*13)+m*decay(t*46)),
    clap:sample(.18,(t,l,m,h)=>.49*sin(183*t+.47*(1-decay(97*t)))*decay(34*t)+
      (m+.35*h)*decay(t*19)*(.66+.34*sin(99*t))),
    hat:sample(.17,(t,l,m,h)=>(h+.26*m)*decay(t*30)),
    wood:sample(.12,(t,l,m)=>(.65*sin(876*t)+.25*sin(1418*t))*decay(62*t)+m*decay(t*145)),
    brass:sample(1.12,(t,l,m,h)=>
      (.36*sin(396*t-4.5*(1-decay(7*t)))+.19*sin(588*t)+.18*sin(833*t)+.10*sin(1211*t))*
      (.83+.17*sin(9*t))*decay(4.5*t)+(.21*m+.47*h)*decay(t*9)),
    wind:sample(.25,(t,l,m,h)=>(1.45*l+.42*m+.04*h)*sin(2*t)**2*decay(t*4)),
    thump:sample(.17,(t,l,m,h)=>.71*sin(69*t+2.1*(1-decay(109*t)))*decay(23*t)+
      (1.25*l+.84*m+.19*h)*decay(t*42)),
    chips:sample(.41,(t,l,m,h)=>((.21*h+.87*m+.66*l)*(.69+.31*sin(94*t))+
      .16*sin(1538*t)+.15*sin(1833*t)+.095*sin(2399*t))*decay(12*t))
  }
}

export class Sound{
  constructor(){
    this.enabled=true
    this.paused=false
    this.name='title'
    this.step=0
    this.last=Object.create(null)
    this.chain=0
  }
  unlock(){
    this.gesture=true
    if(!this.enabled)return
    if(!this.ctx){
      const Audio=globalThis.AudioContext||globalThis.webkitAudioContext
      if(!Audio)return
      try{
        const c=this.ctx=new Audio({latencyHint:'interactive'})
        const wave=(...a)=>c.createPeriodicWave(new Float32Array(a.length+1),Float32Array.of(0,...a))
        this.voices={
          reed:wave(1,.32,.42,.17,.24,.06,.12,.02,.04),
          dizi:wave(1,.18,.31,.08,.13,.06,.07,.015,.04),
          string:wave(1,.68,.46,.18,.08,-.14,-.13,-.07,.025,.04),
          chip:wave(1,.59,.05,-.22,-.21,-.06,.10,.12,.04,-.04),
          bass:wave(1,.54,.31,.21,.09,.05,-.05),
          chime:wave(1,.56,.04,.19,.03,.07)
        }
        this.kit=makeKit(c)
        this.out=c.createGain()
        // Keep quiet detail linear. Soften only the biggest peaks when a
        // burst and several impacts land on the very same drum beat.
        if(c.createWaveShaper){
          const ceiling=c.createWaveShaper()
          this.out.gain.value=.43
          ceiling.curve=Float32Array.from({length:2049},(_,i)=>{
            const x=(i-1024)/512,a=Math.abs(x)
            return a<=.56?x:Math.sign(x)*(.56+.36*Math.tanh((a-.56)/.36))
          })
          this.out.connect(ceiling).connect(c.destination)
        }else{
          this.out.gain.value=.52
          this.out.connect(c.destination)
        }
        this.sync(true)
      }catch{
        this.ctx?.close?.()?.catch(()=>{})
        this.ctx=null
        return
      }
    }
    const c=this.ctx
    if(c.state!=='running'&&c.state!=='closed')c.resume()?.catch(()=>{})
  }
  enable(value){
    if(this.enabled===!!value)return
    this.enabled=!!value
    this.sync(true)
    if(value&&this.gesture)this.unlock()
  }
  pause(value){
    if(this.paused===!!value)return
    if(themes[this.name]?.intro){
      this.offset=this.position()
      this.epoch=performance.now()
    }
    this.paused=!!value
    this.sync(true)
  }
  track(name){
    if(name===this.name)return
    this.name=name
    this.step=0
    this.epoch=performance.now()
    this.offset=0
    // The last hit can trigger several pickup and seal sounds together.
    // Duck them under the opening drum so the cadence stays legible.
    this.sync(!!themes[name]?.intro)
  }
  // Unlike pausing, muting keeps the sequence in time with the visuals.
  position(){
    return this.offset+(this.paused?0:(performance.now()-this.epoch)*.001)
  }
  finishIntro(){
    const theme=themes[this.name]
    if(!theme?.intro)return
    const at=theme.intro.length*15/theme.bpm
    if(this.position()>=at)return
    this.offset=at
    this.epoch=performance.now()
    this.sync(false)
  }
  sync(resetFX){
    const c=this.ctx
    if(!c)return
    const now=c.currentTime
    clearInterval(this.timer)
    if(this.song)this.song.gain.setTargetAtTime(0,now,.018)
    if(resetFX&&this.effects)this.effects.gain.setTargetAtTime(0,now,.007)
    if(!this.enabled||this.paused)return
    const bus=(out,volume=1)=>{
      const gain=c.createGain()
      gain.gain.value=volume
      gain.connect(out)
      return gain
    }
    if(resetFX)this.effects=bus(this.out)
    const theme=themes[this.name]
    if(!theme)return
    this.song=bus(this.out,this.name==='title'?.81:.95)
    const pan=side=>{
      if(!c.createStereoPanner)return this.song
      const p=c.createStereoPanner()
      p.pan.value=side
      p.connect(this.song)
      return p
    }
    this.west=pan(-.43)
    this.east=pan(.43)
    this.melody=bus(this.song)
    const repeat=c.createDelay()
    repeat.delayTime.value=3*15/theme.bpm
    this.melody.connect(repeat)
    repeat.connect(bus(this.east,.195))
    this.next=now+.038
    if(theme.intro){
      const beat=15/theme.bpm,pos=this.position()/beat
      this.step=Math.ceil(pos-.25)
      this.next=now+Math.max(.008,(this.step-pos)*beat)
    }
    this.timer=setInterval(()=>this.schedule(),39)
    this.schedule()
  }
  note(t,wave,n,length,volume,bus,attack=.004,from=0){
    const c=this.ctx,o=c.createOscillator(),a=c.createGain(),f=hz(n)
    if(this.voices[wave])o.setPeriodicWave(this.voices[wave])
    else o.type=wave
    o.frequency.setValueAtTime(from?hz(n+from):f,t)
    if(from)o.frequency.exponentialRampToValueAtTime(f,t+Math.min(.052,length*.39))
    if(wave==='dizi'&&length>.18){
      for(let d=.12;d<length;d+=.03)o.detune.linearRampToValueAtTime(10*sin(5.9*d),t+d)
    }
    const env=a.gain
    env.setValueAtTime(0,t)
    env.linearRampToValueAtTime(volume,t+attack)
    if(wave==='dizi'||wave==='chip')env.linearRampToValueAtTime(volume*.72,t+length*.70)
    env.exponentialRampToValueAtTime(.00008,t+length)
    o.connect(a).connect(bus)
    o.start(t)
    o.stop(t+length+.005)
  }
  sample(t,name,volume,rate=1,bus=this.song){
    const c=this.ctx,b=c.createBufferSource(),a=c.createGain()
    b.buffer=this.kit[name]
    b.playbackRate.value=rate
    a.gain.value=volume
    b.connect(a).connect(bus)
    b.start(t)
  }
  schedule(){
    const track=themes[this.name]
    if(!track||!this.enabled||this.paused)return
    const now=this.ctx.currentTime,beat=15/track.bpm
    if(track.intro&&this.next<now-beat){
      const skipped=Math.ceil((now-this.next)/beat)
      this.step+=skipped
      this.next+=skipped*beat
    }
    if(this.next<now)this.next=now+.006
    while(this.next<now+.185){
      this.play(this.next,beat,this.step++,track)
      this.next+=beat
    }
  }
  play(t,d,k,theme){
    if(theme.intro)return this.celebration(t,d,k,theme)
    const {form,key}=theme
    const bar=Math.floor(k/16)%form.length,i=k%16,end=bar%4===3
    const {chord,notes}=music[form[bar]]
    const title=this.name==='title',final=this.name==='final',bridge='QRST'.includes(form[bar])
    const rising='IJKLMNOP'.includes(form[bar])
    const b=this.song,left=this.west,right=this.east
    const tone=(w,n,len,v,out=b,attack=.004,slide=0)=>this.note(t,w,n+key,len*d,v,out,attack,slide)
    const drum=(name,v,speed=1,out=b)=>this.sample(t,name,v,speed,out)
    if(this.name==='jade'){
      // A 3+3+2 woodblock pulse leaves air around each breath of the flute.
      const solo=bar>=8&&bar<12
      if(i===0||i===8)drum('drum',.18,.92)
      if(i%8===3||i%8===6)drum('wood',.10,i%8===3?.81:1.13,i<8?left:right)
      if(i%4===2)drum('hat',.054,.84,right)
      if(i===12||end&&i===15)drum('tom',.133,i===12?1.32:1.04)
      if(i===0&&bar%8===0)drum('brass',.08,.93)
      const bass='0.....1.2..1..2.'[i]
      if(bass!=='.')tone('bass',chord[+bass],i===0?5:2.6,.191)
      const pick=(bar%2?'..4.3..2..4.3..5':'2..3.4.5..4.3..4')[i]
      if(pick!=='.'){
        tone('string',chord[+pick]+12,5.5,.107,i%2?left:right,.003,-.42)
        if(i===0||i===7)tone('chime',chord[+pick]+24,5,.043,right)
      }
      if(notes[i]){
        const [n,len]=notes[i]
        if(solo){
          tone('string',n+12,len+3,.172,this.melody,.002,-.65)
          tone('string',n,len+1,.117,left)
        }else{
          if(len>=4)drum('wind',.067,1.35,left)
          tone('dizi',n,len+.16,.137,this.melody,.016,len>2?-2:0)
          if(len>=3)tone('chime',n+12,4,.062,right)
        }
      }
      return
    }
    if(this.name==='storm'){
      const fill=end&&i>=12,answer=bar>=8
      if(i===0&&bar%4===0)drum('brass',.101,1.15)
      if('x..x..x.x..x..x.'[i]==='x')drum('drum',.201)
      if(i===4||i===12)drum('clap',.174,.96)
      if(!fill&&i%2===0)drum('hat',i%4?.095:.051,i%4?.86:1.57,right)
      if(fill)drum('tom',.141,[1.03,1.2,1.32,.83][i-12])
      const bass=(answer?'0.22.10.2.1.2201':'0.2.201.0.2.201.')[i]
      if(bass!=='.'){
        const root=chord[+bass]
        tone('bass',root,1.85,.195,b,.003,i%4?0:4)
        tone('chip',root+12,.74,.045,left)
      }
      if(i%4===2){
        tone('chip',chord[3],1.4,.059,right)
        tone('chip',chord[4],1.35,.046,left)
      }
      if(notes[i]){
        const [n,len]=notes[i]
        tone('chip',n,len*.91,.123,this.melody,.003,len>=3?-3:0)
        if(answer)tone('dizi',n-12,len+.15,.078)
        if(i%4===0)tone('string',n+12,2.7,.094,i%8?left:right)
      }
      return
    }
    if(i===0&&bar%8===0)drum('brass',title?.08:.114)
    if(!title){
      const fill=end&&i>=12
      if('x.....x.x..x....'[i]==='x'||(final&&i===3))drum('drum',.228)
      if(i===4||i===12)drum('clap',.15,1.08)
      if(!fill&&i%2===0)drum('hat',i%4?.087:.039,i%4?1:1.45,right)
      if(i===7||i===13)drum('wood',.082,i===13?1.31:1,left)
      if((bar%4===2||final)&&i===10)drum('clap',.054,1.29)
      if(fill&&(bar%8===7||i!==13))drum('tom',.146,[1.43,1.25,1.08,.88][i-12])
    }else{
      if(i===0||i===10)drum('tom',.148,.77)
      if(i===4||i===12)drum('wood',.088,1.07,left)
      if(i%4===2)drum('hat',.05,.94,right)
    }
    const bass=(title?'0.....1.0...2...':final?'0.2.1.0.0.2.1.20':'0..2..1.0.21..2.')[i]
    if(bass!=='.'){
      const root=chord[+bass]+(title?12:0)
      tone('bass',root,bass==='0'?2.8:1.5,bass==='0'?.202:.136,b,.004,bass==='0'?4:0)
      tone('sine',root,1.6,.066)
    }
    const pick=(bridge?'..23.4.3.42.4.32':'..3..4..2..3.4..')[i]
    if(pick!=='.'){
      const n=chord[+pick]
      tone('string',n+12,title?5:3,title?.121:.076,i%2?left:right,.002,-.55)
      if((final||bridge)&&i%2)tone('string',n,2.2,.057,left)
    }
    if(!title&&!bridge&&(i===2||i===10)){
      tone('chip',chord[3],1.18,.046,left)
      tone('chip',chord[4],1.14,.038,right)
    }
    if(notes[i]){
      const [n,len]=notes[i]
      const pluck=bridge||(title&&bar%2===0)
      const lead=pluck?'string':rising||title?'dizi':'chip'
      if(!pluck&&len>=3){
        this.note(t,'dizi',n+key-2,d*.35,.079,this.melody)
        drum('wind',.046,1.8,left)
      }
      tone(lead,n,pluck?len+2:len+.36,pluck?.174:.126,this.melody,pluck?.002:.008,len>2?-1.5:0)
      if(pluck&&len>=3){
        for(let j=1;j<4;j++)this.note(t+d*j*.48,'string',n+key,d*1.35,.085-j*.009,this.melody)
      }
      if(final||rising)tone('chip',n-12,len+.18,.042)
      if(i===0||len>2)tone('chime',n+12,2,.053,right)
    }
  }
  // Score the clear sequence once. Only the lighter refrain is looped.
  celebration(t,d,k,theme){
    const {intro,beats,refrain,key}=theme,grand=this.name==='coronation'
    const b=this.song,left=this.west,right=this.east
    const tone=(w,n,len,v,out=b,slide=0,delay=0)=>
      this.note(t+delay,w,n+key,len*d,v,out,w==='dizi'?.012:.004,slide)
    const drum=(name,v,speed=1,out=b,delay=0)=>this.sample(t+delay,name,v,speed,out)
    if(k<intro.length){
      const title=grand?40:20,score=intro.length-4
      const chord=voicings[beats[Math.floor(k/4)]]
      const crash=k===0||k===title||k===score
      if(crash){
        drum('taiko',.32,k===0?.88:1.07)
        drum('gong',k===title?.285:.192,grand?.94:1.12)
        drum('thump',.255,.87)
        // Sweep the chord from left to right, striking the higher strings last.
        for(let j=0;j<4;j++)tone('string',chord[j+2]+12,7,.133,j<2?left:right,-.33,j*.019)
      }
      if(k===7||k===title-1)drum('wind',.5,.68)
      if(k===8){drum('chips',.17,1.5);drum('tom',.19,1.15)}
      if(grand&&k===20){drum('thump',.39,.77);drum('taiko',.29)}
      if(grand&&k===28){
        drum('bloom',.34,1,left);drum('bloom',.29,.74,right,.07)
        drum('brass',.161,1.07)
      }
      if(k%4===0)tone('bass',chord[0],4.5,crash?.214:.17,b,crash?6:0)
      if(k<title&&[2,3,6,7].includes(k%8))drum('tom',k%2?.117:.165,1.36-k%8*.072,k%2?left:right)
      if(k%8===0&&!crash)drum('taiko',.196,1.04)
      if(k>=title+4&&k<score){
        // Fine ticks fill the bonus count, with a rest before the last downbeat.
        const j=k-title-4
        if(k!==score-1){
          tone('chime',[62,64,66,69,71,74,76,78,81,83,86,88,90,93,95,98][j],3,.091,j%2?right:left)
          drum('wood',.079,1.02+j*.04)
        }
      }
      const note=intro[k]
      if(note){
        const [n,len]=note
        tone(grand?'dizi':'chip',n,len+.19,.144,this.melody,len>2?-1.5:0)
        tone(grand?'chip':'dizi',n-12,len+.24,.069)
        if(len>=3)tone('chime',n+12,4.6,.079,right)
        if(crash||k===8)tone('dizi',chord[3]+12,len+.21,.076,left)
      }
      return
    }
    const j=k-intro.length,i=j%16,bar=Math.floor(j/16)%refrain.length
    const {chord,notes}=refrain[bar]
    const plucked=grand?bar>=8&&bar<12:bar%4>=2
    if(grand){
      // Flute, quiet sustained double stops and a breathing half-time pulse.
      if(i===0||i===10)drum('taiko',i?.109:.148,i?1.27:1.04)
      if(i===4||i===12)drum('wood',.069,.92,right)
      if(i===0){
        for(const n of [3,4])this.note(t,'reed',chord[n]+12+key,1.96,.053,n===3?left:right,.24)
        if(bar===0||bar===8)drum('gong',.091,1.16)
      }
      if(bar%4===3&&i>=13)drum('tom',.093,(18-i)*.19+.49)
    }else{
      if([0,6,8,11].includes(i))drum('drum',i%8?.102:.177,1.07)
      if(i===4||i===12)drum('clap',.113,1.06)
      if(i%4===2)drum('hat',.078,1.09,left)
      if(i%8===3||i%8===6)drum('wood',.067,i%2?.91:1.17,right)
    }
    const bass=(grand?'0.....1.2...1...':'0..2.1..0..2..1.')[i]
    if(bass!=='.')tone('bass',chord[+bass],grand?5.5:2.7,.165)
    const pick=(grand?'2.3.4.5.4..3.4.3':'..3..4.2..3..4.5')[i]
    if(pick!=='.'){
      tone('string',chord[+pick]+12,4.5,grand?.096:.081,i<8?left:right,-.4)
      if(grand&&i===6)tone('chime',chord[+pick]+24,6,.048,right)
    }
    if(notes[i]){
      const [n,len]=notes[i]
      if(plucked){
        tone('string',n,len+3,.176,this.melody,-.8)
        if(len>2)for(let m=1;m<=3;m++)tone('string',n,1.65,.102-m*.013,left,0,.054*m)
      }else{
        tone('dizi',n,len+.21,.119,this.melody,len>=3?-1.6:0)
        if(!grand||bar>=12)tone('chip',n-12,len*.94,.055)
      }
      if(len>=3)tone('chime',n+12,4,.046,right)
    }
  }
  fx(name){
    const c=this.ctx
    if(!c||!this.enabled||this.paused||!this.effects)return
    const t=c.currentTime+.003,b=this.effects
    const gap={step:.110,hit:.052,punch:.098,kick:.124,danger:.64,shatter:.14,launch:.13,ready:.48}[name]??.075
    if(t-this.last[name]<gap)return
    const chain=t-this.last.hit<.44
    this.last[name]=t
    const sample=(sound,v,rate=1,delay=0)=>this.sample(t+delay,sound,v,rate,b)
    const note=(w,n,len,v,slide=0,delay=0)=>this.note(t+delay,w,n,len,v,b,.003,slide)
    const chimes=(ns,spacing=.062,volume=.115,len=.41,start=0)=>{
      ns.forEach((n,i)=>note('chime',n,len,volume,0,start+i*spacing))
    }
    switch(name){
      case 'charm':
        sample('wood',.095,1.58)
        chimes([86,81,89],.085,.138,.51)
        note('sine',93,.61,.076,0,.18)
        break
      case 'warp':
        sample('wind',.44,.91)
        for(const [i,n] of [72,65,60,65,72,84].entries())
          note('dizi',n,.095,.096,i<3?5:-5,.044*i)
        break
      case 'switch':
        sample('wood',.188,.69);sample('wood',.135,1.2,.049)
        note('chip',69,.069,.092,0,.034)
        note('chip',76,.092,.088,0,.113)
        break
      case 'cut':
        sample('clap',.192,1.77);sample('chips',.204,2.2)
        note('string',67,.183,.186,21)
        note('triangle',55,.12,.106,18,.052)
        break
      case 'boost':
        sample('wind',.39,1.1)
        note('chip',72,.094,.088,-17)
        note('chip',79,.107,.068,-12,.068)
        break
      case 'select':
        sample('wood',.076,1.34)
        chimes([74,81],.055,.127,.19)
        break
      case 'go':
        sample('brass',.27);sample('drum',.26)
        chimes([62,69,74,77,81,86],.056,.13)
        break
      case 'step':
        sample('tom',.046,1.77);sample('hat',.019,1.4)
        break
      case 'punch':
        sample('wind',.46,2.4)
        note('triangle',48,.095,.076,15)
        break
      case 'kick':
        sample('wind',.54,1.5);sample('hat',.057,1.4)
        note('chip',53,.105,.055,-13)
        break
      // Time the passing air to the extended limb. Contact sounds are
      // triggered separately so missed blows never get a hit accent.
      case 'cross':
        sample('wind',.54,1.75)
        note('triangle',42,.133,.107,20,.014)
        break
      case 'crossHit':
        sample('thump',.458,.87);sample('clap',.17,1.47)
        sample('wood',.125,.72,.017)
        note('bass',36,.17,.128,17)
        note('string',69,.23,.148,4,.023)
        break
      case 'upper':
        sample('wind',.58,.92)
        note('chip',50,.085,.056,-15,.031)
        note('chip',65,.081,.067,-15,.103)
        break
      case 'upperHit':
        sample('thump',.51,1.17);sample('taiko',.32,1.3)
        sample('clap',.23,1.85,.012)
        note('chip',74,.123,.121,-17,.015)
        note('string',81,.39,.136,-5,.084)
        break
      case 'sweep':
        sample('hat',.12,.67)
        sample('wind',.57,.88)
        note('chip',39,.143,.069,21,.045)
        break
      case 'sweepHit':
        sample('thump',.46,.84);sample('wood',.192,.53)
        sample('tom',.22,.81,.061)
        note('bass',31,.23,.151,23)
        note('string',57,.23,.138,9,.04)
        break
      case 'wheel':
        // Pivot, then a second, sharper rush as the heel comes round.
        sample('wind',.44,1.74)
        sample('wind',.62,1.34,.089)
        note('triangle',64,.142,.106,-15,.033)
        note('chip',69,.088,.05,12,.119)
        break
      case 'wheelHit':
        sample('thump',.51,.95);sample('clap',.217,1.12)
        sample('brass',.153,1.41,.024)
        note('bass',34,.224,.154,24)
        note('string',74,.25,.163,8,.016)
        note('chip',62,.13,.077,12,.093)
        break
      case 'hit':
        this.chain=chain?(this.chain+1)%5:0
        sample('thump',.41,1+.063*this.chain);sample('clap',.16,1.7)
        note('bass',32,.179,.153,25)
        note('string',[62,65,67,69,72][this.chain],.25,.145,3,.018)
        break
      case 'launch':
        sample('wind',.37,.78)
        note('chip',53,.143,.078,-19)
        note('chip',42,.121,.062,17,.125)
        break
      case 'shatter':
        sample('chips',.304);sample('thump',.262,.81)
        sample('wood',.102,1.34,.054);sample('chips',.107,1.55,.09)
        break
      case 'hurt':
        sample('thump',.36,.69);sample('tom',.235,.63)
        note('chip',39,.18,.13,21)
        note('chip',36,.22,.109,13,.103)
        break
      case 'danger':
        for(const start of [0,.119])note('chip',77,.081,.069,-7,start)
        break
      case 'seal':
        sample('wood',.17,.69);sample('tom',.145,1.28)
        chimes([69,74,81],.056,.155,.55)
        break
      case 'big':
        sample('brass',.208,1.23);sample('drum',.203)
        chimes([67,69,74,77,81,86],.066,.142,.54)
        chimes([62,69,74],.126,.127,.57,.18)
        break
      case 'ready':
        chimes([81,86,88,86],.074,.128,.39)
        break
      case 'burst':
        sample('brass',.27,.84);sample('wind',.56,.57)
        note('bass',44,.27,.12,26)
        sample('thump',.32,.58,.095);sample('drum',.31,.83,.1)
        chimes([62,65,67,69,72,74,77,81,86],.036,.111,.51,.082)
        break
      case 'clear':
        sample('brass',.204)
        chimes([62,69,74,77,81,86],.09,.176,.6)
        for(let i=0;i<3;i++)sample('tom',.188,.91+i*.26,.09+i*.17)
        break
      case 'lose':
        sample('brass',.242,.67);sample('thump',.237,.62)
        for(const [i,n] of [74,72,69,65,62].entries()){
          const at=.132+i*.172
          note('dizi',n,i===4?.65:.18,.118,i===0?6:0,at)
          note('string',n-12,.47,.154,0,at)
        }
        sample('tom',.276,.66,.82)
        chimes([62,69,77],.074,.112,.77,.82)
        break
      case 'win':
        sample('brass',.241)
        for(const [i,n] of [62,67,69,74,77,74,81,83,81,86].entries()){
          note('chip',n,i===9?.56:.141,.108,i===9?-2:0,i*.115)
          if(i%2===0)sample('tom',.173,.85+i*.08,i*.115)
        }
        sample('brass',.2,1.19,1.03)
        chimes([62,69,74,78,81,86],.055,.144,.86,1.02)
        break
    }
  }
}
