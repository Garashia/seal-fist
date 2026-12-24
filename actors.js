// Chinatown street cast. Two square ink pixels per world unit.
// Build each pose once and draw it with the same anchor, regardless of facing.
const {sin,cos,round,ceil,max,min,abs,floor,sqrt,hypot,PI}=Math
const turn=PI*2
const colors={
  k:'100b24',n:'201535',u:'342551',v:'54427a',m:'746998',s:'c3bedf',w:'fff4e0',f:'ffffff',
  U:'3f1e65',V:'643199',P:'8e43ce',L:'b767f7',J:'eaaaff',
  a:'54203d',b:'872148',c:'b02151',p:'fe2672',r:'ff77a3',h:'ffcac2',
  R:'ba2032',S:'e03126',T:'ff5025',F:'ff842c',A:'ffb563',
  B:'75392d',D:'ae552e',O:'da782a',G:'ffb523',Y:'ffe459',I:'fffaa4',
  o:'99453d',e:'cf6851',t:'f79261',i:'ffc885',
  d:'173059',g:'266584',j:'43b7cb',z:'88fafa',Z:'caffff'
}
const inks=Object.fromEntries(Object.entries(colors).map(([k,c])=>[k,parseInt(c.slice(4)+c.slice(2,4)+c.slice(0,2),16)|0xff000000]))
function pencil(image){
  const {width:W,height:H}=image, px=new Uint32Array(image.data.buffer)
  let ox=W/2,oy=H/2,dir=1
  function at(x,y,fn,s=1){
    const X=ox,Y=oy,D=dir
    ox+=dir*round(x);oy+=round(y);dir*=s
    fn()
    ox=X;oy=Y;dir=D
  }
  function B(c,x,y,w=1,h=1){
    x=ox+dir*round(x)-(dir<0?w-1:0)
    y=oy+round(y)
    const l=max(0,x),r=min(W,x+w),b=min(H,y+h)
    if(r<=l)return
    for(let i=max(0,y);i<b;i++){
      if(r===l+1)px[i*W+l]=inks[c]
      else px.fill(inks[c],i*W+l,i*W+r)
    }
  }
  function O(c,x,y,w,h=w){
    w=round(w);h=round(h)
    for(let j=-h;j<=h;j++){
      const r=floor((w+.39)*sqrt(1-(j/(h+.39))**2))
      B(c,x-r,y+j,2*r+1)
    }
  }
  function L(c,r,...coords){
    for(let i=2;i<coords.length;i+=2){
      const x=coords[i-2],y=coords[i-1],dx=coords[i]-x,dy=coords[i+1]-y
      const length=max(1,ceil(max(abs(dx),abs(dy))))
      for(let j=0;j<=length;j++){
        const u=x+dx*j/length,v=y+dy*j/length
        if(r)O(c,u,v,r)
        else B(c,u,v)
      }
    }
  }
  function P(c,...pts){
    let top=H,bottom=-H
    for(let j=1;j<pts.length;j+=2){
      top=min(pts[j],top);bottom=max(pts[j],bottom)
    }
    for(let y=ceil(top);y<bottom;y++){
      const xs=[]
      for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
        const u=pts[i+1],v=pts[j+1]
        if((u>y)!==(v>y))xs.push(pts[i]+(pts[j]-pts[i])*(y-u)/(v-u))
      }
      xs.sort((a,b)=>a-b)
      for(let i=1;i<xs.length;i+=2){
        const a=ceil(xs[i-1]),b=floor(xs[i])
        B(c,a,y,b-a+1)
      }
    }
    L(c,0,...pts,pts[0],pts[1])
  }
  function Q(c,r,x,y,m,n,u,v){
    const pts=[]
    for(let i=0;i<=16;i++){
      const t=i/16,k=1-t
      pts.push(k*k*x+2*t*k*m+t*t*u,k*k*y+2*t*k*n+t*t*v)
    }
    L(c,r,...pts)
  }
  function star(c,x,y,r){
    B(c,x-r,y,r*2+1);B(c,x,y-r,1,r*2+1)
    O('f',x,y,1)
  }
  // Edge expansion is done once, so fine details like the tassels stay readable.
  function outline(){
    const base=px.slice()
    for(let i=W;i<base.length-W;i++){
      if(!base[i]&&(base[i+1]||base[i-1]||base[i+W]||base[i-W]))px[i]=inks.k
    }
  }
  return {at,B,O,L,P,Q,star,outline}
}

function wheel(d,x,phase,wood){
  const {at,L,O,B}=d
  at(x,-12,()=>{
    O('k',0,0,12)
    O(wood?'D':'u',0,0,10)
    O(wood?'G':'m',0,0,8)
    O(wood?'B':'d',0,0,7)
    O('n',0,0,6)
    for(let i=0;i<(wood?8:5);i++){
      const a=phase+i*turn/(wood?8:5),dx=cos(a),dy=sin(a)
      L(wood?'O':'m',0,0,0,dx*7,dy*7)
      if(wood)L('A',0,dx*2,dy*2,dx*6,dy*6)
      else B('s',dx*6,dy*6,2)
    }
    O('k',0,0,3)
    O(wood?'G':'s',0,0,2)
    B('w',-1,-1,2)
    L(wood?'I':'s',0,-6,-6,-3,-8,0,-8)
    B(wood?'A':'g',7,4,1,2)
  })
}

