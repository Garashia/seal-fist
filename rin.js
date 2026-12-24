// Rin. Draw the jointed figure on a small, hard-edged raster before scaling it.
// All key poses use an origin on the street between her feet.
const {PI,sin,cos,min,max,round,hypot,atan2,abs} = Math
const mix=(a,b,x)=>a+(b-a)*x
const clamp=x=>min(1,max(x,0))
const ease=(a,b,x)=>{const y=clamp((x-a)/(b-a));return y*y*(3-2*y)}
const palette=`
100b25 070d22 15183c 242558 393d7b 5356a0 9280cc
103952 065e72 00948d 00c6ae 37fbe7 cffff7
263977 305cbc 219be6 58e4ff a6ffff
651833 9f1843 c21643 f8283e ff604a ffad70
74374b b95436 ed952a ffd955 fffba0 fffdea
843855 b96065 e68b75 ffbc93 ffdbb1 fff6cc
615689 948abe d7d3ef ffffff
`.trim().split(/\s+/).map(x=>(0xff000000|parseInt(x.slice(4),16)<<16|parseInt(x.slice(2,4),16)<<8|parseInt(x.slice(0,2),16))>>>0)
const [ink,n0,n1,n2,n3,n4,n5,
 t0,t1,t2,t3,t4,t5,
 b1,b2,b3,b4,b5,
 r0,r1,r2,r3,r4,r5,
 g0,g1,g2,g3,g4,g5,
 s0,s1,s2,s3,s4,s5,
 w0,w1,w2,white] = palette
const width=220,height=160,origin=110,base=143
const pixels=new Uint32Array(width*height)
let xx=1,xy=0,yx=0,yy=1,tx=origin,ty=base
function pose(x,y,a,paint,sx=1,sy=1){
  const ax=xx,ay=xy,bx=yx,by=yy,cx=tx,cy=ty
  const c=cos(a),s=sin(a)
  tx+=ax*x+bx*y;ty+=ay*x+by*y
  xx=(ax*c+bx*s)*sx;xy=(ay*c+by*s)*sx
  yx=(bx*c-ax*s)*sy;yy=(by*c-ay*s)*sy
  paint()
  xx=ax;xy=ay;yx=bx;yy=by;tx=cx;ty=cy
}
// One slot per potential edge intersection. Our longest path has 42 vertices.
const scanX=new Int16Array(height*48), scanCount=new Uint8Array(height)
function path(points,color,fill,stroke){
  const len=points.length
  let top=height,bottom=0
  for(let i=0;i<len;i+=2){
    const x=points[i],y=points[i+1]
    points[i]=round(tx+xx*x+yx*y)
    const row=points[i+1]=round(ty+xy*x+yy*y)
    if(row<top)top=row
    if(row>bottom)bottom=row
  }
  if(fill){
    // Edge table buckets save retracing every outline on each scanline.
    for(let j=len-2,i=0;i<len;j=i,i+=2){
      const a=points[j+1],b=points[i+1],x0=points[j],dx=points[i]-x0
      const end=max(a,b)
      for(let y=min(a,b);y<end;y++){
        const x=round(x0+dx*(y-a)/(b-a))
        const row=y*48
        let k=row+scanCount[y]++
        while(k>row&&scanX[k-1]>x){scanX[k]=scanX[k-1];k--}
        scanX[k]=x
      }
    }
    for(let y=top;y<bottom;y++){
      const row=y*48,end=row+scanCount[y]
      for(let j=row+1;j<end;j+=2){
        const last=y*width+scanX[j]
        for(let at=y*width+scanX[j-1];at<=last;at++)pixels[at]=color
      }
      scanCount[y]=0
    }
  }
  for(let i=fill?0:2;i<len;i+=2){
    const j=i?i-2:len-2,x=points[j],y=points[j+1]
    const dx=points[i]-x,dy=points[i+1]-y,steps=max(1,abs(dx),abs(dy))
    for(let n=0;n<=steps;n++)pixels[round(y+n*dy/steps)*width+round(x+n*dx/steps)]=stroke
  }
}
function P(color,...points){path(points,color,true,color)}
function O(color,...points){path(points,color,true,ink)}
function L(color,...points){path(points,0,false,color)}
const unitX=Array.from({length:16},(_,i)=>cos(i*PI/8))
const unitY=Array.from({length:16},(_,i)=>sin(i*PI/8))
function E(color,x,y,rx,ry=rx,outline=color){
  const points=[]
  for(let i=0;i<16;i++)points.push(x+rx*unitX[i],y+ry*unitY[i])
  path(points,color,true,outline)
}
function dot(color,x,y){
  pixels[round(ty+xy*x+yy*y)*width+round(tx+xx*x+yx*y)]=color
}

