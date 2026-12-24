// Night market architecture. The playfield is a transparent opening, even at 2x.
const schemes=[
  {sky:['#101436','#2e275b','#542454'], roof:['#181638','#352450','#604070','#93667e'], wood:['#311733','#692338','#a3414a'],
   metal:['#70404b','#b3704d','#e5ad67'], lamp:['#701737','#bb1c39','#f24532','#ff8541','#ffd771'],
   signs:[['夜市','#ff456e','#ffd395'],['小吃','#0abbc8','#90fff0']]},
  {sky:['#0b1432','#132c58','#124057'], roof:['#111833','#173655','#255975','#459ba4'], wood:['#181837','#3b2348','#694666'],
   metal:['#345064','#519194','#92d5b9'], lamp:['#6d1042','#a91754','#ee375e','#ff8174','#ffcc8a'],
   signs:[['九龍','#1ea3ee','#9ffaff'],['水門','#eb459c','#ffb798']]},
  {sky:['#18112f','#412053','#742844'], roof:['#251531','#49204a','#813858','#be5968'], wood:['#351333','#74203b','#bd3752'],
   metal:['#7a4540','#ce7b3d','#ffce60'], lamp:['#8d1a36','#ca352a','#fc6e27','#ffad37','#ffe893'],
   signs:[['天龍','#ef6818','#ffe893'],['龍拳','#f02d58','#ffbf83']]},
  {sky:['#061729','#0c3e3e','#244840'], roof:['#0d1d29','#17413f','#327263','#689872'], wood:['#102638','#264348','#406966'],
   metal:['#456853','#8aae6c','#fce68e'], lamp:['#086059','#17946a','#55cf79','#bbeb87','#fffca7'],
   signs:[['翠玉','#3cd095','#c0ffe4'],['竹林','#6fb342','#f6fe8f']]},
  {sky:['#091128','#152059','#4a396a'], roof:['#0a1630','#1d3063','#37599b','#609fd1'], wood:['#18183b','#2b3761','#405a81'],
   metal:['#415891','#4999ca','#97eeff'], lamp:['#914238','#ce651a','#ffa621','#ffdb68','#ffffe9'],
   signs:[['雷光','#0e95ff','#b7f6ff'],['港市','#fa8b1c','#ffe891']]},
  {sky:['#100f36','#30255a','#4d3982'], roof:['#161331','#2a2657','#544482','#9185c1'], wood:['#261b40','#3f2a60','#5c3d7f'],
   metal:['#555488','#828ac6','#c0eaff'], lamp:['#422c94','#794cdf','#b57af2','#efa3ee','#fff6d8'],
   signs:[['双月','#7c61ff','#fcdffe'],['月橋','#427cff','#c6fffe']]},
  {sky:['#230e22','#641634','#ad3939'], roof:['#290f29','#59172f','#983336','#ec6a33'], wood:['#370820','#96132b','#bf3132'],
   metal:['#873134','#d36c21','#ffe17b'], lamp:['#9c1420','#e33119','#fa7320','#ffb62b','#fffba8'],
   signs:[['鳳凰','#fb2630','#fff3b5'],['天宮','#ff6c15','#fff3ad']]},
  {sky:['#07091c','#16142c','#35223f'], roof:['#0a0b1b','#19192a','#323044','#766058'], wood:['#100f1f','#352232','#754037'],
   metal:['#805335','#bb8e48','#ffe29b'], lamp:['#6e173a','#97213c','#ef244d','#ff6a55','#ffd898'],
   signs:[['無極','#ea9c25','#fff1b4'],['王城','#e63749','#ffd277']]}
]