function bun({P,L,B,O},x,y){
  O('B',x,y,8,5)
  O('A',x,y-1,7,5)
  O('w',x,y-2,6,4)
  L('w',1,x-3,y-5,x+1,y-7,x+4,y-4)
  B('e',x-2,y-6,2,2);B('A',x+1,y-5,1,2)
  L('h',0,x-5,y,x-2,y+2,x+4,y+2)
}
function scooter(d,a){
  const {B,P,L,O,at,star}=d
  wheel(d,-37,a*.8,false)
  wheel(d,35,a*.8,false)
  const hop=round(sin(2*a)*.8)
  at(0,hop,()=>{
    // Front fork, floorboard and exhaust.
    L('k',4,36,-13,23,-36)
    L('m',2,36,-13,23,-36)
    L('w',0,37,-17,28,-32)
    L('k',5,-36,-13,-25,-19,-7,-12,19,-12,29,-24)
    L('v',2,-36,-13,-25,-19,-6,-12,17,-12,29,-24)
    P('k',-51,-17,-47,-27,-25,-32,-6,-25,0,-18,17,-18,20,-31,18,-42,25,-44,35,-29,23,-13,-4,-13,-16,-16,-24,-24,-38,-25)
    P('R',-50,-18,-46,-27,-27,-31,-8,-25,-1,-17,17,-17,21,-33,19,-41,25,-42,33,-29,21,-14,-5,-14,-20,-18,-27,-23,-41,-23)
    P('T',-44,-24,-40,-28,-23,-29,-11,-24,-8,-19,-18,-18,-26,-24)
    P('T',22,-33,21,-40,25,-40,32,-29,24,-22,25,-29)
    L('A',1,24,-39,29,-28)
    L('k',2,-47,-7,-29,-7,-23,-11)
    L('m',1,-47,-7,-29,-7,-23,-11)
    B('w',-43,-8,13)
    B('Y',-48,-24,5,3)
    P('k',22,-14,25,-25,34,-29,43,-26,48,-19,38,-22,30,-20)
    P('T',24,-16,26,-24,34,-27,42,-25,46,-21,38,-23,30,-21)
    L('A',0,27,-24,34,-26,42,-24)
    L('k',3,-36,-34,-12,-34,-5,-31)
    L('v',1,-36,-35,-12,-35,-6,-32)
    // Lacquer takeaway box, stamped with a bao.
    B('k',-54,-55,31,22)
    B('R',-53,-53,29,18);B('S',-49,-53,23,16)
    B('k',-55,-58,33,6);B('F',-54,-57,31,3)
    B('Y',-52,-57,27);B('a',-54,-54,30)
    B('Y',-51,-51,2,14);B('A',-28,-51,2,14)
    B('A',-48,-37,20)
    bun(d,-38,-43)
    L('k',2,-44,-28,-39,-32,-28,-32)
    L('m',0,-44,-28,-39,-32,-28,-32)
    B('k',-52,-33,10,6);B('p',-52,-32,8,3);B('h',-51,-31,5)
    // Rear leg and boot.
    L('k',5,-8,-32,5,-31,9,-21,16,-20)
    L('d',3,-9,-33,4,-31,9,-21)
    P('k',-21,-42,-6,-42,6,-35,0,-21,11,-20,12,-17,-7,-17,-9,-27,-20,-29)
    P('u',-20,-42,-6,-42,4,-35,-2,-24,-7,-25,-8,-30,-15,-30)
    P('v',-13,-37,-3,-38,3,-35,-2,-31,-4,-26,-5,-34)
    L('s',0,-6,-37,2,-35,-2,-27)
    L('B',1,-5,-22,-4,-20,4,-19)
    B('G',-6,-18,16)
    // Flapping jacket and protective glove.
    L('k',4,0,-53,10,-43,20,-43)
    L('g',2,0,-53,10,-43,20,-43)
    P('k',-24,-37,-21,-51,-10,-60,5,-58,2,-47,-3,-35,-15,-36)
    P('O',-22,-39,-20,-50,-10,-58,2,-57,-4,-37)
    P('G',-20,-47,-15,-54,-9,-56,-2,-51,-10,-43,-20,-41)
    L('I',1,-19,-49,-14,-55,-8,-56)
    L('a',0,-19,-42,-11,-44,-8,-48)
    P('k',-9,-55,-4,-57,8,-48,20,-47,21,-42,3,-40,-11,-47)
    P('G',-8,-54,-4,-55,7,-47,14,-46,14,-42,3,-42,-9,-49)
    L('I',0,-5,-54,7,-46,13,-46)
    L('D',1,-6,-49,4,-43,13,-43)
    B('n',14,-47,9,7);B('m',16,-47,6,2)
    // Helmet with tinted windscreen.
    at(0,-64+hop,()=>{
      O('k',0,0,15,13)
      O('R',0,-1,14,12)
      O('T',0,-3,13,10)
      O('F',-2,-8,9,4)
      L('I',1,-12,-6,-8,-10,-3,-11)
      P('k',-3,-3,14,-6,17,1,16,7,6,10,1,7)
      P('j',0,-2,13,-4,15,0,15,6,6,7,2,5)
      P('d',3,0,14,-2,15,4,10,6,5,6)
      L('Z',1,8,-2,11,2);B('z',13,3,2)
      B('f',3,-2,2,2)
      P('R',-2,7,6,9,15,7,14,11,3,13)
      L('T',1,4,10,13,9)
      O('k',-4,2,5);O('a',-4,2,4);O('m',-4,2,3);O('s',-4,1,2)
      L('Y',0,-12,3,-11,7,-5,10)
    })
    O('k',25,-43,8,7);O('T',25,-43,7,6)
    O('k',30,-43,5,6);O('G',30,-43,4,5)
    O('I',31,-43,3,4);O('f',32,-44,2,3)
    B('I',36,-44,6+round(2*cos(a)),2)
    B('Y',39,-41,4)
    if(sin(a)>.2)star('w',34,-45,4)
    L('k',1,19,-45,17,-55,20,-57)
    O('k',21,-58,4,2);O('j',21,-59,3,1)
  })
  // Speed marks behind the tail light.
  B('c',-58,-31,5);B('r',-54,-32,3)
  B('m',-57,-6,3+round(2*sin(a)))
}
function cart(d,a){
  const {B,P,L,O,at,star}=d
  wheel(d,-44,a*.5,true);wheel(d,43,a*.5,true)
  const bounce=round(sin(a*2))
  at(0,bounce,()=>{
    L('k',3,-42,-13,-33,-21,32,-21,43,-13)
    L('O',1,-42,-13,-33,-21,32,-21,43,-13)
    // Carved uprights.
    for(const x of [-51,47]){
      B('k',x-2,-54,6,29);B('B',x-1,-52,4,25)
      B('O',x,-51,2,19);B('Y',x,-51,1,17);B('G',x-2,-37,6,2)
    }
    // Steam rising above the bamboo boxes.
    for(let i=0;i<3;i++){
      const x=-32+21*i
      B('a',x-11,-38,22,11)
      B('O',x-10,-37,20,9);B('A',x-8,-36,16,5)
      B('D',x-10,-32,20,2);B('I',x-9,-36,18)
      B('B',x+6,-35,2,3)
      bun(d,x,-39+((i%2)?0:1))
      B('w',x+round(3*sin(i+a)),-49,2,3)
      B('h',x+round(4*sin(i+a+1)),-51,3,2)
    }
    O('k',33,-37,9,11);O('g',33,-37,8,10)
    B('k',26,-46,15,3);B('z',29,-45,8)
    O('d',34,-36,7);B('s',28,-41,3,5);B('Z',29,-41,1,4)
    O('G',34,-36,4);B('R',31,-37,7,2);B('R',33,-39,2,7)
    B('k',-58,-33,115,7)
    B('D',-56,-32,111,4);B('G',-57,-32,113,2);B('I',-52,-32,103)
    B('k',-52,-27,103,15)
    B('B',-50,-27,99,14);B('R',-47,-26,93,10)
    B('a',-46,-25,91,3);B('S',-44,-21,87,4)
    B('G',-50,-15,99,2)
    for(let i=-45;i<=45;i+=15){
      B('D',i-1,-27,3,12);B('Y',i,-26,1,9);O('G',i,-24,2);B('I',i,-25)
    }
    // Chased brass crest.
    O('k',0,-21,13,11);O('G',0,-21,12,10);O('a',0,-21,10,8)
    P('O',-8,-21,0,-28,8,-21,0,-14)
    P('Y',-5,-21,0,-26,5,-21,0,-16)
    B('R',-2,-23,5,5);B('I',-1,-22,2,2)
    // Paper lanterns swing independently beneath the flared roof.
    for(const side of [-1,1]){
      const sway=round(2*sin(a+side))
      at(side*60+sway,-40+bounce,()=>{
        B('G',-1,-16,2,31)
        B('k',-5,-10,11,4)
        O('a',0,0,7,9);O('S',0,0,6,8)
        O('F',-1,-1,4,6);B('Y',-3,-5,3,10)
        for(const y of [-6,0,5])B('R',-5,y,11)
        B('k',-5,8,11,3);B('G',-3,8,7,2)
        B('R',-1,12,4,5);B('Y',0,12,1,4)
      })
    }
    // Curved, layered canopy edged in gold.
    P('k',-71,-61,-57,-62,-43,-71,43,-71,57,-62,71,-61,66,-53,-66,-53)
    P('R',-69,-60,-56,-61,-42,-69,42,-69,56,-61,69,-60,65,-55,-66,-55)
    P('S',-57,-60,-41,-67,42,-67,54,-60)
    for(let j=-4;j<=4;j++){
      P('T',j*9-2,-68,j*9+2,-68,j*13+4,-60,j*13-4,-60)
      L('F',0,j*9,-67,j*13,-60)
    }
    L('G',1,-68,-60,-64,-58,64,-58,68,-60)
    L('I',0,-65,-60,65,-60)
    B('G',-45,-70,91,2);B('I',-42,-70,84)
    for(let j=-4;j<=4;j++){
      const x=j*14
      O('k',x,-54,7,5);O('G',x,-54,6,4)
      B('c',x-6,-57,13,4);O('R',x,-54,5,3)
      L('T',0,x-3,-55,x,-53,x+3,-55)
      B('Y',x,-55,2,2)
    }
    if(sin(a)>.45)star('I',-32,-67,4)
  })
}

