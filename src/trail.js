import {T,pi,tau,put,group,Shapes,paint,card,world,rng,canvasTexture,rand,pick,lerp,smooth,clamp,buildGeo,ink,gold} from './paint.js'
import {valley,field,blend,wet,texture} from './valley.js'
import {plants} from './forest.js'

import {alpine,cave,streams,crossing,limit,zones,zone,route,finish,gears,forks,fork,logs,targets,caches,lanterns} from './route.js'
export * from './route.js'

const stones=[0x998d6e,0xb3ab86,0x686f59,0x8d8667,0x817b69]
const rise=[.047,.048,.089,.173,.098,.077,.094,.21,.129,.063,.193,.183]
const base=[0]
for(let i=1;i<zones.length;i++)base.push(base[i-1]+(zones[i].s-zones[i-1].s)*rise[i-1])
export function grade(s){
  const z=zone(s)
  return base[z.i]+(Math.min(s,finish)-z.s)*rise[z.i]
}
export function floor(x,s){
  const mix=blend(x,s)
  if(mix===1)return field(x,s)
  const d=Math.abs(x-route(s))
  const humps=Math.sin(x*.49)*Math.cos(.581*s)*.31+Math.sin(x*.228+s*.14)*.62+Math.cos(.19*s)*.33
  const valley=smooth(3,19,d)*(.9+Math.sin(s*.2)*1.25+Math.sin(x*.29)*.7)
  const hill=(humps+valley+smooth(17,27,d)*3.3)*smooth(1.4,7,d)
  let y=grade(s)+hill*(1-alpine(s))-.11*Math.sin(s*.69)*smooth(29,45,s)
  const brook=crossing(s)
  if(brook)y=lerp(y,grade(brook)-1.12,smooth(5,2.6,Math.abs(s-brook)))
  y+=cave(s)*smooth(4.57,6.85,d)*6.3
  y-=alpine(s)*Math.pow(Math.max(0,d-limit(s)+.2),1.19)*.61
  y-=Math.pow(Math.max(0,s-finish-3),1.2)*.68
  return mix?lerp(y,field(x,s),mix):y
}
export function ground(x,s){
  const brook=crossing(s)
  if(brook&&Math.abs(s-brook)<4.9&&Math.abs(x-route(brook))<2.62)return grade(brook)+.05
  return floor(x,s)
}
export function blocked(x,s){
  const brook=crossing(s)
  return wet(x,s)||!!brook&&Math.abs(s-brook)<3.6&&Math.abs(x-route(brook))>2.21
}
function land(parent,xMin,xMax,sMin,sMax,height,tint,step=.42){
  const nx=Math.ceil((xMax-xMin)/step),ns=Math.ceil((sMax-sMin)/step)
  const pos=[],idx=[],colors=[]
  for(let i=0;i<=ns;i++)for(let j=0;j<=nx;j++){
    let x=xMin+j*step, s=sMin+i*step
    const k=i*(nx+1)+j
    pos.push(x,height(x,s),-s)
    colors.push(...tint(x,s))
    if(i&&j)idx.push(k-nx-2,k-nx-1,k,k-nx-2,k,k-1)
  }
  return put(parent,new T.Mesh(buildGeo(pos,null,colors,null,idx),paint(height===floor?'PAINT FLOOR GROUND BOTH':'PAINT FLOOR BOTH')))
}
function groundWash(shadows){
  const random=rng(322)
  world.washMap.value=canvasTexture(1024,4096,(c,w,h)=>{
    c.scale(w/96,h/(finish+96));c.translate(48,48)
    c.fillStyle='#ffffff';c.fillRect(-48,-48,96,finish+96)
    function patch(x,s,a,b,opacity,angle=0){
      c.save();c.translate(x,s);c.rotate(angle);c.scale(a,b)
      const grad=c.createRadialGradient(0,0,0,0,0,1)
      grad.addColorStop(0,'rgba(35,82,90,'+opacity+')')
      grad.addColorStop(.68,'rgba(48,93,120,'+opacity*.78+')')
      grad.addColorStop(1,'rgba(57,105,108,0)')
      c.fillStyle=grad;c.fillRect(-1,-1,2,2)
      c.restore()
    }
    for(let i=0;i<6500;i++){
      const x=random()*72-36,s=random()*finish
      patch(x,s,random()*5,random()*3,random()*.22,.62)
    }
    for(const [x,s,r,tree] of shadows){
      if(r<.23)continue
      if(tree)patch(x+r*.61,s+.33*r,r*1.29,r*.79,.38,.6)
      patch(x+.18*r,s+.09*r,r*1.34,r,.44)
    }
    for(const s of logs)patch(route(s)+.26,s+.19,5,.71,.68)
    for(const {x,s} of gears)patch(x+.19,s+.079,1.36,1.08,.5)
    patch(route(finish)+.54,finish+.32,1.78,1.31,.55)
  })
}
const paths=Array.from({length:Math.ceil(finish/16)+5},(_,i)=>forks.filter(t=>Math.abs(i*16+8-t.s)<22).flatMap(fork))
function lane(x,s){
  let dist=99
  for(const b of paths[Math.floor(s/16)]||[]){
    const t=clamp(((x-b.x)*b.dx+(s-b.s)*b.ds)/(b.dx*b.dx+b.ds*b.ds))
    dist=Math.min(dist,Math.hypot(x-b.x-t*b.dx,s-b.s-t*b.ds))
  }
  return dist
}
function tint(x,s){
  const d=Math.abs(x-route(s))
  const valleyColor=blend(x,s)>0?texture(x,s,rand):null
  const rough=rand(-.32,.32)+.21*Math.cos(s*1.2)
  const path=1-smooth(1.44,2.51,Math.min(d,lane(x,s)+1.04)+rough)
  const autumn=smooth(267,335,s)*(1-smooth(474,530,s))
  const grass=clamp(.46+.22*Math.cos(x*1.26+s*.22)+.13*Math.sin(s*1.23)-.28*smooth(3,15,d)+rand(-.12,.12))
  const forest=smooth(143,233,s)*(1-smooth(1620,1870,s))
  const ledge=alpine(s),cavern=cave(s)
  const dry=[.874,.726,.436], lush=[.55+.23*autumn,.685-.073*autumn,.203],stone=[.635,.601,.486]
  const shade=rand(-.044,.044)-.14*forest*(1-path)-.06*Math.sin(s*.86+x*.64)*forest
  return lush.map((v,i)=>{
    let color=lerp(v+(grass-.5)*[.57,.36,.077][i],dry[i],path)+shade
    color=lerp(color,stone[i]+shade*1.52+path*.08,ledge)
    if(valleyColor)return lerp(color,valleyColor[i],blend(x,s))
    return lerp(color,stone[i]*.84+shade+path*.135,cavern)
  })
}
function adjacent(parent,start){
  const walls=new Shapes(),crystals=new Shapes()
  for(let s=start;s<start+28;s+=2.33){
    for(const side of [-1,1]){
      const x=route(s)+side*6.73
      walls.rock(0x6c6e7e,x,grade(s)+2.36,-s,2.04,4.7,2.47,rand(0,1))
      walls.rock(0x465269,x,grade(s)+5.47,-s,3.36,2.86,2.5,rand(0,1))
      for(let i=0;i<2;i++){
        let h=rand(.48,1.41),xx=route(s)+side*rand(3.2,3.96),z=s+rand(-1.1,1.1)
        crystals.cone(pick([0x62ccc8,0x49f9e9,0x76ade3]),xx,floor(xx,z)+h*.42,-z,.21,h,.06,side*.16)
      }
    }
    walls.rock(0x565575,route(s),grade(s)+7.1,-s,5.8,2.14,2.33,0,rand(-.24,.24))
    walls.cone(0x4b535b,route(s)+rand(-3,3),grade(s)+5.01,-s,.51,rand(1,2.4),pi)
  }
  walls.draw(parent,false,'PAINT WALL');crystals.draw(parent,false,'PAINT GLOW')
}
function bridge(parent,stream){
  const b=new Shapes(), cx=route(stream),y=grade(stream)
  const water=new Shapes()
  water.box(0x48a6ae,0,y-.52,-stream,94,.091,6.8)
  water.draw(parent,false,'PAINT WATER FLAT')
  for(let j=-9;j<=9;j++){
    b.box(pick([0xae6735,0xb37a41,0xcb8a4a]),cx,y-.07,-stream-j*.506,5.14,.25,.493,.034)
    for(const side of [-1,1])b.tube(ink,cx+side*2.14,y+.061,-stream-j*.506,.048,.011)
  }
  for(const side of [-1,1]){
    for(let j=-2;j<=2;j++)b.tube(0x663d21,cx+side*2.36,y+.325,-stream+2.2*j,.147,1.59)
    b.tube(0xca8f50,cx+side*2.36,y+.911,-stream,.094,9.31,pi/2)
    b.tube(0x92542c,cx+side*2.36,y+.522,-stream,.061,9.31,pi/2)
    for(let j=0;j<45;j++){
      const x=cx+side*rand(2.8,24),s=stream+pick([-1,1])*rand(2.1,3.62)
      const r=rand(.2,.8)
      b.rock(pick(stones),x,y-.68,-s,r,r*.79,r*.9,rand(0,tau))
    }
  }
  b.draw(parent,false)
}
function log(parent,s){
  const a=new Shapes(),x=route(s),y=grade(s)+.36
  a.tube(0x78452b,x,y,-s,.398,8.23,0,pi/2)
  for(const i of [-1,1]){
    a.tube(0xe9af65,x+4.12*i,y,-s,.329,.038,0,pi/2)
    a.tube(0xad6136,x+4.15*i,y,-s,.204,.031,0,pi/2)
    a.tube(0xe1a462,x+4.17*i,y,-s,.168,.018,0,pi/2)
    a.tube(0x7b4223,x+i*2.88,y+.249,-s,.172,1.06,0,i*.73)
    a.tube(0xe3a466,x+i*2.527,y+.643,-s,.159,.045,0,i*.73)
  }
  for(let i=0;i<29;i++){
    let ang=rand(0,pi)
    a.tube(pick([0x955d37,0x653521,0x4c3122]),x+rand(-3.1,3.1),y+Math.cos(ang)*.392,-s+Math.sin(ang)*.392,.028,rand(.45,1.72),0,pi/2)
  }
  a.draw(parent)
}
function trailSign(parent,s,label,side){
  const x=route(s)+side*3.62,y=ground(x,s),b=new Shapes()
  const w=3.04
  b.box(0x70452c,x,y+.98,-s,.197,2.37,.281)
  b.box(0x6f4022,x,y+1.79,-s+.102,w,.76,.177,.067)
  b.box(0xb57238,x,y+1.79,-s+.205,w-.105,.66,.063,.023)
  b.draw(parent)
  const texture=canvasTexture(512,112,c=>{
    c.font='54px Lilita, sans-serif';c.textAlign='center';c.fillStyle='#fff4cb';c.fillText(label,225,76,406)
    c.strokeStyle=c.fillStyle;c.lineWidth=10;c.lineJoin='round';c.lineCap='round'
    c.beginPath();c.moveTo(443,61);c.lineTo(463,40);c.lineTo(483,61);c.moveTo(463,83);c.lineTo(463,40);c.stroke()
  })
  card(parent,paint('DRAWING FLAT',texture),x,y+1.79,-s+.246,w-.13,.61)
}
function summit(parent){
  const peak=group(parent,route(finish),grade(finish),-finish),base=new Shapes()
  for(let i=0;i<5;i++)base.rock(pick(stones),0,.17+i*.332,0,.98-i*.114,.322,.96-i*.109,i*1.21)
  base.tube(brass,0,1.96,0,.125,1.5)
  base.tube(ink,0,2.54,0,.35,.134)
  base.tube(gold,0,2.67,0,.289,.163)
  base.draw(peak)
  const lamp=new Shapes()
  lamp.ball(0xffdc53,0,3.203,0,.56)
  lamp.ball(0xfffecd,-.179,3.413,.447,.112)
  return lamp.draw(peak,false,'PAINT FLAT GLOW')
}
const brass=0xb97d31
const special=[...targets,...caches,...lanterns,{x:-9,s:14.45},{x:route(1583)-10,s:1583},{x:route(225)+11,s:225}]
export function mountain(parent){
  const paintPlants=plants(),green=paintPlants(parent),colliders=[],shadows=[]
  // Batch by trail section. Objects beyond the fog can be culled as a family.
  const sections=[]
  for(let start=-40;start<finish+30;start+=40){
    const end=start+40,mid=start+20
    const local=group(parent)
    sections.push({local,mid})
    const sites=special.filter(p=>p.s>=start-7&&p.s<end+7)
    const clear=(x,s)=>sites.some(p=>Math.abs(p.s-s)<4.4&&Math.abs(p.x-x)<4.6)||lane(x,s)<2
    land(local,-46,46,start,end,floor,tint,.625)
    for(let i=0;i<209;i++){
      const s=rand(start,end),x=route(s)+rand(-32,32),d=Math.abs(x-route(s))
      if(s<0||d<6.6||s<18&&d<11||s>1975||cave(s)>.2||crossing(s)||clear(x,s))continue
      const area=zone(s).i
      if(d<18&&rand()>([0,4,8,9].includes(area)?.24:.49))continue
      const tall=rand(5.6,13.2)*(1-smooth(1490,1988,s)*.76)
      const deciduous=area<=4&&rand()<(area===2?.84:.38)
      green.tree(x,floor(x,s),-s,tall,deciduous,area===2||rand()<.27)
      shadows.push([x,s,tall*.31,true])
      if(d<23)colliders.push({x,s,r:.58})
    }
    const rocks=new Shapes()
    for(let i=0;i<154;i++){
      const s=rand(start,end),x=route(s)+rand(-24,24),d=Math.abs(x-route(s))
      if(crossing(s)||d<1.7&&i%4||clear(x,s))continue
      const r=d<4.5?rand(.05,.24):rand(.13,1.22)
      rocks.rock(pick(stones),x,floor(x,s)-.12*r,-s,r,rand(.23,.66)*r,r*.82,rand(0,pi),rand(-.24,.24))
      shadows.push([x,s,r])
      if(r>.83&&d<=limit(s))colliders.push({x,s,r:r*.71})
    }
    if([500,1260,1340,1780,2060].includes(mid)){
      for(let j=0;j<24;j++){
        const s=start+5+j*.764
        rocks.rock(pick(stones),route(s),grade(s)-.053,-s,rand(1.31,2.12),.236,.78,0,.12)
      }
    }
    if(rocks.pos.length)rocks.draw(local,false)
    for(let i=0;i<(start<160?3160:1050);i++){
      const s=rand(start,end),x=route(s)+rand(-20,20),d=Math.abs(x-route(s))
      if(d<1.68+rand(-.31,.32)||crossing(s)||cave(s)>.22||lane(x,s)<.96||s>2085)continue
      const flower=rand()<.22+.178*Math.sin(s*.38)+.07*Math.sin(x*.4)
      green.grass(x,floor(x,s),-s,rand(.23,.68)*(flower?1.17:1)*(1-.52*alpine(s)),flower)
    }
  }
  green.finish()
  groundWash(shadows)
  streams.forEach(s=>bridge(parent,s))
  logs.forEach(s=>log(parent,s))
  for(let i=0;i<8;i++)adjacent(parent,841+28*i)
  zones.forEach((z,i)=>trailSign(parent,z.s+6,i?z.name:'Brush Brook',i%2?-1:1))
  trailSign(parent,2087,'Summit',1)
  const showValley=valley(parent,paintPlants,floor,colliders)
  const beacon=summit(parent)
  function showSections(s,x){
    showValley(x,s)
    for(const {local,mid} of sections)local.visible=Math.abs(s-mid)<122
  }
  return {colliders,beacon,paintPlants,showSections}
}
export function overlook(parent,paintPlants){
  const green=paintPlants(parent)
  const hill=(x,s)=>-.083*Math.max(0,s-.3)**2-.034*x*x
  land(parent,-13,13,-7,15,hill,(x,s)=>tint(x+8,s+4),.24)
  const b=new Shapes()
  b.rock(0x6a7449,.41,.017,.03,1.32,.435,1.08,.6)
  b.rock(0x777b51,1.51,0,.07,.88,.314,.76)
  for(let i=0;i<470;i++){
    const x=rand(-7,7),s=rand(-3.1,6.86)
    if((Math.abs(x-.72)<1.84&&s>-.84&&s<1.17)||s<-.64&&Math.abs(x-.58)<1.43&&rand()<.27)continue
    let h=rand(.26,.82)
    if(s<-.6&&Math.abs(x-.55)<1.93)h*=.83
    green.grass(x,hill(x,s),-s,h,rand()>.52)
  }
  for(let i=0;i<65;i++){
    const s=rand(7,14.5),x=rand(-13,13)
    green.tree(x,hill(x,s),-s,rand(2,5))
  }
  for(let i=0;i<5;i++)green.tree(4.3+i*.75,-.83-i*.31,-1.03-i*.45,rand(6,11))
  b.draw(parent,false)
  green.finish()
}