// Stroke coordinates for small upright glass-tube signs. Letters never mirror.
const glyphs={
  夜:[[7,0,8,2],[1,3,15,3],[6,5,1,10],[4,8,4,16],[10,5,6,10],[9,7,14,7,14,8,11,13,7,16],[10,9,11,10],[8,11,12,15,15,16]],
  市:[[7,0,9,2],[1,4,15,4],[8,4,8,16],[3,13,3,7,13,7,13,13,11,13]],
  小:[[8,1,8,15,6,15],[4,6,3,9,1,12],[12,6,15,12]],
  吃:[[1,12,1,4,5,4,5,11,1,11],[10,1,7,6],[9,4,15,4],[8,8,14,8,8,14,9,15,15,15,15,13]],
  水:[[8,0,8,15,6,15],[1,6,6,6,4,11,1,14],[14,4,10,8],[8,4,11,10,15,14]],
  門:[[2,16,2,1,7,1,7,7,2,7],[2,4,7,4],[14,7,9,7,9,1,14,1,14,16,12,16],[9,4,14,4]],
  九:[[6,1,6,8,5,12,1,16],[1,5,11,5,10,14,11,15,15,15,15,12]],
  天:[[2,2,14,2],[1,7,15,7],[8,2,8,7,6,12,1,15],[8,7,10,12,15,15]],
  龍:[[4,0,4,2],[1,2,7,2],[2,4,3,6],[6,4,5,6],[1,7,7,7],[2,16,2,9,6,9,6,16],[2,11,6,11],[2,13,6,13],
    [9,0,9,4,14,4,14,7,9,7,9,15,10,16,15,16,15,14],[9,1,15,1],[9,9,14,9],[9,11,14,11],[9,13,14,13]],
  拳:[[4,0,5,2],[12,0,11,2],[2,3,14,3],[1,6,15,6],[8,0,7,4,5,7,1,10],[10,6,15,10],
    [5,9,11,8],[4,11,12,11],[2,13,14,13],[8,9,8,16,6,16]],
  翠:[[1,1,6,1,6,6,5,6],[1,2,2,3],[1,6,4,4],[9,1,14,1,14,6,13,6],[9,2,10,3],[9,6,12,4],
    [7,7,8,8],[1,8,15,8],[5,9,2,12],[5,10,7,11],[12,9,9,12],[12,10,15,12],[1,13,15,13],[8,12,8,16]],
  玉:[[2,1,14,1],[8,1,8,15],[2,7,14,7],[11,10,13,12],[1,15,15,15]],
  竹:[[4,0,1,6],[3,4,7,4],[5,4,5,15],[11,0,8,6],[10,4,15,4],[13,4,13,16,11,16]],
  林:[[1,5,7,5],[4,1,4,16],[4,6,1,12],[4,7,7,10],[8,5,15,5],[11,1,11,16],[11,6,7,13],[11,6,15,13]],
  雷:[[3,1,13,1],[1,6,1,3,15,3,15,6],[8,1,8,8],[3,5,6,5],[3,7,6,7],[10,5,13,5],[10,7,13,7],
    [2,16,2,9,14,9,14,16],[2,12,14,12],[2,15,14,15],[8,9,8,15]],
  光:[[8,0,8,7],[2,2,5,5],[14,2,11,5],[1,7,15,7],[6,7,5,12,1,16],[10,7,10,15,11,16,15,16,15,13]],
  港:[[1,1,3,3],[1,6,3,7],[3,10,1,15],[5,3,15,3],[8,0,8,7],[12,0,12,7],[4,7,15,7],[8,7,4,11],[12,7,15,10],
    [7,9,12,9,12,12,7,12],[7,10,7,15,14,15,14,13]],
  双:[[1,3,7,3,6,8,4,12,1,15],[2,6,7,13],[8,2,15,2,14,7,12,11,7,16],[9,4,11,10,15,16]],
  月:[[1,16,3,12,3,1,13,1,13,16,11,16],[3,6,13,6],[3,10,13,10]],
  橋:[[1,5,6,5],[3,1,3,16],[3,6,1,11],[3,7,5,9],[7,2,14,1],[6,4,15,4],[10,2,9,5,6,7],[12,4,15,7],
    [9,6,12,6,12,8,9,8,9,6],[6,16,6,10,15,10,15,16,14,16],[9,12,12,12,12,14,9,14,9,12]],
  鳳:[[0,16,2,12,2,1,14,1,14,14,15,16,16,13],[4,3,12,3],[8,3,7,5],[4,11,4,5,11,5,11,9,4,9],
    [4,7,11,7],[4,11,12,11],[4,13,12,13,12,16,11,16],[4,15,3,16],[6,15,6,16],[9,15,9,16]],
  凰:[[0,16,2,12,2,1,14,1,14,14,15,16,16,13],[8,2,7,4],[5,4,11,4,11,8,5,8,5,4],[5,6,11,6],
    [4,10,12,10],[5,12,11,12],[8,10,8,15],[4,15,12,15]],
  宮:[[7,0,8,2],[1,6,1,3,15,3,15,6],[4,5,12,5,12,8,4,8,4,5],[8,8,7,11],[3,16,3,11,13,11,13,16],[3,15,13,15]],
  無:[[5,0,1,4],[4,2,14,2],[1,6,15,6],[1,10,15,10],[4,2,4,10],[7,2,7,10],[10,2,10,10],[13,2,13,10],
    [3,12,1,16],[6,12,7,15],[9,12,11,15],[13,12,15,16]],
  極:[[1,5,5,5],[3,1,3,16],[3,6,0,11],[3,7,5,9],[6,1,15,1],[10,1,9,4,11,4,11,13,10,13],
    [6,5,9,5,9,11,6,11,6,5],[12,5,15,5,14,9,12,12],[12,7,15,12],[5,15,15,15]],
  王:[[2,1,14,1],[8,1,8,15],[2,7,14,7],[1,15,15,15]],
  城:[[1,6,5,6],[3,1,3,13],[0,14,5,12],[4,16,6,11,6,4,15,4],[6,8,9,8,9,13,8,13],
    [11,0,11,6,12,12,14,16,15,16,15,13],[13,1,15,2],[14,7,12,12,9,16]]
}