function dragon(d,a){
  const {at,L,P,B,Q,O,star}=d
  const flutter=round(3*sin(a)),jaw=round(2*cos(a))
  at(0,round(2*sin(a)),()=>{
    // Three tongues of windblown fire. Each one surges out of phase.
    for(let j=0;j<4;j++){
      const x=-41+round(6*sin(a+j*1.11))-(j===1?5:0)
      const y=-21+j*14+round(3*cos(a+j*1.2))
      at(x,y,()=>{
        P('a',28,-5,17,-6,11,-11,14,-5,6,-7,0,-12,5,-2,10,1,2,1,10,7,26,10)
        P('p',27,-4,19,-4,11,-7,15,-3,9,-3,3,-7,7,-1,14,2,7,2,14,6,27,7)
        P('T',27,5,21,-1,12,-3,18,3,11,3,24,8)
        P('A',27,5,21,2,17,3,22,6)
      })
    }
    // Antlers.
    for(let j=0;j<2;j++){
      at(j?10:-14,j?-18:-16,()=>{
        P('B',7,8,0,-14,-5,-22,-5,-13,-11,-17,-17,-26,-16,-15,-13,-9,-6,-3,-3,9)
        P('O',5,7,-1,-12,-4,-18,-4,-10,-11,-14,-16,-22,-12,-9,-5,-4,-1,8)
        P('Y',0,3,-3,-8,-10,-13,-15,-21,-11,-11,-5,-5,-2,4)
        L('I',1,-3,-7,-2,-13,-4,-18)
      })
    }
    // Ear, upper mane, cheek and lower tuft.
    P('a',-18,-14,-34,-18,-33,-12,-24,-4,-33,2,-25,5,-31,15,-17,12,-24,26,-11,25,-17,36,-1,31,8,36,10,20,19,-14)
    P('T',-14,-11,-31,-16,-24,-8,-13,-4,-27,1,-19,5,-28,13,-16,10,-21,23,-9,20,-13,32,-4,27,3,30,6,18,11,7)
    P('G',-11,3,-22,9,-10,7,-17,18,-7,14,-10,26,0,20,6,28,7,15)
    P('a',-22,-1,-14,-18,-4,-22,16,-20,24,-12,25,6,16,23,-1,25,-16,16)
    P('R',-20,0,-12,-16,2,-21,14,-18,22,-12,24,6,16,19,-3,21,-15,13)
    P('T',-14,0,-7,-15,3,-19,13,-17,20,-9,20,2,7,13,-1,20,-14,12)
    // Far eyebrow and eye peeking over the bridge.
    P('k',14,-9,31,-18,28,-10,22,-2,20,4,15,5)
    P('Y',17,-5,26,-11,21,-3,20,0,17,2)
    B('w',18,-4,2,4)
    L('F',1,16,-10,26,-16,32,-22,29,-15)
    L('I',0,18,-11,27,-17,31,-22)
    // Open black jaw and tongue, pearl fangs.
    at(0,jaw,()=>{
      P('k',-2,1,31,5,25,13,37,20,32,26,16,27,5,23,2,13,-5,11)
      P('c',3,11,17,13,24,17,29,20,18,24,9,21)
      P('p',9,18,16,16,28,21,12,21)
      L('h',0,12,18,17,17,21,19)
      P('R',20,26,33,24,35,21,37,26,30,30,16,30,12,34,8,27,0,22,8,21)
      P('T',3,22,12,24,31,25,35,23,31,28,20,26,11,29)
      P('w',29,22,31,14,34,22);P('A',28,22,31,15,29,23)
      P('w',14,22,15,16,18,23);P('Y',8,21,8,17,12,22)
      L('G',1,7,23,16,25,30,24,34,22)
      P('F',11,27,6,37+flutter,17,33,18,39+flutter,25,35+flutter,29,29)
      P('Y',14,28,10,34+flutter,18,31,21,36+flutter,26,30)
    })
    P('k',7,6,11,19,16,9,23,10,27,21,33,8)
    P('w',10,7,11,16,15,9);P('I',24,8,27,18,30,9)
    P('w',17,8,19,13,22,8)
    // Cheek scales, flared nostrils, facial stripe.
    P('R',-2,-1,15,-4,22,-1,36,-6,41,-3,41,4,34,10,21,10,15,8,7,10,0,6,-6,13,-12,10)
    P('F',-6,4,16,-3,23,2,36,-3,39,0,35,5,25,8,12,6,2,8)
    P('T',25,-2,37,-6,40,-4,40,0,31,2,27,0)
    L('A',1,26,-1,35,-5,38,-4)
    P('a',31,-2,37,-3,35,0,31,1)
    B('k',33,-2,3,2);B('Y',39,-2,2,2)
    L('Y',1,5,7,14,6,28,9,36,7)
    P('G',14,-9,19,-3,25,0,24,3,17,2,12,-1)
    P('I',14,-9,19,-3,24,1,19,-1)
    // Slit eye against a black sweep.
    P('k',-16,-13,0,-9,14,0,7,4,-2,4,-10,-2)
    P('Y',-9,-8,1,-5,10,0,3,2,-4,-1)
    P('f',-6,-7,1,-4,7,0,2,1,-3,-2)
    L('a',1,1,-4,3,0)
    B('f',0,-4,2,2)
    P('k',-22,-25,-12,-18,2,-16,14,-5,14,0,3,-6,-11,-11,-19,-17)
    P('F',-21,-24,-11,-19,-2,-18,9,-12,13,-5,12,-2,4,-7,-9,-12,-16,-15)
    P('Y',-17,-21,-8,-17,2,-16,10,-9,12,-4,3,-10,-10,-14)
    L('I',1,-16,-21,-9,-18,-2,-17,6,-13)
    P('a',-8,-21,-1,-31,1,-26,9,-33,8,-25,17,-15,13,-9,7,-15)
    P('T',-5,-21,-1,-27,0,-23,7,-30,6,-24,15,-16,12,-12,6,-18)
    P('Y',2,-21,6,-26,6,-22,11,-14,8,-17)
    L('G',1,-22,-2,-15,3,-6,5,-12,8)
    // Ribbon whiskers stream off the snout.
    Q('B',2,27,5,14,-2,-4,11)
    Q('G',1,27,5,14,-2,-4,11)
    Q('I',0,27,4,14,-3,-4,10)
    Q('G',1,-4,11,-31,36+flutter,-38,14+flutter)
    Q('I',0,-4,10,-31,34+flutter,-38,13+flutter)
    Q('F',1,-38,13+flutter,-35,7+flutter,-31,13+flutter)
    Q('G',1,34,5,50,10+flutter,40,18+flutter)
    Q('I',0,34,4,50,9+flutter,40,17+flutter)
    if(cos(a)>.3)star('w',-2,-4,3)
    if(sin(a)<0)star('Y',-23,-34,3)
  })
}