function head(t,stunned) {
  // Ear-side undercut, spiked nape and short lifted crown.
  O(n0,-7,1,-14,5,-12,1,-16,2,-13,-3,-17,-2,-14,-7,-17,-6,-14,-11,
    -15,-10,-11,-15,-7,-17,-10,-19,-4,-19,-5,-21,0,-19,6,-19,12,-15,
    15,-11,12,-12,14,-6,11,-9,10,-3,7,2,4,5,-2,4)
  P(n2,-14,-7,-12,-14,-6,-17,-1,-18,7,-17,12,-14,2,-12,-2,-9,-9,-6,-10,-2,-11,-7)
  L(b4,-15,-8,-12,-13,-9,-15,-5,-17)
  L(b3,-4,-18,3,-18,8,-16)
  P(b1,-11,-6,-11,-1,-14,0)
  L(b3,-14,-2,-12,-6)
  L(b2,-12,3,-9,0)
  // Cheeks and chin.
  O(s2,-8,-9,-3,-14,8,-13,11,-8,10,-3,11,-1,10,0,9,3,5,6,0,5,-5,1)
  P(s4,-3,-7,3,-10,7,-10,9,-7,9,-3,10,-1,9,0,8,3,5,5,1,4,-3,1)
  P(s3,-3,-1,-1,2,3,4,1,4,-4,2,-6,-3)
  L(s5,4,4,6,4,8,2)
  P(s2,-4,-7,1,-10,7,-10,9,-7,8,-6,4,-7,1,-6,-3,-3)
  L(s1,6,-1,7,-1)
  L(s0,4,2,6,2)
  if(stunned || (t+.5)%3.73<.086){
    L(ink,-2,-2,2,-1,4,-2)
    L(ink,7,-2,9,-2)
  } else {
    // Level lids and a small steady gold gaze.
    P(white,-2,-4,3,-4,4,-3,2,-1,0,-1)
    P(g1,0,-4,3,-4,3,-2,2,-1,1,-1)
    L(g3,0,-2,1,-1,2,-1,3,-2)
    L(ink,2,-4,2,-2)
    L(ink,-4,-5,-1,-4,4,-4)
    L(ink,-3,-4,-1,-3)
    dot(white,1,-3)
    L(s2,0,0,2,0)
    L(white,7,-3,8,-2)
    L(g2,8,-2,9,-2)
    L(ink,9,-3,9,-2)
    L(ink,7,-4,10,-5)
    L(ink,-3,-7,1,-6,4,-6)
    L(ink,7,-6,9,-7)
  }
  O(s3,-6,-4,-8,-5,-9,-3,-8,-1,-6,0,-5,-2)
  L(s1,-8,-3,-7,-3,-7,-2)
  // Ink fringe cut into long and short locks.
  O(n1,-12,-9,-10,-13,-4,-17,1,-18,6,-18,11,-15,15,-8,10,-11,11,-7,
    7,-11,6,-7,4,-5,5,-11,2,-8,-2,-6,-1,-10,-4,-7,-6,-1,-6,-8,-9,-5,-9,-9,-12,-6)
  P(b1,-11,-10,-7,-15,-3,-16,-5,-12,1,-16,7,-16,10,-14,3,-14,-3,-11,-4,-10,-4,-13,-9,-9,-9,-11)
  P(b2,-10,-11,-7,-15,-3,-16,-5,-14,-7,-13,-5,-13)
  P(b3,-11,-11,-8,-14,-5,-15,-6,-14,-9,-12,-8,-12)
  P(b2,-1,-14,3,-16,6,-15,5,-14,2,-14,-1,-12,0,-14)
  L(b4,-9,-13,-7,-14)
  L(b3,0,-14,3,-15)
  L(b1,3,-11,1,-9,-1,-8)
  L(b1,8,-14,11,-13,13,-11)
  L(b2,6,-12,6,-10)
  L(b2,-6,-10,-6,-7)
  L(b3,10,-15,13,-11)
  L(b4,-3,-18,2,-18)
  // Gold hoop, one thin bar clip.
  L(g2,-12,-5,-8,-8)
  L(g4,-11,-6,-9,-7)
  O(g2,-9,-1,-6,-1,-5,2,-6,4,-9,4,-10,2)
  P(n0,-8,1,-7,1,-7,2,-8,2)
  L(g4,-9,1,-9,2,-8,3)
  dot(g5,-7,3)
}