const {round,abs,sin,sqrt}=Math
function brushes(c){
  const box=(color,x,y,w=1,h=1)=>{
    c.fillStyle=color
    c.fillRect(round(x),round(y),w,h)
  }
  function line(color,...points){
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y
      const n=Math.max(abs(dx),abs(dy),1)
      for(let j=0;j<=n;j++)box(color,x+dx*j/n,y+dy*j/n)
    }
  }
  function glow(color,x,y,r){
    const g=c.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,color+'8a');g.addColorStop(.56,color+'38');g.addColorStop(1,color+'00')
    c.save();c.globalCompositeOperation='lighter'
    box(g,x-r,y-r,r*2,r*2);c.restore()
  }
  function diamond(color,x,y,r){
    for(let j=-r;j<=r;j++)box(color,x-r+abs(j),y+j,(r-abs(j))*2+1)
  }
  return {c,box,line,glow,diamond}
}

function bamboo(b,x,y,h,dx,tone){
  const {box,c}=b
  const pieces=abs(dx)+1
  for(let i=0;i<pieces;i++){
    const q=x+i*Math.sign(dx)
    const top=round((i+1)*h/pieces),len=top-round(i*h/pieces)
    box(tone[0],q-3,y-top,8,len)
    box(tone[1],q-2,y-top,6,len)
    box(tone[2],q+2,y-top,1,len)
  }
  for(let i=4;i<h;i+=21){
    const q=round(x+i*dx/h)
    box(tone[0],q-4,y-i,10,3)
    box(tone[2],q-3,y-i,9)
    const dir=i%42===4?1:-1
    c.beginPath()
    for(const s of [-1,0,1]){
      const a=q+dir*(20-abs(s)*5),j=y-i-7+s*7
      c.moveTo(q,y-i);c.lineTo(q+dir*10,y-i-6+s*4)
      c.lineTo(a,j);c.lineTo(q+dir*8,y-i-2+s*3);c.closePath()
    }
    c.fillStyle=tone[2];c.fill()
  }
}