const poses=new Map()
export function drawActor(c,{type,x,y,ice=false,face=1,t=0,p=0,action='run',scale=1}){
  const human=type==='thug'||type==='guard',striking=human&&action!=='run'&&action!=='idle'
  const count=striking?10:12
  const speed=type==='thug'?1.82:type==='guard'?1.36:type==='dragon'?1.27:type==='cart'?1.15:1.6
  const frame=striking?min(count-1,max(0,floor(p*count))):floor(t*speed*count)%count
  const id=(ice?'ice':type)+':'+(human?action:'')+':'+frame
  let s=poses.get(id)
  if(!s){
    s=document.createElement('canvas')
    s.width=type==='cart'?160:152
    s.height=human?184:type==='dragon'?110:132
    const g=s.getContext('2d'),img=g.createImageData(s.width,s.height)
    const d=pencil(img),a=turn*frame/count
    if(type==='dragon')dragon(d,a)
    else d.at(0,22,()=>{
      if(type==='scooter')scooter(d,a)
      else if(type==='cart')cart(d,a)
      else if(human)fighter(d,type==='guard',a,action,frame/(count-1))
    })
    d.outline()
    if(ice){
      // Exchange the warm and cool channels once per cached pose.
      const a=img.data
      for(let i=0;i<a.length;i+=4)if(a[i+3]){
        const warm=a[i]
        a[i]=a[i+2];a[i+2]=warm
        a[i+1]=a[i+1]*.72+warm*.3
      }
    }
    g.putImageData(img,0,0)
    poses.set(id,s)
  }
  c.save()
  c.imageSmoothingEnabled=false
  c.translate(round(x*2)/2,round(y*2)/2)
  c.scale((face<0?-1:1)*scale/2,scale/2)
  if(human&&action==='fly'){c.translate(0,-16);c.rotate(-2.7*p);c.translate(0,16)}
  c.drawImage(s,-s.width/2,-s.height/2)
  c.restore()
}