// Wind travels down each silk tail at a different rate.
function ribbon(x,y,t,wind,short){
  const length=(short?32:49)+wind*10
  const top=[],bottom=[],seam=[],edge=[]
  for(let i=0;i<=16;i++){
    const u=i/16
    const px=x-u*length
    const py=y+u*(short?17:7)-wind*u*(short?10:11)+
      sin(8*u-t*5+(short?2:0))*u*6+sin(t*4-u*4)*u*3
    const w=(short?5:8)+2*sin(8*u-t*5)-1.8*u
    top.push(px,py)
    bottom.unshift(px+4*u,py+w)
    seam.push(px+u*2,py+w*.68)
    edge.unshift(px+.5*u,py+w*.2)
  }
  O(short?r0:r1,...top,...bottom)
  P(short?r2:r3,...seam,...edge)
  L(short?r3:r4,...edge)
  if(!short){
    L(g2,...edge.slice(0,6))
    L(r5,...edge.slice(8,16))
    L(g3,top[26],top[27]+1,bottom[6],bottom[7]-1)
  }
}

function jacket(){
  // Fitted sleeveless jerkin with a row of brass frog knots.
  O(t0,-10,-27,-7,-32,-3,-34,5,-34,10,-29,16,-25,18,-21,18,-17,15,-14,
    10,-12,8,-8,10,3,-11,3,-9,-8,-11,-17)
  P(t1,-7,-30,5,-33,9,-28,15,-23,17,-20,16,-16,11,-14,6,-9,7,1,-7,1,-6,-14)
  P(t2,-2,-30,4,-32,9,-27,14,-24,17,-20,15,-17,9,-16,7,-18,4,-15,-2,-16,-5,-22)
  P(t3,0,-27,6,-28,13,-23,13,-20,9,-21,8,-19,5,-18,0,-20,-3,-24)
  P(t4,0,-25,5,-26,7,-24,2,-23)
  L(t4,11,-26,15,-23,17,-20)
  dot(t5,4,-25)
  L(t0,3,-13,7,-14,9,-16)
  P(t2,-4,-13,4,-11,6,-12,3,-8,6,-8,5,-2,1,-4,-3,-3,-1,-7)
  L(t3,7,-9,7,-5,8,-3)
  L(g1,7,-31,12,-25,14,-19,12,-15,8,-12,7,-3)
  L(g3,8,-30,11,-25,13,-19,11,-15,7,-12,6,-3)
  for(const [x,y] of [[11,-26],[13,-20],[8,-11]]){
    L(g0,x-5,y+1,x+3,y+1)
    L(g2,x-5,y,x+3,y)
    L(g3,x-4,y-1,x-3,y,x-4,y+1)
    dot(g4,x-2,y)
    dot(g5,x,y)
  }
  L(t3,-9,-25,-7,-30,-3,-32)
  L(t4,-8,-28,-6,-31)
  L(g2,-7,-30,-4,-29,-2,-26,-3,-21,-7,-18)
  L(g4,-5,-29,-3,-26)
  // High collar and folded scarf.
  O(t0,-5,-32,-6,-37,5,-38,6,-32,3,-29)
  L(g3,5,-36,5,-32,3,-30)
  O(r1,-10,-35,-10,-39,-5,-38,1,-36,7,-36,6,-32,1,-30,-6,-31)
  P(r3,-9,-36,-8,-38,1,-35,5,-35,2,-33,0,-33,-4,-35)
  L(r4,-8,-37,-5,-36,1,-34)
  L(r3,-7,-32,-3,-32,0,-31)
}

