import {T,pi,tau,rng,put,group,ink,gold,cream,Shapes,paint,clamp,lerp,smooth,buildGeo} from './paint.js'
import {limit,route} from './route.js'

// The valley spreads behind the meadow and around both flanks of the trail.
// Roads, buildings and river bends are invented to make space to play.
export const river=x=>-128+22*Math.sin(.024*x)+14*Math.cos(.042*x)
export const places=[
  {name:'Flower Hill',s:-48,x:0},
  {name:'Huntington River',s:-98,x:19},
  {name:'Covered Bridge',s:river(-116)+22,x:-116},
  {name:'Huntington Village',s:-248,x:-124},
  {name:'Apple Orchard',s:32,x:-149},
  {name:'Sunflower Farm',s:-66,x:142},
  {name:'Lookout Tower',s:73,x:226},
  {name:'Pine Island',s:-240,x:176}
]
export const supplies=[[-34,5],[-30,-23],[-58,24],[36,62],[23,-82],[-65,-124],[-201,-158],[-266,-92],[-307,121],[-213,193],[7,173],[60,220],[-45,106],[-222,12],[86,-131],[-85,196]].map(([s,x])=>({s,x}))
export const reach=s=>lerp(313,limit(s),smooth(75,126,s))
export const onBridge=x=>Math.abs(x+116)<3.45
export const wet=(x,s)=>Math.abs(s-river(x))<9.8&&!onBridge(x)
export function field(x,s){
  const d=Math.abs(s-river(x)),g=smooth(10,49,d)
  const hill=1.36*Math.sin(x*.045+s*.018)+2.3*Math.cos(s*.038)+2.46*Math.cos(.026*x-.018*s)
  const rise=11*smooth(38,94,s)+smooth(240,340,Math.max(-s,Math.abs(x)))*23
  const meadow=smooth(60,13,Math.abs(x))*smooth(-100,-57,s)*(1-smooth(32,91,s))
  const h=lerp(-4.7+g*(7+hill+rise)-smooth(12,7,d)*2,1.5-s*.052,meadow)
  return onBridge(x)&&d<12?-4.37:h
}
export const blend=(x,s)=>Math.max(smooth(-9,-27,s),smooth(26,45,Math.abs(x-route(s)))*smooth(132,80,s))
export function texture(x,s,r){
  const road=Math.min(Math.abs(x+116),Math.abs(s+244),Math.abs(s+54+Math.sin(x*.017)*20))
  const trail=1-smooth(1.8,3.75,road+r()*.5)
  const bank=1-smooth(10,16,Math.abs(s-river(x)))
  const tone=.054*Math.sin(x*.23+s*.12)+.069*Math.cos(s*.19)+.072*(r()-.5)
  const grass=[.618+tone,.733+.62*tone,.302+tone*.62]
  return grass.map((v,i)=>lerp(v,[.911,.791,.486][i]+tone,Math.max(trail,bank)))
}
function cottage(parent,color,wide=1){
  const b=new Shapes()
  b.box(color,0,1,0,6.5,7.1,5)
  for(let j=0;j<16;j++)b.box(color,0,4.52+.155*j,0,6.52-j*.4,.18,5)
  for(const i of [-1,1]){
    b.box(0x284533,1.812*i,5.724,0,4.61,.26,5.91,0,0,0,-.627*i)
    b.box(cream,1.819*i,2.437,2.53,1.152,1.608,.175)
    b.box(ink,1.819*i,2.437,2.623,.986,1.46,.126)
    b.box(cream,1.819*i,2.437,2.71,.067,1.448,.09)
    b.box(cream,1.819*i,2.437,2.71,.97,.081,.09)
    b.box(cream,3.207*i,1.46,2.565,.194,6.22,.164)
    b.box(0x81432d,.661*i,1.01,2.57,.611,3.38,.199)
    b.box(cream,.697*i,1,2.618,.166,3.47,.22)
  }
  b.box(cream,0,2.793,2.59,1.56,.166,.23)
  b.box(cream,0,4.564,2.577,6.585,.168,.163)
  b.box(0x904135,1.452,6,1.24,.724,2.87,.811)
  b.tube(cream,0,5.49,2.577,.573,.203,pi/2)
  b.tube(ink,0,5.49,2.698,.44,.137,pi/2)
  const m=b.draw(parent,false,'PAINT WALL')
  m.scale.setScalar(wide)
  return m
}
function bridge(parent){
  const root=group(parent,-116,-4.41,-river(-116))
  const b=new Shapes()
  b.box(0xb4814a,0,-.134,0,7,.228,29)
  for(let i=-23;i<=23;i++)b.box(0xcb985e,0,0,.61*i,6.98,.073,.565)
  for(const i of [-1,1]){
    b.box(0x913927,3.29*i,1.016,0,.41,2.12,27.23)
    b.box(0x254833,i*1.927,5.808,0,4.52,.236,28.55,0,0,0,-.393*i)
    for(let j=-3;j<=3;j++){
      b.box(0xc75132,3.31*i,2.562,j*4.43,.421,5.21,.319)
      if(j<3)b.box(0xf4d49c,3.16*i,3.511,j*4.43+2.24,.19,.239,5.267,0,j%2?.576:-.576)
    }
  }
  b.draw(root,false,'PAINT WALL')
}
function tower(parent){
  const p=places[6],b=new Shapes()
  for(const d of [-1,1])for(const i of [-1,1]){
    b.tube(0x964928,2*d,5,i*2,.239,14.19)
    for(let k=0;k<3;k++){
      b.box(0xb9663d,d*2,1+k*4,0,.202,.281,5.656,0,i*.78)
      b.box(0xb9663d,0,1+k*4,d*2,5.656,.281,.202,0,0,0,i*.78)
    }
  }
  b.box(0xb76a38,0,11.93,0,5.99,.28,5.99)
  b.box(cream,0,13.56,0,4.378,3.21,4.378)
  for(let i=-2;i<=2;i++)b.box(0x225153,i*.792,13.859,2.21,.659,1.878,.127)
  b.cone(0xe05733,0,16,0,4.216,2.28)
  b.tube(ink,0,17.8,0,.068,4.142)
  b.box(gold,1.23,19.21,0,2.52,1.39,.131)
  const mesh=b.draw(parent,false,'PAINT WALL')
  mesh.position.set(p.x,field(p.x,p.s+9),-p.s-9)
}
export function valley(parent,paintPlants,height,colliders){
  const r=rng(671),plants=paintPlants(parent)
  const chunks=[]
  for(let l=-7;l<7;l++)for(let k=-8;k<3;k++){
    const start=l*48,z=k*48
    const pos=[],idx=[],colors=[],norm=[]
    for(let j=0;j<=24;j++)for(let i=0;i<=24;i++){
      const x=start+i*2,s=z+j*2
      pos.push(x,height(x,s),-s)
      // Shared height samples keep the light continuous across tile borders.
      const dx=height(x-1,s)-height(x+1,s), dz=height(x,s+1)-height(x,s-1)
      const len=Math.hypot(dx,2,dz)
      norm.push(dx/len,2/len,dz/len)
      colors.push(...texture(x,s,r))
      if(i&&j&&!(Math.abs(x-1)<46&&s>-40)){
        const o=j*25+i
        idx.push(o-26,o-25,o,o-26,o,o-1)
      }
    }
    const section=group(parent)
    chunks.push({section,x:start+24,s:z+24})
    if(idx.length)put(section,new T.Mesh(buildGeo(pos,norm,colors,null,idx),paint('PAINT FLOOR BOTH')))
    for(let j=0;j<69;j++){
      const x=start+r()*48,s=z+r()*48
      if(Math.abs(x)<33&&s>-37||Math.abs(s-river(x))<13||Math.abs(x+116)<4||Math.abs(s+244)<4)continue
      const orchard=(x<-76&&s>2&&s<101)
      const walled=Math.abs(x)>244||s<-300
      if(Math.abs(x)<9&&s>-76&&s<-36)continue
      if(j<(orchard?22:walled?30:5)&&!supplies.some(a=>Math.hypot(a.x-x,a.s-s)<4.5)){
        plants.tree(x,height(x,s),-s,4.4+r()*7,orchard||r()>.42,r()>.51)
        colliders.push({x,s,r:.62})
      }else for(let g=0;g<3;g++){
        const xx=x+r()*2,ss=s+r()*2
        plants.grass(xx,height(xx,ss),-ss,.35+r()*.57,r()<(x>73&&s<0?.76:.28))
      }
    }
  }
  // Use a continuous strip for the water so the bend is visible from above.
  const pos=[],idx=[]
  for(let x=-336;x<=336;x+=2){
    const i=pos.length/3
    for(let d of [-10.33,10.33])pos.push(x,-5.12,-river(x)-d)
    if(i)idx.push(i-2,i,i+1,i-2,i+1,i-1)
  }
  const c=Array.from({length:pos.length},(_,i)=>[.308,.676,.705][i%3])
  put(parent,new T.Mesh(buildGeo(pos,null,c,null,idx),paint('PAINT WATER FLAT BOTH')))
  bridge(parent);tower(parent)
  for(const [x,s,col] of [[-139,-232,0xc64d2d],[-91,-228,0xeebe62],[-138,-257,0xdcc691],[-165,-222,0x8d4032],[-95,-261,0xad614a],[-152,42,0xba533a],[140,-55,0xdc6731],[178,-229,0x5b9893]]){
    const house=cottage(parent,col,1.34)
    house.position.set(x,height(x,s),-s)
    for(let i=-3;i<=3;i+=2)for(let j=-2;j<=2;j+=2)colliders.push({x:x+i,s:s+j,r:1.72})
  }
  for(let i=0;i<1330;i++){
    const x=r()*61-30,s=r()*40-77
    if(Math.abs(x)<1.8||Math.abs(x)<4&&Math.abs(s+48)<2.5)continue
    plants.grass(x,height(x,s),-s,r()*.49+.29,r()>.38)
  }
  plants.finish()
  return (x,s)=>{for(const a of chunks)a.section.visible=Math.abs(a.x-x)<146&&Math.abs(a.s-s)<146}
}