function moon(b,x,y,r,phase){
  b.glow('#4a58ad',x,y,r*2)
  for(let j=-r;j<=r;j++){
    const w=round(sqrt(r*r-j*j))
    const dy=j+r*.35
    const last=phase&&abs(dy)<r?round(r*.44-sqrt(r*r-dy*dy)):w
    const width=Math.max(0,w+Math.min(w,last)+1)
    if(width)b.box(j>r*.6?'#7773b9':'#b0b0e9',x-w,y+j,width)
  }
}

// Draw the scenery beneath the stepped rim. The caller masks it with the
// occupied floor, allowing a single cached texture per change to territory.
export function drawVoid(c,stage){
  const b=brushes(c),{box,line,glow,diamond}=b
  const {sky,roof,metal,lamp}=schemes[stage]||schemes[0]
  c.save()
  c.beginPath();c.rect(62,90,836,396);c.clip()
  c.translate(62,90)
  const horizon=c.createLinearGradient(0,0,0,396)
  horizon.addColorStop(0,sky[0]);horizon.addColorStop(.5,sky[1]);horizon.addColorStop(1,sky[0])
  box(horizon,0,0,836,396)
  for(let i=0;i<240;i++)box(roof[i%19===0?3:2],i*87%836,(i*i*7+i*53)%396)
  if(stage===5){
    // The moon and its broken reflection between the halves of the bridge.
    moon(b,418,37,22,0)
    for(let x=340;x<=496;x++){
      const n=round(sqrt(Math.max(0,80**2-(x-418)**2)))
      for(const y of [140,376]){
        box(roof[0],x,y-n,1,18)
        box(metal[1],x,y-n)
        box(roof[2],x,y-n+2,1,4)
        box(roof[2],x,y-n+16)
        if(x%11===0)box(metal[1],x,y-n-7,2,7)
        box(metal[0],x,y-n-6)
      }
    }
    for(let i=0;i<25;i++){
      const w=round(20-abs(i-12)*1.3)
      box(i%2?roof[2]:metal[1],418-w+6*sin(5*i),328+i*3,w*2)
      box(metal[2],408+i*9%23,328+i*3,i%5+1)
    }
    for(let i=0;i<33;i++)box(roof[3],346+i*29%132,319+i*11%75,i%12+3)
  }
  if(stage===7){
    c.strokeStyle=roof[1];c.lineWidth=1;c.beginPath()
    for(let i=-400;i<836;i+=16){
      c.moveTo(i,0);c.lineTo(i+396,396)
      c.moveTo(i,396);c.lineTo(i+396,0)
    }
    c.stroke()
    for(let y=18;y<396;y+=36)for(let x=22;x<836;x+=44){
      diamond(metal[0],x,y,10);diamond(roof[0],x,y,9)
      diamond(metal[0],x,y,6);diamond(roof[0],x,y,5);diamond(lamp[1],x,y,3)
      box(metal[1],x,y-1,1,2)
    }
  }
  for(const right of [false,true]){
    c.save()
    if(right){c.translate(836,0);c.scale(-1,1)}
    if(stage===4){
      // Lightning, a crane, wet quayside and blue light trails on the harbor.
      glow('#2949aa',70,174,82)
      const bolt=[66,65,39,125,67,110,45,157,66,146,31,211]
      line('#6999ff',...bolt)
      line('#83c5ff',68,65,41,125,69,110,47,157,68,146,31,211)
      line(roof[3],46,155,22,159,19,186,9,190)
      for(let i=0;i<15;i++){
        const h=i*17%33
        box('#070c23',i*12,224-h,13,h+10)
        box(roof[2],i*12+4,227-h,3,h/2|0)
        box(metal[1],i*12+4,227-h,2,2)
      }
      for(let y=231;y<304;y+=3){
        box(roof[1],0,y,220,3)
        for(let i=0;i<11;i++)box(i%3?roof[2]:metal[1],(y*9+i*31)%170,y,(i+y)%13+1)
      }
      for(const a of [0,6,7]){
        const tint=a===0?metal[1]:'#090f28'
        line(tint,66+a,230,89+a,133,112+a,230)
        line(tint,52,171+a,204,171+a)
        line(tint,82,172+a,92,134+a,199,172+a)
      }
      for(let i=0;i<14;i++)line(roof[2],55+i*10,177,60+i*10,171,65+i*10,177)
      for(const i of [0,1]){
        box('#080c20',147+9*i,177,1,24)
        box(i?lamp[2]:lamp[1],143,200+i*6,19,6)
      }
      glow(lamp[2],92,132,13);box(lamp[4],91,131,3,2)
      for(let i=0;i<68;i++){
        const x=(i*17)%230,y=76+(i*79)%228
        line('#7f98ed44',x,y,x-2,y+6)
      }
    }
    for(const y of [0,288]){
      if(stage===3){
        const shadow=['#031629','#123337','#1e5051']
        const front=['#061222','#185044','#47886a']
        for(let i=0;i<11;i++)bamboo(b,i*19,128+y,152,(i%3-1)*12,shadow)
        glow('#598126',46,48+y,55)
        for(const [x,a] of [[22,7],[56,-11],[107,8],[166,-5]])bamboo(b,x,130+y,154,a,front)
        for(let i=0;i<16;i++){
          const x=6+i*69%187,t=y+3+i*23%111
          glow('#c8ea57',x,t,5);box('#fcffa1',x,t,2,1)
        }
      }else if(stage===6){
        glow('#c42814',93,49+y,100)
        // Receding lacquered gates topped with gilt caps.
        for(let i=2;i>=0;i--){
          const x=56+i*14,w=41-12*i,t=y+17+i*18
          for(const q of [x-w+13,x+w-14]){
            box('#230b24',q-2,t,9,108+y-t)
            box('#9f2b1b',q-1,t,5,102+y-t);box('#de451d',q+2,t,1,102+y-t)
            box('#61211e',q-2,t+30,9,21)
            box(metal[1],q-2,t+30,9,2)
          }
          box('#3f1226',x-w,t+13,2*w,6);box('#b83e23',x-w,t+14,2*w,3)
          for(let k=-w-6;k<=w+6;k++){
            const h=t-round(6*(k/w)**4)
            box('#180818',x+k,h,1,9)
            box(metal[1],x+k,h);box('#8d2517',x+k,h+6,1,3)
          }
          diamond('#410f1f',x,t+12,8);diamond(metal[2],x,t+12,6);diamond('#b72c16',x,t+12,4)
        }
        for(let i=0;i<44;i++)box(i%6?lamp[2]:lamp[4],7+i*67%197,y+5+(i*i*7+i*33)%103,1,2)
      }else if(stage===7){
        for(let i=0;i<9;i++){
          const x=i*20,t=y+69-round(sin(.7*i)*18)
          box('#090917',x,t,20,54)
          box(metal[1],x,t,20)
          box('#151121',x+3,t+3,14,31)
          box(metal[0],x+3,t+3,14)
          box('#090917',x+3,t-12,13,12);box(metal[1],x+3,t-12,13)
          glow(lamp[1],x+10,t+12,13)
          box(lamp[1],x+8,t+9,4,8);box(lamp[3],x+10,t+10,1,7)
        }
      }
    }
    c.restore()
  }
  box('#02051957',0,0,836,396)
  c.restore()
}