function belt(){
  O(t1,-11,-3,9,-1,12,6,15,10,7,13,3,8,0,12,-13,9,-16,12,-14,4)
  P(t2,4,1,8,2,11,7,13,9,8,11,5,8)
  L(g3,3,5,8,12,14,10)
  L(g2,-12,8,-1,11,2,8)
  L(t3,-12,5,-11,8,-4,9)
  O(r0,-12,-6,-2,-4,8,-6,10,-2,10,1,1,4,-12,1)
  P(r3,-11,-5,-2,-3,8,-5,8,-3,-1,0,-9,-1)
  L(r5,0,-3,7,-5)
  L(r2,8,0,2,2,-8,1)
  O(g2,5,-5,9,-3,9,0,5,2,2,-1)
  P(g4,5,-4,7,-2,4,0,3,-1)
  dot(r1,5,-2)
  O(r2,-14,-3,-11,-6,-8,-3,-9,1,-13,2,-15,0)
  L(r5,-13,-3,-11,-5,-9,-4)
}

function leg(hip,knee,ankle,foot,front){
  const [x,y]=hip, [u,v]=knee,[a,b]=ankle
  const main=front?n2:n1, edge=front?n4:n3, bright=front?n5:n4
  pose(x,y,-atan2(u-x,v-y),()=>{
    O(n0,-7,-3,-10,5,-9,11,-10,16,-6,23,-7,25,2,29,8,26,8,21,10,13,9,5,6,-2)
    P(main,-7,0,-9,9,-5,6,-8,14,-5,20,-1,21,-3,16,3,24,6,21,7,10,5,3)
    P(edge,6,3,7,10,4,18,3,14,0,12,2,12,2,6)
    P(front?n3:n2,-7,9,-3,4,-5,10,-4,13,-7,15)
    L(bright,7,6,7,10,6,13)
    L(t3,8,8,9,13,7,19)
    L(n3,-7,22,-2,24,3,23)
    L(n1,0,8,-3,13,-1,18)
    L(n2,-3,15,-5,17)
    L(b3,-9,6,-9,10)
    L(b4,-9,6,-9,7)
  },1,hypot(u-x,v-y)/25)
  pose(u,v,-atan2(a-u,b-v),()=>{
    O(n0,-7,-3,0,-6,6,-5,8,0,7,4,8,7,4,13,4,23,-4,23,-5,13,-7,10,-6,7,-9,3)
    P(main,-6,-3,1,-5,5,-4,6,1,1,3,6,3,3,9,-3,10,-5,7,0,7,-6,4,-3,1)
    P(edge,0,-4,5,-4,6,-1,1,1,2,-2)
    L(bright,3,-4,5,-3,6,-1)
    L(n3,-5,2,0,4,-5,5)
    L(b3,-8,1,-7,5,-5,10)
    L(b4,-8,1,-8,3)
    L(t3,7,0,6,3)
    // Bound shins, dark ankle guards, brass trim.
    O(main,-5,11,3,9,5,12,4,22,-4,23)
    P(edge,-2,12,3,11,2,18,0,21,-2,20)
    L(g2,-5,11,0,10,4,9)
    L(g4,0,10,3,9)
    L(n0,-4,14,3,16,-4,19)
    L(n4,-3,15,-1,16)
    L(t3,4,13,4,15)
    L(g2,-4,21,4,20)
  },1,hypot(a-u,b-v)/23)
  pose(a,b,foot,()=>{
    O(n0,-5,-3,-1,-2,4,-4,6,0,11,1,13,3,13,5,11,6,-5,6,-6,3)
    P(main,-4,-2,-1,-1,4,-3,5,0,8,2,4,3,0,1,-4,2)
    P(edge,4,0,10,2,10,3,6,2)
    L(g2,-5,4,-1,3,6,4,11,4,12,3)
    L(g4,7,4,11,4,12,3)
    L(t3,-5,0,-5,2)
    dot(g3,2,0)
  })
}