function boot(d,x,y,heavy,far){
  const {at,B,P,L}=d
  at(x,y,()=>{
    P('k',-5,-7,4,-7,6,-3,11,0,11,5,-5,5)
    P(far?'n':'u',-4,-6,3,-6,5,-2,9,1,9,3,-4,3)
    B(heavy?'O':far?'v':'s',-4,2,14,2)
    L(heavy?'G':'m',0,3,-2,7,0,9,0)
    B(heavy?'R':far?'U':'P',-4,-6,7,3)
    B(heavy?'Y':'L',-4,-6,6)
  })
}
function limb(d,anchor,knee,toe,heavy,far){
  const {L,P,O,B}=d
  const [x,y]=anchor,[u,v]=knee,[a,b]=toe
  const lo=far?'n':heavy?'u':'U',mid=far?'u':heavy?'v':'V',hi=far?'v':heavy?'m':'P'
  const r=heavy?8:6
  const ankle=b+5-r
  L('k',r+2,x,y,u,v)
  L('k',r,x,y,u,v,a,ankle)
  L(lo,r,x,y,u,v)
  L(lo,r-2,u,v,a,ankle)
  L(mid,r-3,x+1,y-2,u,v-1)
  L(hi,1,x+4,y-2,(x+u)/2+4,(y+v)/2-2,u+4,v-2)
  L(lo,1,u-5,v-3,u+1,v-4,u-2,v-1)
  const sx=(u+a)/2,sy=(v+b)/2
  L('k',r-1,sx,sy,a,ankle)
  L(heavy?'B':far?'v':'m',r-2,sx,sy,a,ankle)
  for(let i=0;i<3;i++){
    const z=i/3,q=sx*(1-z)+a*z,w=sy*(1-z)+b*z
    L(heavy?'G':far?'m':'s',0,q-r+3,w,q+r-3,w-1)
  }
  if(heavy){
    O('a',u,v,8,6);O('R',u+1,v-1,7,5)
    B('T',u-4,v-4,10,2);B('Y',u+1,v-4,3,7)
    B('G',u-5,v+1,12)
  }
  boot(d,a,b,heavy,far)
}