// Low, articulated four-wheel trail rover. Steering is relative to the camera.
export function trailRover(parent){
  const root=group(parent),shell=new Shapes(),wheels=[]
  shell.box(ink,0,.61,0,2.51,.426,3.41,.17)
  shell.box(0xef9736,0,.85,.036,2.41,.429,3.37,.179)
  shell.box(cream,0,1.071,1.112,2.23,.382,.938,.14)
  shell.box(0x294739,0,.978,1.691,1.299,.361,.085,.045)
  for(let j=-3;j<=3;j++)shell.box(0x719080,j*.176,.979,1.74,.071,.235,.058)
  shell.box(0x365849,0,1.163,-.454,1.398,.321,1.254,.125)
  shell.box(ink,0,1.451,-1.023,1.522,1.057,.287,.132)
  for(const i of [-1,1]){
    shell.ball(gold,.908*i,1.021,1.627,.276,.278,.184)
    shell.ball(0xfff5c5,.908*i,1.021,1.716,.189,.189,.146)
    shell.box(0xfa5538,i*.84,.84,-1.648,.387,.21,.211,.054)
    shell.tube(cream,i*1.03,1.129,-.287,.086,1.792,pi/2)
    for(const j of [-1,1]){
      const b=new Shapes(),pivot=group(root,1.29*i,.578,1.109*j)
      b.tube(0x16302a,0,0,0,.527,.567,0,pi/2)
      for(let k=0;k<12;k++)b.box(0x335042,0,.541*Math.sin(tau*k/12),.541*Math.cos(tau*k/12),.574,.174,.076,.016,-tau*k/12)
      b.tube(gold,.286*i,0,0,.323,.124,0,pi/2)
      b.tube(ink,.342*i,0,0,.145,.139,0,pi/2)
      b.draw(pivot,true,'PAINT ENAMEL')
      wheels.push(pivot)
    }
  }
  shell.tube(ink,.917,1.726,-1.24,.04,1.761)
  shell.box(0xe04c2f,1.24,2.371,-1.24,.667,.447,.051)
  shell.draw(root,true,'PAINT ENAMEL')
  root.visible=false
  return {root,wheels}
}

// Free Play keeps the team close to the valley's landmarks.
export const dens=[0,1,4,5,6,3].map((id,i)=>{
  const place=places[id]
  return {x:place.x+(i%2?-2.1:2.1),s:place.s+2.39,name:place.name}
})
