// The riverfront seen from the tournament terrace. Rendered in 480 x 270
// native pixels so ripples can mirror the actual roofs, lights and windows.
const {round,abs,min,max,sin,cos,sqrt,pow}=Math
const accents=['#fe835d','#42deff','#ffad54','#53f3bd','#6fbaff','#bf93ff','#ff6478','#ffd474']
const skies=['#5364c3','#3166a4','#8b4385','#277589','#3c4bbc','#6d54a2','#a7487a','#80407e']
export function paintSkyline(c,stage=0,light=0){
  const day=light>=.5
  let seed=22127
  const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
  const rand=n=>Math.floor(rnd()*n)
  const accent=day?'#ffdb93':accents[stage]
  const sheet=document.createElement('canvas')
  sheet.width=480;sheet.height=270
  const b=sheet.getContext('2d',{alpha:false})
  b.imageSmoothingEnabled=false
  const box=(p,x,y,w=1,h=1)=>{
    b.fillStyle=p;b.fillRect(round(x),round(y),round(w),round(h))
  }
  function line(p,...a){
    for(let i=2;i<a.length;i+=2){
      const x=a[i-2],y=a[i-1],dx=round(a[i]-x),dy=round(a[i+1]-y),k=max(1,abs(dx),abs(dy))
      for(let j=0;j<=k;j++)box(p,x+dx*j/k,y+dy*j/k)
    }
  }
  function oval(p,x,y,w,h=w){
    for(let i=-h;i<=h;i++){
      const a=round(w*sqrt(1-i*i/((h+.3)*(h+.3))))
      box(p,x-a,y+i,2*a+1)
    }
  }
  function wash(y,h,...colors){
    const g=b.createLinearGradient(0,y,0,y+h)
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
    box(g,0,y,480,h)
  }
  function glow(p,x,y,r){
    const g=b.createRadialGradient(x,y,0,x,y,r)
    g.addColorStop(0,p);g.addColorStop(.35,p.slice(0,7)+'33');g.addColorStop(1,p.slice(0,7)+'00')
    box(g,x-r,y-r,r*2,r*2)
  }

  // A warm edge on the low cloud banks as the sun climbs.
  wash(0,167,...day?['#372562','#b65384','#ff9379','#ffcd83','#ffb278']:
    ['#050c26','#0c1d50','#213981',skies[stage],'#ff8985'])
  for(let i=0;i<360;i++){
    const x=rand(480),y=rand(130),color=['#d48365','#7a8ad4','#345db6','#fff2bc'][rand(4)]
    b.globalAlpha=(day?.35:.95)*(1-y/168)*rnd()
    box(color,x,y)
    if(i%20===0){
      box('#bfdeff',x-1,y,3);box('#bcddff',x,y-1,1,3);box('white',x,y)
    }
  }
  b.globalAlpha=1
  glow(day?'#ffd396dd':'#4779fbaa',93,49,105)
  function moon(x,y){
    const r=day?25:22
    glow('#ffac54a9',x,y,r*2.3)
    glow('#ffffbfcf',x,y,r*1.4)
    oval(day?'#ffffe8':'#fff5c2',x,y,r)
    oval(day?'#ffebaf':'#ffda75',x,y,r-1)
    const colors=day?['#fff8d6','#ffe7a5','#fff5ba']:['#ffee97','#ffbd54','#ffcc60']
    if(!day)for(let i=0;i<23;i++){
      const a=rnd()*6.28,d=rnd()*18,u=cos(a)*d,v=sin(a)*d
      const p=colors[i%3]
      for(let j=0;j<15;j++){
        const dx=round(u+rand(7)-3),dy=round(v+rand(7)-3)
        if(dx*dx+dy*dy<335)box(p,x+dx,y+dy,rand(2)+1,rand(2)+1)
      }
    }
    if(day)glow('#fff9d8cc',x,y,r)
  }
  moon(93,48)
  function cloud(x,y,w,h,level){
    const [shadow,body,edge]=(day?
      [['#c15b83','#ff9785','#ffda92'],['#894478','#ba537e','#ff9a84'],['#74376b','#964378','#ed776f']]:
      [['#263b85','#344e99','#527ccc'],['#13275f','#233c7d','#3865b4'],['#101b46','#17295c','#2b478c']])[level]
    const lobes=[]
    for(let i=0;i<9;i++){
      const u=rnd()*.82+.09
      lobes.push([u*w,(.09+.13*rnd())*w,(1-abs(.5-u)*1.55)*(.3+rnd()*.7)*h])
    }
    for(let i=0;i<w;i++){
      let k=0
      for(const [m,v,a] of lobes)k=max(k,a*sqrt(max(0,1-((i-m)/v)**2)))
      const edgeFade=min(1,i/10,(w-i-1)/10)
      const rise=round(edgeFade*(k+sin(i*.61)+sin(i*.21)*1.4))
      const j=round(1.5*sin(i*.11)+sin(i*.37))
      if(rise>j){
        box(edge,x+i,y-rise,1,rise+1)
        box(body,x+i,y-rise+1+round(i%3===1&&rise>7),1,max(1,rise-j))
        const shade=round(.67*rise+sin(i*.22)*2)
        if(shade>j)box(shadow,x+i,y-shade,1,shade-j+1)
      }
    }
    for(let i=0;i<w/6;i++){
      const u=rand(w),v=rand(6)-2
      box(i%4?shadow:body,x+u-7,y+v,2+rand(15))
    }
  }
  // Long thin gaps leave the fireworks silhouetted against open sky.
  for(const args of [[-20,80,124,34,1],[0,92,130,15,1],[119,71,81,9,1],[286,79,93,19,1],[391,59,132,34,2],
    [313,103,134,15,0],[-21,119,99,18,0],[75,112,103,12,0],[189,99,66,10,0],[0,129,250,10,0],
    [291,123,205,18,0],[-32,42,94,20,2],[395,25,111,21,2]])cloud(...args)
  for(const [x,y,w] of [[39,54,47],[51,52,21],[98,64,44],[113,66,32],[68,61,8],[84,55,4]]){
    box(day?'#ffc08a':'#3c55a2',x,y,w)
    box(day?'#fff7bd':'#7386c7',x+3,y-1,round(w*.66))
  }

  // Three overlapping layers of distant needles and limestone cliffs.
  const mountains=day?['#c66b7c','#a05374','#663862']:['#344792','#233977','#192858']
  for(let k=0;k<3;k++){
    const base=145+10*k
    const peaks=[]
    for(let i=-50;i<540;i+=14+rand(16))peaks.push([i,14+rand(34),7+rand(19)])
    for(let x=0;x<480;x++){
      let high=0
      for(const [i,h,w] of peaks){
        const u=(x-i)/w
        if(abs(u)<1)high=max(high,h*pow(1-u*u,.42))
      }
      const fringe=3*sin(x*.18)+sin(x*.83)+rand(2)
      const y=round(base-high+fringe)
      box(mountains[k],x,y,1,176-y)
      if(x%9===0||rnd()<.21)box(day?'#ffd29125':'#759ee832',x,y+1,1,rand(13)+3)
      if(rnd()<.05)box(mountains[k],x,y-3,1,5)
    }
    wash(base-20,23,...day?['#ffba8900','#ffc38ca6']:['#787bd900','#7067bf80'])
  }

  const ink=day?'#351836':'#090c26'
  const lit=day?'#ffe291':'#ffd986',copper=day?'#ef9266':'#b85542'
  const timber=day?'#702639':'#411939'
  const roof=day?['#351e44','#542949','#9c4c64','#ed8c6b']:['#0b1031','#142052','#284486','#5a83c3']
  const shade=day?'#562759':'#181c49'
  const harbor=day?'#46214d':'#111737'
  function lantern(x,y,n=1){
    const r=n+1
    if(n>0)glow('#ff572255',x,y,6+r*3)
    box(ink,x-1,y-r-2,3,2*r+5)
    oval('#a32139',x,y,r,r+1)
    oval('#f45124',x,y,r-1,r)
    box('#ffaf3b',x,y-r,1,2*r+1)
    if(n>1){
      box(lit,x-1,y-r+1,2,2*r-1)
      box('#ef9325',x-2,y-r-2,5)
      box('#ef9325',x-2,y+r+2,5)
      box('#de382a',x,y+r+3,1,3)
      box(lit,x,y+r+3)
    }
    glow('#ff4a2ca6',x,y,4+r*2)
  }
  function eave(x,y,w,h,big=false){
    const bend=big?7:3
    for(let i=-w;i<=w;i++){
      const u=abs(i)/w
      const bottom=y-round(bend*pow(u,4))
      const top=y-h+round(h*(1-(1-u)**2.3)*.76-bend*pow(u,7))
      box(ink,x+i,top,1,bottom-top+4)
      box(roof[1],x+i,top+1,1,bottom-top-1)
      if(i%3===0){
        box(roof[2],x+i,top+1,1,max(1,bottom-top-2))
        box(roof[3],x+i,bottom)
      }
      box(roof[2],x+i,bottom-1)
      if(i%4===0)box(copper,x+i,bottom+2)
      if(big&&i%2===0)box(roof[3],x+i,top)
    }
    for(const dir of [-1,1]){
      const a=x+dir*w,j=y-bend
      line(ink,a-4*dir,j-3,a+dir,j-4,a+3*dir,j-8,a+4*dir,j-7,a+dir,j)
      line(roof[3],a-3*dir,j-5,a+dir,j-5,a+2*dir,j-8)
      box(lit,a+2*dir,j-8)
      if(big){
        line(copper,a-4*dir,j+3,a-4*dir,j+8)
        lantern(a-4*dir,j+10,1)
      }
    }
  }
  function walls(x,y,w,h){
    box(ink,x-w-1,y,2*w+3,h)
    box(timber,x-w,y+3,2*w,h-3)
    for(let i=-w+2;i<w-2;i+=5){
      const mid=abs(i)<w-3
      box('#bb3a2b',x+i,y+5,4,h-8)
      box(mid?'#ff9640':'#672334',x+i+1,y+6,3,h-10)
      box(lit,x+i+1,y+6,1,h-10)
      box(timber,x+i+2,y+6,1,h-11)
      box(timber,x+i,y+7,4)
      box(timber,x+i,y+h-6,4)
    }
    for(const i of [-w+1,w-2,-3,3]){
      box('#701d32',x+i,y+1,2,h-2)
      box('#f46b36',x+i,y+4)
      box(copper,x+i,y+6,1,h-8)
    }
    box(copper,x-w,y+h-3,2*w)
    box(ink,x-w-2,y+h-1,2*w+5)
  }
  function pagoda(x,y,width,floors){
    for(let i=0;i<floors;i++){
      const w=width-3*i,h=19-i
      y-=h
      walls(x,y,round(w*.62),h)
      eave(x,y,w,i===floors-1?19:11,true)
    }
    box(ink,x-1,y-28,3,14)
    for(let i=1;i<=4;i++){
      box(roof[2],x-i,y-29+i*3,2*i+1)
      box(lit,x+i,y-29+i*3)
    }
    box(ink,x,y-35,1,9)
    box(lit,x,y-35)
  }
  function houses(y,near){
    for(let x=-10;x<500;){
      const width=near?17+rand(16):6+rand(10)
      const h=near?7+rand(21):4+rand(19)
      const color=near?harbor:shade
      box(color,x,y-h,width,h)
      for(let i=3;i<width-3;i+=4)for(let j=2;j<h-2;j+=5){
        if(rnd()<.49)continue
        box([accent,copper,lit,'#fd6342'][rand(4)],x+i,y-j,1+rand(2),rand(2)+1)
      }
      if(near){
        eave(x+round(width/2),y-h,round(width/2)+3,5+rand(4))
        if(rnd()<.36)box(accent,x+2,y-h+4,1,max(1,h-5))
      }else if(rnd()<.5){
        box(color,x+2,y-h-3,width-5,3)
        box(color,x+3,y-h-7,1,7)
        box(accent,x+3,y-h-7)
      }
      x+=width-1
    }
  }
  houses(158,false)
  pagoda(200,168,18,2)
  pagoda(404,171,21,3)
  houses(174,true)
  wash(126,48,day?'#ff815500':'#2e4ace00',day?'#ef7b4780':'#233faa80')
  wash(144,30,'#060a3100',day?'#40132e6f':'#0a143d95')
  box(harbor,0,173,480,5)
  // Lanterns in the lower arcade and small stage-coloured shop signs.
  for(let i=3;i<480;i+=15){
    const h=1+i*13%5,visible=(i+stage*15)%75
    const col=visible===3?accent:'#ff884c'
    box(ink,i-1,165-h,14,8+h)
    box(roof[2],i-2,165-h,16)
    for(let j=0;j<11;j+=3)box(visible%2?'#7c3435':'#6e454e',i+j,166-h,1,5+h)
    if(visible===3){
      box(ink,i+1,153+h,4,15)
      box(accent,i+2,154+h,2,12)
      box('#fcfad9',i+2,154+h,1,10)
      glow(accent+'80',i+2,160+h,10)
    }else if(visible%2===0){
      for(let j=0;j<13;j+=4)box('#ff9340',i+j,167-h,2,1)
    }
    for(let j=0;j<12;j+=4){
      box(col,i+j,171,2,2);box(lit,i+j,171)
    }
    glow(col+'72',i+4,171,10)
  }
  for(let i=0;i<480;i+=4)box(i%3?copper:lit,i,174,2)
  pagoda(31,176,32,5)
  pagoda(465,176,35,4)

  // Mirror the waterfront in horizontal strips of varying displacement.
  for(let j=0;j<42;j++){
    const k=rand(3+round(j*.6)),u=rand(2)?k:-k
    b.drawImage(sheet,0,175-j*2,480,1,u,177+j,480,1)
  }
  wash(177,42,...day?['#70275961','#5119468a','#301b42ca']:['#09154c7f','#0b1b5499','#071139ee'])
  for(let i=0;i<680;i++){
    const x=rand(480),v=rand(39)
    box(day?'#ff966343':'#437bb248',x,177+v,rand(9)+1)
    if(i%7===0)box(i%14?'#f3946780':'#ffd57690',93+(rnd()-.5)*(v+6),177+v,rand(6)+1)
  }
  for(let i=3;i<480;i+=15){
    if((i+stage*15)%75!==3)continue
    for(let j=0;j<25;j++){
      const k=(j*7)%11
      box(accent+(k<4?'71':'43'),i+k-3,178+j,1+k%4)
    }
  }
  // Near roofs frame the canal.
  for(const x of [3,481]){
    walls(x,155,38,54)
    eave(x,156,52,27,true)
    eave(x,186,59,20,true)
    for(let i=-37;i<39;i+=8){
      box(ink,x+i,163,2,16)
      box(copper,x+i,164)
      box(ink,x+i,194,2,14)
    }
    box(ink,x-39,166,78)
    box(ink,x-39,169,78)
    box(ink,x-39,171,78)
    box(accent,x-39,174,78)
    for(let i=-27;i<39;i+=20)lantern(x+i,168,2)
  }
  // Lanterns fixed to a curved chain at either end of the terrace.
  for(const dir of [-1,1]){
    for(let i=0;i<=91;i++){
      const x=dir<0?i:479-i,y=round(135+1.05*i-.006*i*i)
      box(ink,x,y,1,2)
      if(i%16===4){
        box(ink,x,y,1,6)
        lantern(x,y+9,i<40?3:i<76?2:1)
      }
    }
  }

  // The rear parapet is low behind the fighter. Stone joints converge on the
  // eye line above her feet and diamond inlays mark the lower edge.
  const s=day?['#281531','#4b253d','#7d3d50','#b46161','#ef9a77']:['#090d21','#171932','#26264a','#38416a','#6577a4']
  box(s[0],0,202,480,9)
  box(s[3],0,202,480)
  box(s[2],0,203,480,2)
  box(s[1],0,205,480,4)
  for(let i=2;i<480;i+=6){
    box(s[0],i,205,1,4)
    box(s[2],i+1,205,1,4)
    box(copper,i,203)
  }
  for(let i=0;i<480;i+=54){
    box(s[0],i,197,10,14)
    box(s[2],i+2,197,6,11)
    box(s[3],i+3,198,1,9)
    box(s[0],i-1,196,12,2)
    box(s[4],i-1,195,12)
    box(s[3],i+1,194,8)
    box(s[2],i+3,192,4,2)
    box(accent,i+4,192,2)
  }
  for(let row=0;row<4;row++){
    const y=[210,219,232,248,270][row],bottom=[219,232,248,270][row]
    const mod=43+16*row
    for(let j=y;j<bottom;j++){
      const f=(j-y)/(bottom-y)
      box(j===y?s[0]:j===y+1?s[3]:s[2],0,j,480)
      for(let i=-8;i<=10;i++){
        const start=round(126+(i+.5*(row%2))*(mod+16*f))
        box(s[0],start,j,1+row*.4)
        box(s[3],start+1+row*.4,j,1)
        if((i+row)%2)box('#00001020',start+3,j,mod+16*f-3)
      }
    }
  }
  for(let i=0;i<820;i++){
    const x=rand(480),y=rand(52)+212
    box(i%4?'#08091e27':'#e8d1ff16',x,y,1+rand(5))
  }
  box(s[1],0,236,480,4)
  box(s[0],0,237,480,2)
  box('#a06c51',0,237,480)
  for(let i=10;i<480;i+=30){
    line(copper,i-5,237,i,235,i+5,237,i,239,i-5,237)
    box(lit,i-1,237,3)
  }
  wash(210,60,'#07071a00','#07071a30','#05061799')
  c.save()
  c.imageSmoothingEnabled=false
  c.drawImage(sheet,0,0,960,540)
  c.restore()
}