function arm(d,sx,sy,u,v,x,y,heavy,far){
  const {at,P,L,B,O}=d, r=heavy?8:5
  L('k',r+2,sx,sy,u,v,x,y)
  L(far?'o':'e',r,sx,sy,u,v,x,y)
  L(far?'e':'t',r-2,sx,sy-1,u,v-2)
  L(far?'t':'i',1,sx,sy-4,u,v-4)
  const ax=round(.85*u+.15*x),ay=round(.85*v+.15*y),bx=round(.21*u+.79*x),by=round(.21*v+.79*y)
  if(heavy){
    L('k',12,ax,ay,bx,by)
    L('a',10,ax,ay,bx,by)
    L('R',9,ax,ay-1,bx,by-1)
    L('T',5,ax-1,ay-3,bx-1,by-3)
    L('F',1,ax-2,ay-6,bx-2,by-6)
    for(const [a,b] of [[ax,ay],[bx,by]]){
      O('k',a,b,7,10)
      O(far?'D':'O',a,b,6,10)
      O(far?'O':'G',a,b-3,6,7)
      L('Y',1,a-3,b-7,a+3,b-7)
      O('B',a,b,4);O('a',a,b,2);B('I',a-2,b-3,3)
    }
    at(sx,sy,()=>{
      P('k',-12,5,-14,-5,-7,-12,4,-13,11,-9,13,0,7,6,-4,7)
      P('a',-11,4,-12,-4,-6,-10,3,-11,10,-7,11,0,6,5,-5,5)
      P('R',-9,1,-11,-5,-4,-10,5,-10,10,-5,7,1,-4,3)
      L('T',1,-9,-4,-5,-7,4,-8,10,-5)
      L('G',1,-10,1,-4,5,5,4,10,1)
      O('G',0,-3,4);O('Y',1,-4,2);B('I',0,-6,2)
    })
  }else{
    O('n',sx,sy,7)
    O(far?'U':'P',sx,sy-1,6)
    L(far?'P':'J',0,sx-4,sy-4,sx,sy-7,sx+4,sy-5)
    L('k',5,ax,ay,bx,by)
    L(far?'v':'m',4,ax,ay,bx,by)
    L(far?'m':'s',2,ax-1,ay-1,bx-1,by-1)
    for(let i=0;i<3;i++){
      const z=i/3,q=ax*(1-z)+bx*z,w=ay*(1-z)+by*z
      L(far?'s':'w',0,q-2,w-3,q+2,w+1)
    }
  }
  at(x,y,()=>{
    if(heavy){
      O('k',1,0,9,9);O('n',1,0,8,8);O('v',1,-2,8,5)
      for(let j=-1;j<=1;j++){
        B('n',3,j*4-2,6);B(far?'v':'m',4,j*4-1,4,2)
      }
      B('m',-2,-6,5);B('m',-5,-2,3,4)
      L('k',1,-5,1,-2,4,3,3)
    }else{
      O('k',0,0,6,5);B('k',0,-4,7,8)
      O(far?'U':'V',0,-1,5,4)
      B(far?'e':'t',2,-4,4,7)
      B(far?'o':'e',3,0,3);B('a',3,2,3)
      B(far?'t':'i',1,-4,4,2);B('G',-3,-3,2,4)
      L('k',0,0,2,2,1,2,-1)
    }
  })
}
function bandit(d,t){
  const {O,L,P,B}=d
  const wave=round(2*sin(t))
  // Streamers and twisted top knot.
  P('k',-6,-6,-17,-11,-29,-9+wave,-22,-8+wave,-30,-6+wave,-16,-7,-6,-2)
  L('P',1,-8,-5,-17,-9,-25,-8+wave)
  L('L',0,-9,-5,-17,-10,-23,-9+wave)
  L('V',1,-7,-4,-16,-4,-23,0,-30,-1-wave)
  O('k',-7,-10,6,5);O('u',-7,-11,5,3);B('v',-9,-14,5)
  O('k',-1,0,11,11);O('n',-1,-2,10,8)
  P('u',-10,-6,-6,-10,-1,-10,5,-8,9,-4,3,-8,1,-6,-3,-9)
  L('m',0,-8,-7,-4,-10,2,-10)
  B('k',4,-2,8,8)
  P('t',-5,-3,9,-3,10,4,2,3,-4,4)
  P('k',-4,-2,1,-1,7,2,10,-1,9,3,4,3)
  L('w',1,1,1,5,2);B('k',4,1,1,2);B('w',9,1,1,2)
  L('P',2,-10,-4,-4,-6,8,-5)
  L('L',0,-10,-5,-4,-7,8,-6)
  B('G',3,-6,4,4);B('I',4,-6,2)
  P('k',-8,0,-1,3,6,4,11,2,10,10,5,13,-5,10)
  P('U',-7,2,2,5,10,4,9,9,5,11,-4,9)
  L('L',0,-4,4,5,6,9,5)
  L('V',1,-3,7,5,9)
  O('o',-7,2,2,3);B('i',-8,1,2,2)
  O('G',-6,6,1)
}
function mask(d,t){
  const {P,L,O,B}=d
  // Opera helmet, lacquer cheek pieces and gold brows.
  O('k',0,0,15,15);O('a',0,0,13,14)
  P('R',-11,-6,4,-10,12,-7,13,5,7,13,-5,11,-10,5)
  P('k',-10,-6,0,-1,6,1,11,-6,14,-5,12,3,7,6,9,10,1,11,-1,4,-6,1)
  P('w',-9,-5,-1,-5,4,0,-3,-2,-8,-3,-5,2,-9,1)
  P('w',8,-1,12,-7,14,-5,11,-4,10,-2)
  L('Y',1,-1,0,3,2);B('k',1,0,1,2);B('I',10,0,2,2)
  P('T',6,-4,9,5,4,6)
  B('I',6,3,2)
  L('w',1,-5,2,-1,6,1,5)
  L('w',1,12,4,11,7)
  B('k',-2,7,13,3);B('w',1,7,7)
  B('w',0,8,2,2);B('w',7,8,2,2)
  L('T',0,4,12,9,10)
  P('k',-16,6,-18,-4,-11,-9,-9,7,-14,11)
  L('O',2,-15,7,-16,-3,-12,-6)
  O('G',-13,-1,4);O('R',-13,-1,2);B('I',-14,-4,2)
  for(let j=0;j<2;j++){
    const y=-19+round(2*sin(t+j))
    Qplume(d,-3-j*5,-10,-20-j*2,y-5,-29-j*4,y+9-j)
  }
  P('k',-15,-6,-16,-16,-8,-12,-4,-19,4,-16,11,-19,14,-7,6,-4,-5,-7)
  P('O',-14,-8,-15,-14,-8,-10,-4,-17,3,-14,10,-17,12,-8,6,-6,-5,-8)
  L('Y',1,-11,-10,-4,-11,6,-9,10,-11)
  O('B',3,-12,6);O('G',3,-12,5);O('R',3,-12,3);O('T',2,-13,2)
  B('w',2,-14,2)
}
function Qplume({Q},...pts){
  Q('a',3,...pts);Q('R',2,...pts);Q('T',0,...pts)
}
function jacket(d,heavy){
  const {P,L,B,O}=d
  if(!heavy){
    P('k',-9,-14,-14,-2,-10,8,-15,16,1,20,15,17,10,8,14,-4,8,-15)
    P('U',-8,-13,-12,0,-9,7,-13,15,0,18,13,16,9,8,12,-4,7,-13)
    P('V',-5,-12,-9,3,-3,9,10,7,12,-3,7,-12)
    P('P',-3,-10,6,-10,10,-4,4,3,-1,3)
    L('n',2,9,-9,6,0,0,8)
    L('L',0,9,-10,7,0,2,7)
    L('U',2,-4,-10,4,-2);L('P',1,-4,-11,4,-3)
    L('J',0,-4,-11,4,-4)
    B('k',-10,8,21,6);B('O',-10,9,20,3);B('Y',-8,9,17)
    B('R',-6,9,4,4);B('G',-4,11,3,5)
    L('P',0,-12,15,-3,17,3,17,12,15)
  }else{
    P('k',-21,-18,-10,-20,14,-19,22,-14,19,5,14,11,21,21,6,25,-11,23,-23,19,-17,12)
    P('a',-19,-16,-8,-18,14,-17,20,-12,16,6,12,11,19,19,5,22,-11,21,-20,18,-15,10)
    P('R',-17,-13,-7,-17,12,-15,18,-11,13,4,2,10,-11,4)
    P('T',-7,-10,10,-15,5,-7,15,-9,12,-3,0,2,-11,-4)
    L('G',1,-12,-11,5,-4,15,-12)
    for(let i=0;i<3;i++){
      const y=1+i*4
      L('B',1,-15,y-4,4,y+1,13,y-3)
      L('O',0,-14,y-4,4,y,13,y-3)
    }
    for(let i=0;i<3;i++){
      const y=13+i*4
      B('R',-14,y,28,2);B('T',-10,y,19)
    }
    B('k',-17,8,33,7);B('B',-17,9,32,5);B('G',-16,9,31)
    O('k',3,11,6,6);O('G',3,11,5,5);O('a',3,11,3);O('Y',3,11,1)
  }
}