function arm(shoulder,elbow,hand,front,palm=false){
  const [x,y]=shoulder,[u,v]=elbow,[a,b]=hand
  pose(x,y,-atan2(u-x,v-y),()=>{
    O(s1,-5,0,-4,-4,0,-6,4,-4,5,0,4,11,3,18,-3,18,-5,9)
    P(front?s3:s2,-4,-2,-2,-4,2,-4,4,-1,3,6,1,13,-2,15,-4,7)
    P(front?s4:s3,-4,0,-2,-3,1,-4,2,0,0,4,-3,3)
    L(s5,-3,-2,-1,-4,1,-4)
    L(s0,-4,7,2,9,4,7)
    L(r3,-4,6,1,7,4,6)
    L(r2,-4,8,1,9)
    L(s4,-3,10,-2,13)
    dot(g4,-2,7)
  },1,hypot(u-x,v-y)/18)
  const angle=atan2(b-v,a-u)
  pose(u,v,angle,()=>{
    O(s1,-3,-1,0,-3,6,-4,16,-3,16,3,3,4,-2,3)
    P(front?s3:s2,-2,0,0,-2,6,-2,6,2,0,2)
    O(w0,4,-4,9,-5,15,-4,16,4,7,5,4,4)
    P(front?white:w2,5,-3,10,-4,14,-3,14,0,6,2)
    L(w1,7,-3,10,3)
    L(w1,11,-4,13,3)
    L(w2,5,0,7,3)
    L(g1,14,-3,15,3)
    L(g3,14,-3,14,-1)
  },hypot(a-u,b-v)/18,1)
  if(palm){
    // The open left hand catches the right fist in the closing salute.
    pose(a,b,-.09,()=>{
      O(s2,-5,-6,-5,-14,-4,-16,-2,-15,0,-17,2,-16,3,-14,5,-13,5,-5,3,-1,-4,1)
      P(s4,-4,-13,-4,-15,-3,-14,-2,-8,-3,-7)
      L(s5,0,-15,0,-10)
      L(s1,2,-13,2,-8)
      L(s4,3,-12,4,-11,4,-6)
      O(n1,-5,-8,-1,-7,5,-8,5,-3,3,2,-4,3,-6,0)
      P(n3,-3,-6,4,-7,3,-2,0,-1,-3,-3)
      L(b3,1,-6,4,-7,4,-4)
      L(g2,-1,0,3,-1)
      dot(g4,3,-2)
    })
    return
  }
  pose(a,b,angle,()=>{
    O(n1,-4,-4,0,-6,4,-5,6,-3,6,2,4,5,-1,5,-4,3)
    P(n3,-3,-3,1,-5,4,-4,3,-2,0,-2,-1,0,-3,0)
    L(n4,0,-4,2,-4)
    P(s2,3,-3,5,-2,5,2,3,3)
    L(s4,4,-3,5,-2)
    L(s0,3,-1,5,0)
    L(s1,4,1,5,2)
    L(s2,-1,3,0,4,2,3)
    dot(g3,-1,-2)
  })
}

