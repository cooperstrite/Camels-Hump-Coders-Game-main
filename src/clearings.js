import {pi,group,Shapes,ink,cream,gold} from './paint.js'
import {ground,lanterns,route} from './trail.js'

// Small invented side paths off the main climb.
function barn(parent,blocks){
  const x=-9,s=14.45,y=ground(x,s)
  const farm=group(parent,x,y,-s),b=new Shapes(),red=0xb5452b
  b.box(red,0,1.46,0,5.46,5.14,4.32)
  for(const side of [-1,1]){
    for(let i=-5;i<=5;i++)b.box(0x8d3121,i*.493,1.77,side*2.17,.04,4.41,.06)
    b.box(0x963324,0,2,side*2.22,2.86,3.32,.11)
    b.box(cream,0,3.58,side*2.32,3.3,.169,.15)
    b.box(cream,0,1.41,side*2.32,.114,3.91,.13)
    for(const d of [-1,1]){
      b.box(cream,d*2.647,1.66,side*2.136,.21,5.07,.208)
      b.box(cream,d*1.466,1.43,side*2.31,.141,4.29,.11)
      b.box(cream,0,1.98,side*2.324,.112,4.022,.113,0,0,0,d*.746)
    }
    b.box(0x314139,side*1.549,4.896,0,3.94,.206,4.91,0,0,0,side*-.619)
    for(let i=-3;i<=3;i++)b.box(0x1d3633,side*1.551,5.019,i*.735,3.94,.075,.049,0,0,0,side*-.619)
    b.box(cream,1.552*side,4.89,2.47,3.9,.216,.162,0,0,0,-side*.619)
    for(const j of [-1,1]){
      b.box(cream,side*2.739,2.49,j*1.045,.08,1.291,1.249)
      for(const k of [-1,1])for(const m of [-1,1])b.box(ink,side*2.792,2.49+k*.285,j*1.045+m*.26,.07,.503,.44)
    }
    b.box(cream,0,4.098,side*2.23,5.575,.17,.187)
  }
  for(let k=0;k<16;k++)b.box(red,0,4.04+k*.126,0,5.5-k*.343,.158,4.33)
  b.tube(cream,0,4.82,2.208,.485,.152,pi/2)
  b.tube(ink,0,4.82,2.298,.377,.046,pi/2)
  b.box(cream,0,4.82,2.336,.083,.79,.051)
  b.box(cream,0,4.82,2.336,.79,.083,.051)
  // Rolled hay bales in the field.
  for(const [x,y,z] of [[3.9,.56,1],[5.37,.61,1],[4.65,1.81,1]]){
    b.tube(0xd59a39,x,y,z,.746,1.46,pi/2)
    for(let i=0;i<5;i++)b.tube(i%2===0?0xefbc56:0xca8a36,x,y,z+.743+i*.02,.699-i*.133,.041,pi/2)
    for(const j of [-1,1])b.tube(0x805729,x,y,z+j*.396,.759,.062,pi/2)
  }
  b.draw(farm,false,'PAINT WALL')
  for(let i=-2;i<=2;i+=2)for(let j=-1;j<=1;j+=2)blocks.push({x:x+i,s:s+j,r:1.43})
}
function shelter(parent,blocks){
  const x=route(1579)-10,s=1583
  const roof=group(parent,x,ground(x,s),-s),b=new Shapes()
  b.box(0x57392a,0,-.473,0,5.25,1.57,3.93)
  for(let i=-6;i<=6;i++)b.box(i%2?0xbb8049:0xcb8d52,.406*i,.392,0,.39,.142,4.1)
  for(let i=0;i<11;i++){
    b.tube(i%2?0x945832:0x7f4529,0,.554+i*.23,-1.722,.14,5.77,0,pi/2)
    for(const j of [-1,1]){
      b.tube(0x995433,j*2.51,.554+i*.23,-.5,.129,2.91,pi/2)
      b.tube(0xefad67,j*2.51,.554+i*.23,.966,.107,.026,pi/2)
    }
  }
  for(const i of [-1,1]){
    b.tube(0x663921,2.483*i,1.79,1.781,.113,3.01)
    b.box(0x497349,i*1.506,3.785,0,3.272,.186,4.79,0,0,0,-i*.324)
    b.box(0xe1a451,i*1.506,3.785,2.38,3.28,.194,.122,0,0,0,-i*.324)
    b.box(0x3d7975,1.39*i,.535,0,1.09,.195,2.473,.081)
    b.tube(gold,i*1.39,.714,-.968,.173,1.04,0,pi/2)
  }
  b.box(0x603822,0,3.016,1.798,5.32,.182,.221)
  b.draw(roof,false,'PAINT WALL')
  for(const i of [-2,0,2])blocks.push({x:x+i,s:s-.43,r:1.64})
}
function picnic(parent,blocks){
  const b=new Shapes()
  for(const j of [-1,1]){
    const x=route(165)+10.47+j*3.4,s=166.76
    const y=ground(x,s)
    for(const k of [-1,1])b.tube(0x6b4325,x+k*.95,y+.22,-s,.132,1.15)
    for(const k of [0,1])b.box(0xbd8446,x,y+.627,-s+k*.41,2.96,.134,.399)
    b.box(0xe0a369,x,y+1.088,-s-.083,2.98,.39,.164,.024)
    blocks.push({x,s,r:.791})
  }
  b.draw(parent)
}
export function clearings(parent,blocks){
  barn(parent,blocks);shelter(parent,blocks);picnic(parent,blocks)
  return lanterns.map(({x,s})=>{
    const post=group(parent,x,ground(x,s),-s)
    const a=new Shapes()
    a.tube(0x744231,0,.54,0,.143,1.92)
    a.tube(ink,0,1.41,0,.433,.19)
    a.tube(gold,0,1.518,0,.373,.083)
    a.tube(0x35685a,0,1.914,0,.34,.737)
    for(let i=0;i<6;i++)a.tube(ink,.373*Math.cos(i*pi/3),1.948,.373*Math.sin(i*pi/3),.031,.888)
    a.cone(ink,0,2.55,0,.558,.431)
    a.ball(gold,0,2.812,0,.084)
    a.box(gold,0,1.908,.341,.112,.373,.037,0,0,0,-.531)
    a.box(gold,0,1.975,.349,.317,.091,.029)
    a.box(gold,0,1.822,.349,.317,.091,.029)
    a.draw(post,false)
    const core=new Shapes()
    core.tube(0xffd248,0,1.94,0,.36,.823)
    core.tube(0xfff1a4,0,1.94,0,.366,.635)
    return core.draw(post,false,'PAINT GLOW FLAT')
  })
}
