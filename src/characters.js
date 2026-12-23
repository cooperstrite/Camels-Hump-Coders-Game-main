import {animal} from './wildlife.js'
import {loadAvatar} from './avatar.js'
import {T,pi,tau,ink,cream,gold,group,Shapes,clamp} from './paint.js'

const dark=0x103c32, brass=0xca8929, ivory=0xfff2cb
const sides=[-1,1]
export async function robot(parent){
  const rig=await loadAvatar(parent)
  const {root,Body:waist,Head:head,Eyes:eyes}=rig
  head.position.y+=.04
  const limbs=sides.map(side=>{
    const k=side===1?'R':'L'
    return {side,arm:rig['Arm'+k],elbow:rig['Elbow'+k],hand:rig['Hand'+k],leg:rig['Leg'+k],knee:rig['Knee'+k]}
  })
  let stride=0
  function pose(t,dt,{run=0,jump=0,wave=0,attack=0,sit=0,hurt=0}={}){
    stride+=dt*10*run
    const breath=Math.sin(t*2.8), nod=Math.sin(stride)
    waist.position.y=.824+.018*breath+Math.abs(nod)*.079*run-.46*sit
    waist.rotation.x=run*.105-sit*.107-.16*hurt
    waist.rotation.y=nod*.082*run
    head.rotation.set(.021*breath-.08*jump+.049*wave,Math.sin(t*1.45)*(.115-.08*run),-.119*wave+.034*breath+.029*run*nod-.105*sit)
    eyes.scale.y=clamp(Math.abs((t+2.26)%4.31-2.1)*17,.091,1)
    for(const {side,arm,elbow,hand,leg,knee} of limbs){
      const hello=side===-1?wave:0, swing=nod*side*run
      arm.rotation.x=swing*.52-.18*jump-.07-.1*sit-attack*1.1
      arm.rotation.z=side*(.104+.027*breath+.63*jump+1.48*hello+.88*attack+.16*sit)
      elbow.rotation.z=side*(1.048+Math.sin(t*9)*.353)*hello
      elbow.rotation.x=-.12-.32*run+.15*sit
      hand.rotation.z=Math.sin(t*13)*.24*hello
      leg.rotation.x=-swing*.65-.11*run-(.42+.22*side)*jump-1.41*sit
      knee.rotation.x=Math.max(0,-Math.cos(stride)*side)*run*.66+.59*jump+.22*sit
      leg.rotation.z=side*(.021+.135*sit)
    }
  }
  return {root,head,waist,pose}
}