// Each keyframe contains: hip/lean/head, far leg, near leg, far arm, near arm.
// Keeping the feet pinned in world space makes the backswing feel substantial.
const ready=[
  0,-51,.065,0, 25,-31,20,-6,0, -6,-24,-24,-6,0,
  24,-66,28,-82, -11,-61,5,-66
]
const punch=[
  [0,ready],
  [.15,[-3,-48,-.08,-.06,22,-31,20,-6,0,-4,-23,-24,-6,0,
    12,-58,20,-72, -11,-60,8,-66]],
  [.34,[10,-46,.38,-.05,32,-30,20,-6,0,-9,-26,-24,-8,.23,
    44,-72,61,-74, 1,-58,17,-58]],
  [.58,[11,-46,.4,-.04,32,-30,20,-6,0,-9,-26,-24,-8,.23,
    45,-72,62,-74, 2,-57,18,-58]],
  [.79,[6,-48,.21,-.03,28,-30,20,-6,0,-9,-25,-24,-7,.1,
    33,-66,42,-78, -6,-58,11,-62]],
  [1,ready]
]
const kick=[
  [0,ready],
  [.15,[0,-47,.18,.05,20,-28,14,-6,0,8,-21,-16,-9,.3,
    27,-62,24,-78, -7,-56,8,-63]],
  [.25,[5,-53,-.05,.02,19,-30,7,-6,0,24,-61,3,-39,.5,
    23,-66,25,-84,-15,-70,-5,-57]],
  [.35,[8,-55,-.42,.07,14,-29,6,-6,0,32,-64,60,-70,-.55,
    16,-65,23,-81,-25,-67,-40,-57]],
  [.58,[8,-55,-.44,.07,15,-29,6,-6,0,32,-63,60,-69,-.55,
    16,-66,23,-82,-26,-67,-41,-56]],
  [.76,[5,-52,-.1,.01,19,-30,9,-6,0,25,-57,4,-37,.5,
    25,-67,22,-83,-14,-64,-16,-49]],
  [.89,[2,-46,.2,.07,21,-29,15,-6,0,4,-20,-20,-9,.43,
    25,-59,26,-74, -9,-54,6,-58]],
  [1,ready]
]
const flinch=[
  0,-44,-.33,-.29, 24,-29,21,-6,0, -4,-20,-24,-6,0,
  13,-58,26,-69,-23,-52,-36,-62
]
const hurt=[[0,ready],[.27,flinch],[.48,flinch],[1,ready]]
const knocked=[
  [0,ready],[.15,flinch],
  [.42,[0,-49,-.29,-.17,22,-39,12,-13,.3,9,-33,-12,-14,.73,
    19,-65,32,-77,-30,-60,-44,-58]],
  [.77,[0,-16,.51,.46,24,-25,28,-6,.03,17,-6,-9,-6,0,
    24,-23,22,-11, 14,-22,29,-5]],
  [1,[0,-19,.37,.69,23,-27,28,-6,0,16,-7,-10,-6,0,
    20,-26,24,-14,7,-24,24,-17]]
]
const winner=[
  [0,ready],
  [.35,[0,-53,0,.16,16,-29,16,-6,0,-1,-28,-15,-6,0,
    22,-68,13,-76,-14,-64,3,-72]],
  [.65,[0,-55,-.02,-.085,15,-30,16,-6,0,-1,-29,-15,-6,0,
    25,-71,17,-84,-5,-66,12,-75]],
  [1,[0,-55,-.02,-.085,15,-30,16,-6,0,-1,-29,-15,-6,0,
    23,-71,16,-83,-5,-66,12,-75]]
]
// Shift the rear hip first, step into the strike, then draw the feet together.
// The knuckles reach (+38,-37.5) in world units at 40% of the animation.
const salute=[
  [0,ready],
  [.10,[-4,-49,.025,.025,22,-30,20,-6,0,-5,-24,-24,-6,0,
    21,-64,25,-81, -12,-60,5,-68]],
  [.22,[-10,-42,-.12,-.09,16,-26,19,-7,.02,-8,-19,-24,-6,0,
    8,-54,17,-69, -8,-59,7,-71]],
  [.30,[-6,-41,.065,-.10,19,-27,24,-13,-.16,-6,-17,-24,-6,0,
    12,-54,24,-68, -9,-54,6,-64]],
  [.35,[5,-42,.29,-.025,32,-27,35,-6,0,-7,-21,-24,-7,.1,
    34,-63,47,-74, -3,-55,12,-59]],
  [.40,[14,-45,.47,.01,38,-28,35,-6,0,-8,-25,-24,-9,.29,
    52,-71,70,-74, 5,-58,22,-54]],
  [.46,[14,-45,.47,-.055,38,-28,35,-6,0,-8,-25,-24,-9,.29,
    52,-71,70,-74, 3,-59,20,-54]],
  [.51,[12,-44,.39,-.08,37,-27,35,-6,0,-9,-24,-24,-8,.2,
    44,-66,60,-74, 0,-57,17,-53]],
  [.59,[5,-47,.12,.02,30,-29,35,-6,0,-8,-24,-24,-6,0,
    29,-63,39,-78, -10,-59,7,-58]],
  [.65,[1,-52,-.03,.04,22,-33,19,-11,-.12,-6,-26,-24,-7,.12,
    21,-68,33,-78, -9,-64,7,-72]],
  [.676,[0,-54,-.025,.035,16,-30,11,-6,0,-5,-28,-22,-8,.18,
    20,-68,28,-76, -3,-65,14,-77]],
  [.706,[0,-55,-.025,0,14,-31,11,-6,0,-1,-30,-10,-6,0,
    19,-68,25,-76, 2,-69,18,-80]],
  [.735,[0,-55,-.025,.055,14,-31,11,-6,0,-1,-30,-10,-6,0,
    19,-68,25,-76, 2,-69,18,-80]],
  [.81,[-4,-53,.25,.38,12,-30,11,-6,0,0,-29,-10,-6,0,
    24,-63,30,-71, 9,-65,24,-75]],
  [.845,[-4,-53,.25,.38,12,-30,11,-6,0,0,-29,-10,-6,0,
    24,-63,30,-71, 9,-65,24,-75]],
  [.94,[0,-55,-.035,-.05,14,-31,11,-6,0,-1,-30,-10,-6,0,
    19,-68,25,-76, 2,-69,18,-80]],
  [1,[0,-55,-.025,-.015,14,-31,11,-6,0,-1,-30,-10,-6,0,
    19,-68,25,-76, 2,-69,18,-80]]
]
// The parent scene supplies the ballistic displacement from .22 to .78.
// Keep the supporting foot on the floor during the crouch and landing.
const crescent=[
  [0,ready],
  [.14,[-4,-39,.28,.10,22,-25,20,-6,0,3,-17,-19,-8,.23,
    20,-50,32,-65, -13,-53,-26,-44]],
  [.22,[1,-52,.18,-.07,22,-30,18,-6,0,14,-34,-7,-22,.63,
    28,-68,30,-86, -12,-66,-27,-61]],
  [.31,[2,-55,-.09,-.10,13,-31,-2,-15,.66,23,-67,9,-49,.46,
    20,-70,17,-88, -25,-75,-32,-60]],
  [.39,[5,-56,-.30,-.04,9,-31,-13,-23,.95,20,-74,32,-55,.16,
    18,-76,24,-92, -30,-74,-43,-64]],
  [.46,[5,-56,-.51,.04,6,-31,-16,-25,1.04,22,-68,45,-77,-.75,
    13,-81,20,-96, -34,-69,-49,-58]],
  [.50,[5,-56,-.55,.07,6,-31,-16,-25,1.04,21,-72,41,-89,-1,
    11,-81,18,-97, -34,-68,-49,-57]],
  [.54,[5,-56,-.55,.065,6,-31,-16,-25,1.04,21,-72,41,-89,-1,
    11,-81,18,-97, -34,-68,-49,-57]],
  [.61,[4,-55,-.32,.02,11,-30,-9,-18,.80,19,-71,29,-51,.06,
    16,-74,23,-90, -30,-72,-34,-56]],
  [.70,[1,-52,.02,.045,19,-30,10,-10,.33,17,-45,1,-28,.65,
    22,-67,24,-84, -18,-65,-5,-56]],
  [.78,[1,-50,.16,.06,24,-31,20,-6,0,3,-24,-17,-12,.53,
    26,-63,31,-80, -11,-62,2,-54]],
  [.85,[0,-39,.31,.15,26,-26,20,-6,0,-1,-16,-22,-8,.19,
    25,-50,35,-65, -9,-51,7,-46]],
  [1,ready]
]
function tween(frames,p){
  let i=1
  while(i<frames.length-1 && frames[i][0]<p)i++
  const [a,A]=frames[i-1],[b,B]=frames[i]
  const f=ease(a,b,p)
  return A.map((x,j)=>mix(x,B[j],f))
}
const stride=[
  [0,[24,-35,30,-11,-.22]],
  [.17,[19,-28,9,-6,0]],
  [.36,[5,-25,-16,-7,.21]],
  [.50,[-8,-30,-31,-12,.8]],
  [.65,[-7,-23,-33,-28,1.24]],
  [.83,[18,-38,-4,-23,1.03]],
  [1,[24,-35,30,-11,-.22]]
]
// Alternate each stride with the opposite arm. The fist travels in an arc
// around the elbow rather than passing through it halfway through a stride.
const swing=[
  [0,[-18,-71,-25,-55]],
  [.16,[-11,-64,-2,-49]],
  [.34,[11,-65,26,-72]],
  [.50,[17,-69,27,-84]],
  [.66,[11,-65,27,-71]],
  [.84,[-13,-65,-3,-50]],
  [1,[-18,-71,-25,-55]]
]
function run(walk){
  const k=(walk/PI*.5%1+1)%1,l=(k+.5)%1
  const weight=sin(k*PI*4-.42)
  const far=tween(swing,k).map((n,i)=>n+(i%2?3:10))
  return [0,-51+3.2*weight,.28+.04*weight,-.05,
    ...tween(stride,k),...tween(stride,l),...far,...tween(swing,l)]
}
const actions={punch,kick,hurt,ko:knocked,win:winner,salute,crescent}
let surface,context,image
export function drawRin(c,{x,y,t=0,face=1,action='idle',p=0,walk=0,scale=1}){
  if(!surface){
    surface=typeof OffscreenCanvas==='function'?new OffscreenCanvas(width,height):document.createElement('canvas')
    surface.width=width;surface.height=height
    context=surface.getContext('2d')
    image=new ImageData(new Uint8ClampedArray(pixels.buffer),width,height)
  }
  pixels.fill(0)
  const running=action==='run'
  const [hx,hip,lean,tilt,kx,ky,ax,ay,af,ux,uy,vx,vy,vf,fx,fy,fa,fb,nx,ny,na,nb]=
    running?run(walk):actions[action]?tween(actions[action],p):ready
  const greeting=action==='salute'
  const breath=action==='idle'?sin(t*4)*1.25:greeting?sin(t*3.35)*1.1*ease(.90,1,p):0
  const y0=hip+breath
  const cs=cos(lean),sn=sin(lean)
  const neckX=hx+sn*35,neckY=y0-cs*35
  const wind=running?1:action==='kick'||action==='punch'?sin(p*PI):
    greeting?1.55*ease(.25,.41,p)*(1-ease(.48,.76,p))+.17*ease(.89,1,p):
    action==='crescent'?1.5*ease(.14,.36,p)*(1-ease(.58,.96,p)):0
  ribbon(neckX-6,neckY-3,t,wind,true)
  ribbon(neckX-6,neckY-2,t,wind,false)
  arm([hx+7*cs+29*sn,y0+7*sn-29*cs],[fx,fy+breath],[fa,fb+breath],false,greeting&&p>=.62)
  leg([hx+5,y0],[kx,ky],[ax,ay],af,false)
  leg([hx-5,y0],[ux,uy],[vx,vy],vf,true)
  pose(hx,y0,lean,()=>{
    jacket()
    belt()
  })
  const bow=greeting&&p>.768&&p<.892
  pose(neckX+1,neckY-5,tilt,()=>head(t,bow||action==='hurt'||action==='ko'||(action==='win'&&p>.36&&p<.62)))
  arm([hx-8*cs+29*sn,y0-8*sn-29*cs],[nx,ny+breath],[na,nb+breath],true)
  context.putImageData(image,0,0)
  c.save()
  c.translate(round(x*2)/2,round(y*2)/2)
  c.scale((face<0?-1:1)*scale/2,scale/2)
  c.imageSmoothingEnabled=false
  c.drawImage(surface,-origin,-base)
  c.restore()
}