export function drawFrame(c,stage=0){
  const {sky,roof,wood,metal,lamp,signs}=schemes[stage]||schemes[0]
  const ink='#090b20', night='#0a0d24', plum='#20152f'
  const b=brushes(c),{box,line,glow,diamond}=b
  function skyLine(right){
    const g=c.createLinearGradient(0,110,0,405)
    sky.forEach((a,j)=>g.addColorStop(j/2,a))
    box(g,0,73,60,421)
    const seed=stage*7+(right?22:0)
    for(let i=0;i<29;i++)box(i%3?roof[2]:metal[1],(i*13+seed*9)%54,100+i*i%227)
    const rows=right?[[0,125,13],[12,192,16],[25,249,14],[42,172,17],[34,299,13]]:
                     [[0,177,14],[14,155,9],[25,211,12],[37,190,9],[46,276,10]]
    for(const [x,y,w] of rows){
      box(roof[0],x,y,w,365-y)
      box(roof[0],x+2,y-3,w-5,3)
      box(roof[0],x+4,y-11,1,8);box(lamp[1],x+4,y-11)
      box(roof[1],x,y,w)
      for(let j=3;j<364-y;j+=6){
        for(let i=2;i<w-2;i+=4){
          const n=(i+seed+3*j*(i+x+1))%17
          const tint=n<3?metal[0]:n<9?roof[1]:n<11?roof[2]:sky[0]
          box(tint,x+i,y+j,2,n%2?3:1)
        }
      }
    }
    // Receding neon reflections on water between the houses.
    for(let j=0;j<26;j++){
      const x=(j*13+seed)%53
      box(j%4?roof[2]:metal[1],x,333+j*2,3+(j*7)%11)
    }
    for(let j=0;j<3;j++){
      const y=154+j*77+(right?9:0)
      for(let i=0;i<55;i++){
        const z=round(y+sin(i/55*Math.PI)*9+i*(j%2?-.23:.12))
        box(ink,i,z)
        if((i+seed)%8===0){
          box(ink,i,z+1,1,2);box(lamp[1],i-1,z+3,3,2)
          box(lamp[3],i,z+3,1,2)
        }
      }
    }
  }
  // Curving ridgelines, rounded tiles, rafters and bronze corner finial.
  function eave(y,width){
    const lift=x=>round(14*Math.pow(x/width,3))
    box(ink,0,y+6,width-13,16)
    box(wood[1],0,y+15,width-16,4)
    box(wood[2],0,y+15,width-16)
    for(let x=0;x<width-11;x+=9){
      const dy=y-lift(x)
      box(ink,x,dy+12,8,7);box(wood[0],x,dy+12,7,6)
      box(wood[1],x+1,dy+14,5,2)
      box(metal[0],x+1,dy+17,4)
    }
    for(let x=0;x<width;x++){
      const top=y-lift(x),thick=16-round(x/width*5)
      box(ink,x,top-3,1,thick+4)
      box(roof[0],x,top-1,1,thick-3)
      box(roof[2],x,top)
      box(roof[1],x,top+1,1,2)
      box(roof[1],x,top+thick-6,1,3)
      box(metal[0],x,top+thick-3)
      box(metal[1],x,top+thick-2)
    }
    for(let x=0;x<width-2;x+=7){
      const base=y-lift(x+2)+10-round(x/width*5)
      line(roof[2],x+4,y-lift(x+4)+1,x,base)
      line(roof[3],x+3,y-lift(x+3)+2,x,base)
      box(ink,x-1,base,6,4)
      box(roof[2],x,base,4,3);box(roof[3],x+1,base,2)
      box(roof[0],x+1,base+1,2,2)
    }
    line(metal[1],width-6,y-9,width-1,y-16,width-1,y-19)
    line(metal[2],width-5,y-11,width-2,y-15)
    diamond(metal[1],width-1,y-19,2)
    box(metal[2],width-2,y-20,2)
  }
  function lantern(x,y,rx,ry,cord){
    const small=rx<10
    box(ink,x-1,y-ry-cord,3,cord)
    box(metal[0],x,y-ry-cord,1,cord)
    glow(lamp[1],x,y,rx*3)
    const tassel=small?6:13,cap=round(rx*.52)
    box(lamp[0],x-2,y+ry+3,5,tassel+3)
    for(let i=-2;i<=2;i++)box(i%2?lamp[1]:lamp[2],x+i,y+ry+6,1,tassel-abs(i))
    diamond(lamp[1],x,y+ry+5,small?2:3)
    diamond(metal[2],x,y+ry+5,1)
    for(let j=-ry;j<=ry;j++){
      const w=round(rx*sqrt(1-(j/(ry*1.13))**2)),row=j+ry
      box(ink,x-w-1,y+j,2*w+3)
      box(lamp[0],x-w,y+j,2*w+1)
      box(lamp[1],x-w+1,y+j,w*2-3)
      if(abs(j)<ry-1){
        const r=w-3
        box(lamp[row%(small?3:5)?2:1],x-r,y+j,r*2+1)
        if(abs(j)<ry*.74)box(lamp[row%(small?3:5)?3:2],x-round(r*.66),y+j,round(r*1.18))
        if(!small&&row%5===1)box(lamp[3],x-r+1,y+j,r*2-3)
      }
    }
    for(const z of [y-ry-3,y+ry]){
      box(ink,x-cap-1,z,cap*2+3,4)
      box(metal[0],x-cap,z+1,cap*2+1,2)
      box(metal[2],x-cap+1,z+1,cap*2-1)
    }
    if(!small){
      diamond(lamp[1],x,y,8)
      diamond(lamp[3],x,y,6)
      diamond(lamp[4],x,y,5)
      box(lamp[2],x-1,y-1,3,3)
      box(lamp[4],x-rx+4,y-6,2,2)
    }
    glow(lamp[3],x,y,round(rx*1.2))
  }
  function sign(right){
    const [letters,neon,light]=signs[+right]
    const x=26,y=(right?250:221)+(stage%3)*4
    box(ink,0,y-39,10,161)
    box(roof[1],0,y-39,8,161)
    for(let i=0;i<6;i++){
      box(roof[2],0,y-34+i*25,6,17)
      box(sky[0],0,y-34+i*25,5,16)
      box(roof[3],0,y-32+i*25,4,2)
      box(roof[2],0,y-28+i*25,4)
    }
    for(const j of [y+9,y+55]){
      box(ink,0,j,20,7);box(wood[1],0,j+1,20,2)
    }
    for(const j of [y,y+30,y+60])glow(neon,x,j,33)
    box(ink,x-16,y,33,70)
    box(ink,x-13,y-3,27,76)
    box(metal[0],x-14,y,29,70)
    box(ink,x-13,y+1,27,68)
    box(plum,x-11,y+4,23,62)
    for(const j of [y,y+69]){
      box(neon,x-11,j,23)
      box(light,x-6,j,13)
      diamond(ink,x,j,4)
      diamond(neon,x,j,3)
      diamond(light,x,j,1)
    }
    for(const i of [-13,13]){
      box(neon,x+i,y+2,1,66)
      for(const j of [y+3,y+66])box(light,x+i,j,1,2)
    }
    box(neon,x-9,y+34,19)
    diamond(plum,x,y+34,4)
    diamond(neon,x,y+34,2)
    diamond(light,x,y+34,1)
    c.save()
    c.translate(x+(right?1:0),y+11)
    if(right)c.scale(-1,1)
    for(const ch of letters){
      glow(neon,0,8,18)
      c.translate(-8,0)
      // A subtle second row makes the tubes read well when scaled down.
      c.translate(0,1)
      glyphs[ch].forEach(path=>line(neon,...path))
      c.translate(0,-1)
      glyphs[ch].forEach(path=>line(light,...path))
      c.translate(8,30)
    }
    c.restore()
  }
  function teaHouse(right){
    const y=right?353:367
    box(ink,0,y+6,43,480-y)
    for(let x=0;x<40;x+=18){
      box(wood[0],x,y+11,5,455-y)
      box(wood[1],x+1,y+11,1,455-y)
      if(x===36)break
      box(wood[2],x+5,y+22,12,40)
      for(let j=0;j<7;j++){
        box(j<4?lamp[2]:lamp[1],x+6,y+23+j*6,10,4)
        if(j<3)box(lamp[3],x+6,y+23+j*6,10,2)
        box(wood[0],x+4,y+27+j*6,13,1)
      }
      for(let u=7;u<=15;u+=4)box(wood[0],x+u,y+21,1,43)
      box(wood[0],x+4,y+33,13,2)
    }
    box(wood[0],0,y+63,48,6);box(metal[0],0,y+63,48)
    box(ink,0,y+68,47,4)
    for(let i=4;i<48;i+=9)box(wood[1],i,y+65,3,6)
    box(ink,0,y+72,52,487-y-72)
    for(let i=0;i<54;i+=5)box(roof[1],i,y+76,2,487-y-76)
    eave(y,49)
    lantern(42,y+28,8,10,15)
    lantern(7,y+31,7,9,6)
    eave(459,52)
  }
  function side(right){
    skyLine(right)
    if(stage===3){
      bamboo(b,20,387,261,-10,['#0b1223','#113b36','#2f7654'])
      bamboo(b,38,364,244,10,['#071823','#1b4a38','#58a25d'])
      for(let i=0;i<8;i++){
        const x=7+i*13%44,y=174+i*23
        glow('#99cf2b',x,y,6);box('#fffa83',x,y,2,1)
      }
    }else if(stage===4){
      glow('#346abf',32,186,41)
      line('#c5faff',50,151,17,197,37,187,22,221)
      line('#639afa',49,151,16,198,36,188,22,221)
      for(let i=0;i<36;i++){
        const x=i*13%55,y=104+(i*23)%264
        line('#81b4ee88',x,y,x-2,y+6)
      }
    }else if(stage===5)moon(b,30,187,17,1)
    else if(stage===6){
      for(let i=0;i<4;i++){
        const y=i*12+185
        box('#300c1a',0,y,53,8);box(wood[2],0,y+2,53,4)
        box(metal[1],0,y+2,53);box(metal[2],0,y+5,53)
        box(wood[1],9,y,4,56);box(wood[1],42,y,4,56)
      }
    }else if(stage===7){
      glow(lamp[1],28,199,40)
      for(let i=0;i<4;i++){
        const x=3+13*i,y=i%2?193:183
        box(ink,x,y,13,160);box(metal[1],x,y,13)
        box(roof[1],x+2,y+5,9,44);box(metal[0],x+2,y+4,9)
        box(lamp[1],x+5,y+11,3,10);box(lamp[3],x+6,y+12,1,8)
      }
    }
    box(ink,0,86,17,98)
    box(wood[0],0,86,15,99);box(wood[1],12,86,2,99)
    for(let k=0;k<6;k++)box(ink,0,105+k*14,10,6)
    eave(96,51)
    lantern(5,129,9,12,6)
    lantern(32,right?133:140,15,17,right?16:23)
    sign(right)
    teaHouse(right)
    box(ink,54,73,8,421)
    box(roof[2],54,73,1,421)
    box(roof[1],55,73,1,421)
    box(metal[0],57,73,1,421)
    box(metal[1],58,73,1,421)
    for(const y of [89,182,289,394,485]){
      diamond(ink,57,y,5)
      diamond(metal[1],57,y,4)
      diamond(roof[0],57,y,3)
      diamond(metal[2],57,y,1)
    }
  }
  c.save()
  c.beginPath();c.rect(0,0,960,540);c.rect(62,90,836,396);c.clip('evenodd')
  box(night,0,0,960,540)
  c.save()
  c.beginPath();c.rect(0,73,960,421);c.clip()
  for(const right of [false,true]){
    c.save()
    if(right){c.translate(960,0);c.scale(-1,1)}
    c.beginPath();c.rect(0,73,62,421);c.clip()
    side(right);c.restore()
  }
  box(ink,62,73,836,17)
  box(roof[1],62,73,836,4)
  for(let x=63;x<897;x+=12){
    box(roof[0],x,73,11,7);box(roof[2],x,74,10)
    box(roof[1],x+1,75,8,4)
    box(roof[3],x+3,73,2,3)
    box(ink,x+1,78,9,3);box(roof[2],x+2,78,7,2)
    box(roof[1],x+3,80,5)
  }
  for(const y of [85,490]){
    box(metal[1],62,y,836);box(metal[0],62,y+1,836)
    for(let x=96;x<893;x+=96){
      diamond(ink,x,y,4);diamond(metal[1],x,y,3);diamond(roof[0],x,y,2)
      box(metal[2],x,y)
    }
    for(const x of [62,858]){
      box(metal[2],x,y,40)
      box(metal[0],x+4,y-2,32)
      box(metal[1],x+10,y-3,20)
    }
  }
  c.restore()
  c.restore()
}