export const friends=[
  {kind:'fox',name:'Maple',skill:'Draws flowers closer',x:.54,s:1.95,height:1.44},
  {kind:'rabbit',name:'Clover',skill:'Higher jumps',x:-3,s:15,height:1.41},
  {kind:'deer',name:'Fern',skill:'Faster steps',x:4,s:159,height:2.28},
  {kind:'hedgehog',name:'Pip',skill:'Longer shield after a hit',x:-3.5,s:317,height:.98},
  {kind:'moth',name:'Lux',skill:'A brighter cave light',x:2,s:829,height:2.03},
  {kind:'pod',name:'Rivet',skill:'A wider pulse',x:-3.1,s:1211,height:1.73}
]
export function creature(parent,kind){
  if(!['moth','pod','shade'].includes(kind))return animal(parent,kind)
  const root=group(parent),body=group(root),feet=[],wings=[]
  const moth=kind==='moth',monster=kind==='shade'
  let s=new Shapes(),level=0
  if(monster){
    level=.655
    s.ball(0x433452,0,0,0,.647,.592,.581)
    for(let j=0;j<11;j++){
      let a=j*tau/11
      s.cone(0x342940,Math.sin(a)*.52,Math.cos(a)*.5,-.056,.184,.47,0,-a)
    }
    for(const i of sides){
      s.cone(0x9364a5,.32*i,.53,.023,.146,.43,-.18,-i*.32)
      s.ball(0x281e35,.567*i,-.176,.125,.199,.206,.181)
      s.ball(0x342438,.278*i,-.512,0,.208,.162,.266)
      s.cone(ivory,.111*i,-.213,.538,.057,.153,pi)
    }
    s.draw(body,true,'PAINT FUR')
    s=new Shapes()
    for(const i of sides)s.ball(0xff7851,.204*i,.089,.542,.138,.066,.048,0,i*.34,i*.44)
    s.draw(body,false,'PAINT GLOW FLAT')
  }else{
    level=moth?1.196:.761
    const color=moth?0x54dcbc:0xf29143
    s.ball(cream,0,0,0,.397,.353,.354)
    s.ball(dark,0,.012,.167,.374,.296,.25)
    s.ball(color,0,-.189,-.045,.383,.127,.348)
    s.tube(brass,0,.344,0,.13,.078)
    s.ball(gold,0,.382,0,.129,.044,.126)
    s.add(new T.TorusGeometry(.215,.029,10,48),gold,0,.015,.345)
    if(moth){
      s.ball(dark,0,-.22,-.23,.173,.198,.24)
      s.ball(0xa1f5d9,0,-.347,-.319,.14,.201,.157)
      for(const i of sides){
        const curve=new T.QuadraticBezierCurve3(new T.Vector3(.091*i,.311,0),new T.Vector3(.093*i,.568,0),new T.Vector3(.281*i,.601,.047))
        s.add(new T.TubeGeometry(curve,12,.019,10,false),ink,0,0,0)
        s.ball(color,.281*i,.601,.047,.061)
        const w=group(body,.269*i,.108,0);wings.push(w)
        const a=new Shapes()
        a.ball(gold,.112*i,0,0,.11)
        a.ball(0x81dac1,.466*i,0,0,.417,.057,.164,0,-i*.37)
        a.ball(0xdbffed,.473*i,.017,0,.371,.052,.128,0,-i*.37)
        a.ball(0x8de6cb,.366*i,0,-.233,.297,.051,.14,0,i*.421)
        a.ball(0xffedab,.381*i,.014,-.225,.236,.049,.107,0,i*.421)
        a.draw(w,true,"PAINT ENAMEL")
      }
    }else{
      s.tube(ink,0,.474,0,.027,.169)
      s.ball(color,0,.604,0,.088)
      for(const i of sides)for(const j of sides){
      const f=group(body,.231*i,-.128,.195*j);feet.push(f)
      const a=new Shapes()
      a.ball(ink,.039*i,0,0,.095)
      a.tube(gold,.178*i,-.102,0,.082,.316,0,.926*i)
      a.ball(color,.316*i,-.202,0,.113)
      a.tube(dark,.316*i,-.202,0,.061,.24,pi/2)
      a.tube(cream,.293*i,-.378,0,.084,.273,0,-.16*i)
      a.tube(brass,.28*i,-.434,0,.09,.036,0,-.16*i)
      a.ball(dark,.274*i,-.59,.005,.149,.068,.152)
      a.ball(color,.274*i,-.539,0,.14,.083,.145)
      a.draw(f,true,"PAINT ENAMEL")
      }
    }
    s.draw(body,true,"PAINT ENAMEL");s=new Shapes()
    if(moth){
      s.ball(0x80f9e5,0,.021,.401,.122,.12,.056)
      s.ball(dark,0,.021,.449,.06,.06,.021)
      s.ball(0xfffbc4,-.036,.056,.466,.024)
    }else for(const i of sides){
      s.ball(0xffda59,i*.085,.021,.413,.042,.062,.024)
      s.ball(0xfff9cb,i*.085-.014,.043,.436,.012)
    }
    s.draw(body,false,'PAINT FLAT GLOW')
  }
  function pose(time,run,excited=0){
    const phase=time*(monster?9:11)
    body.position.y=level+Math.sin(time*3)*.024+Math.abs(Math.sin(phase))*.069*run+excited*.27+(moth?Math.sin(time*4)*.149:0)
    body.rotation.z=Math.cos(time*4)*.036+(monster?.09*Math.sin(phase):0)
    feet.forEach((f,i)=>f.rotation.x=Math.sin(phase+(i===1||i===2?pi:0))*run*.54)
    wings.forEach((w,i)=>w.rotation.z=Math.sin(phase*1.6)*(i?1:-1)*.8)
  }
  return {root,body,pose}
}