function fighter(d,heavy,a,action,p){
  const {at,O,B,P,L,star}=d
  const moving=action==='run',flying=action==='fly',hurt=action==='hit',charging=action==='windup'
  const bob=moving?abs(sin(a))*3:action==='idle'?sin(a):0
  const coil=charging?min(1,p*1.9):0
  const lunge=charging?min(1,max(0,(p-.64)*4)):0
  const recoil=hurt?sin((.09+.91*p)*PI):0
  const y=round((heavy?-37:-33)-bob+coil*5-lunge*4+recoil*3)
  const x=round(-3-coil*4+lunge*9-recoil*3)
  const chestX=round(x+(moving?4:2)-coil*4+lunge*9-recoil*9-(flying?6:0))
  const chestY=y-(heavy?17:12)
  for(const side of [1,-1]){
    const fwd=side===1,m=side*cos(a),s=side*sin(a)
    const offset=moving?m*(heavy?16:15):side*(heavy?16:14)
    const tx=round(offset+(flying?17:0)),ty=round(-6-(moving?max(0,-s)*12:0)-(flying?(fwd?21:7):0))
    const hipX=x+(heavy?7:4)*side,hipY=y+1
    const bend=max(1,(heavy?16:14)-hypot(tx-hipX,ty-hipY)*.33)
    const kneeX=round((hipX+tx)/2+bend),kneeY=round((hipY+ty)/2-(tx-hipX)*.21)
    limb(d,[hipX,hipY],[kneeX,kneeY],[tx,ty],heavy,fwd)
  }
  // The far fist leads. The near fist chambers, then punches through the guard.
  const armY=chestY-(heavy?7:5)
  const stride=moving?cos(a):0
  const reach=(heavy?31:25)-8*stride-15*lunge
  if(flying)arm(d,chestX+7,armY,chestX+21,armY-9,chestX+30,armY-22,heavy,true)
  else arm(d,chestX+7,armY,chestX+19-4*stride,armY+8,chestX+reach,armY-6+3*stride+recoil*9,heavy,true)
  at(chestX,chestY,()=>jacket(d,heavy))
  at(chestX+(heavy?4:6)-6*recoil,chestY-(heavy?20:16)+coil*2,()=>heavy?mask(d,a):bandit(d,a))
  let u=chestX-(heavy?20:13)+6*stride-coil*6+lunge*28
  let v=armY+(heavy?17:14)-lunge*15
  let fx=chestX+(heavy?3:6)+13*stride-coil*12+lunge*(heavy?40:32)
  let fy=armY+3+4*stride+coil*5-lunge*10
  if(flying||hurt){
    u=chestX-20;v=armY+8
    fx=chestX-33;fy=armY-(flying?9:3)
  }
  arm(d,chestX-(heavy?13:9),armY,u,v,fx,fy,heavy,false)
  if(charging){
    for(let j=0;j<5;j++){
      const angle=turn*(p+j/5),r=(heavy?17:13)+2*cos(j+p*4)
      star(j%2?'G':'Y',fx+r*cos(angle),fy+r*sin(angle),j%2?2:4)
    }
  }
  if(hurt&&p<.44)star('Y',chestX+12,chestY-20,8)
}
