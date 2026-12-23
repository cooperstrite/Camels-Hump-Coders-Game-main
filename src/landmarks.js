import {T,group,Shapes,put,pi,ink,gold,cream} from './paint.js'
import {supplies} from './valley.js'
import {caches,route,missions,zones,ground} from './trail.js'

const copper=0xc9752d,pearl=0xfff2d3,blue=0x54dae6
const sides=[-1,1]
const torus=(s,r,width,color,y,z=0)=>s.add(new T.TorusGeometry(r,width,8,48),color,0,y,z)

function object(type){
  const s=new Shapes()
  if(type==='chick'){
    s.ball(0xffbf2f,0,.36,0,.407,.405,.36)
    s.ball(cream,0,.34,.194,.335,.315,.21)
    for(const i of sides){
      s.ball(copper,.38*i,.351,0,.109,.254,.194,-.54,0,i*.34)
      s.ball(copper,.149*i,.061,.08,.113,.069,.154)
    }
    s.ball(0xffd753,0,.78,.068,.446,.394,.37)
    for(const i of sides){
      s.ball(ink,.167*i,.812,.406,.059,.077,.045)
      s.ball(pearl,.167*i-.012,.843,.444,.019)
      s.ball(0xfc9565,.231*i,.712,.383,.083,.046,.033)
    }
    s.ball(0xff802c,0,.715,.464,.117,.067,.088)
    s.ball(gold,-.03,1.18,0,.069,.166,.069,0,0,.47)
  }else if(type==='scout'){
    s.ball(0x72e1c0,0,.12,0,.389,.371,.401)
    s.ball(ink,0,.16,.177,.383,.298,.28)
    for(const i of sides){
      s.ball(0xfde16a,i*.126,.17,.448,.046,.063,.036)
      s.ball(pearl,i*.445,.19,0,.214,.087,.107,0,0,i*.36)
    }
    s.tube(gold,0,.551,0,.035,.26)
    s.ball(0xfe624b,0,.728,0,.102)
    s.tube(0x239377,0,-.211,0,.188,.117)
  }else if(type==='sap'){
    s.ball(0xff9d21,0,.034,0,.433,.453,.433)
    s.cone(gold,0,.57,0,.388,.767)
    s.ball(0xffef99,-.152,.127,.369,.094,.169,.066,0,0,-.49)
    s.ball(cream,.019,-.108,.413,.045)
  }else if(type==='nut'){
    s.ball(0xe59845,0,0,0,.397,.529,.397)
    s.ball(0x86502e,0,.306,0,.459,.246,.459)
    s.tube(0x673323,0,.573,0,.061,.346,0,-.24)
    s.ball(0x71ae42,.224,.619,0,.213,.089,.12,0,0,.39)
    s.ball(cream,-.168,-.046,.346,.073,.122,.056,0,0,.27)
  }else if(type==='gem'){
    s.add(new T.OctahedronGeometry(.545),0x5ee4fd,0,.16,0,.78,1.48,.78)
    torus(s,.574,.045,0xffe354,.149)
    for(const i of sides)s.ball(pearl,.57*i,.162,0,.068)
  }else if(type==='ring'){
    torus(s,1.61,.131,gold,0)
    torus(s,1.57,.038,0xffef7c,0,.127)
    for(const i of sides){
      s.add(new T.OctahedronGeometry(.261),cream,i*1.61,0,0,1,1.52,1)
      s.ball(gold,i*.679,1.47,0,.166)
    }
    s.add(new T.OctahedronGeometry(.283),cream,0,1.63,.055,1.28,1.76,1)
  }else if(type==='chest'){
    s.box(0x894829,0,.399,0,1.51,.821,1,.13)
    s.box(0xb26631,0,.858,0,1.556,.427,1.05,.151)
    for(const d of sides)s.box(gold,d*.50,.581,0,.133,1.041,1.073,.048)
    s.box(ink,0,.743,.501,1.51,.091,.089)
    s.box(0xffcc38,0,.628,.562,.391,.367,.118,.065)
    s.ball(ink,0,.658,.629,.072)
    s.box(ink,0,.585,.629,.053,.102,.023)
  }else{
    // Enamel trail computers, with a different icon for each kind of game.
    s.tube(ink,0,.12,0,.91,.276)
    s.tube(0xa67b46,0,.264,0,.811,.089)
    s.tube(ink,0,.861,0,.352,1.15)
    s.tube(gold,0,1.05,0,.383,.178)
    s.box(cream,0,1.891,0,1.908,1.541,.893,.231)
    s.box(ink,0,1.93,.41,1.655,1.173,.198,.139)
    s.tube(ink,0,2.772,0,.066,.501)
    s.ball(0xff9f29,0,3.085,0,.175)
    for(const i of sides)s.tube(copper,i*.923,1.881,0,.314,.23,0,pi/2)
    if(type==='wire'){
      s.box(gold,0,1.904,.532,.763,.105,.066)
      for(const i of sides)s.ball(blue,i*.433,1.904,.536,.139)
      s.box(gold,0,2.10,.532,.117,.422,.066)
      s.ball(blue,0,2.253,.536,.136)
    }else if(type==='echo'){
      for(const i of sides){
        s.ball(0xffdd4b,.232*i-.116,1.764+.058*i,.551,.159,.117,.072)
        s.box(0xffdd4b,.232*i,1.993+.058*i,.555,.08,.487,.057)
      }
      s.box(0xffdd4b,0,2.183,.545,.527,.124,.076,0,0,0,.25)
    }else{
      for(const i of sides)for(const j of sides)s.box(blue,.436*i,1.927+.126*j,.545,.092,.396,.07,0,0,0,i*j*.78)
      s.box(gold,0,1.935,.55,.084,.617,.077,0,0,0,-.32)
    }
  }
  return s.draw(new T.Group(),true,['gem','ring','sap'].includes(type)?'PAINT GLOW':'PAINT ENAMEL')
}
function mill(parent){
  const s=225,x=route(s)+11
  const hub=group(parent,x,ground(x,s),-s)
  const house=new Shapes()
  house.box(0xc17847,0,1.39,-2.86,6.9,6.9,5.18)
  for(let i=0;i<22;i++)house.box(0xa95834,0,4.78+i*.1,-2.86,6.88-i*.311,.12,5.18)
  for(const i of sides){
    house.box(0x245045,1.89*i,5.79,-2.86,4.63,.29,6.19,0,0,0,-.56*i)
    house.box(cream,3.28*i,1.57,-.24,.227,6.56,.203)
    house.box(cream,2.28*i,3.3,-.24,1.024,1.51,.224)
    house.box(ink,2.28*i,3.3,-.09,.782,1.21,.107)
  }
  house.tube(ink,0,2.56,.498,.238,2.8,pi/2)
  house.draw(hub,false,'PAINT WALL')
  const rotor=group(hub,0,2.56,.986),wheel=new Shapes()
  for(const z of sides)torus(wheel,2.247,.134,0x754328,0,z*.464)
  for(let k=0;k<12;k++){
    const a=k*pi/6
    wheel.box(0xc98046,-2.31*Math.sin(a),2.31*Math.cos(a),0,.212,.554,1.25,0,0,0,a)
    if(k<6)wheel.box(0xa86136,0,0,0,.156,4.58,.22,0,0,0,a)
  }
  wheel.tube(gold,0,0,.287,.416,.68,pi/2)
  wheel.draw(rotor)
  return rotor
}
function falls(parent){
  const s=1148,x=route(s)-12
  const bank=group(parent,x,ground(route(s),s),-s)
  const cliff=new Shapes(),water=new Shapes()
  for(let i=0;i<5;i++)for(const j of sides)cliff.rock(0x6e735f,-1,1.35+2.14*i,j*3.38,3.74,2.9,2.45,i*.7)
  cliff.rock(0x536d62,-4.36,4,0,3.23,8.5,5.7)
  for(let i=0;i<16;i++){
    const z=i*.309-2.34
    water.tube(i%3?0x8cdbdb:0xd9f3ee,.11*Math.sin(i*2),4.27,z,.297,10.21,0,.14+.05*Math.cos(i))
    water.ball(0xe7f6eb,1.11+.49*Math.sin(i),-.28,z,.76,.415,.855)
  }
  cliff.draw(bank,false)
  water.draw(bank,false,'PAINT WATER FLAT')
}
function outposts(parent){
  const tent=new Shapes()
  for(const d of sides){
    tent.box(0xf28534,d*1.176,1.302,0,4.43,.12,4.79,0,0,0,d*.922)
    tent.tube(0x765039,d*1.174,1.302,2.38,.082,4.73,0,-d*.649)
  }
  for(let i=0;i<20;i++)tent.box(i>16?cream:0xf9bf32,0,i*.16,2.26,4.35-.216*i,.166,.122)
  tent.box(0x452c2a,0,.77,2.372,1.4,1.91,.09,.04)
  const proto=tent.draw(new T.Group(),false,'PAINT WALL')
  for(const z of zones){
    if([0,5,6,9,11].includes(z.i))continue
    const s=z.s+1,x=route(s)+7.7
    put(parent,proto.clone(),x,ground(x,s),-s)
  }
}
export function landmarks(parent,camera,marker){
  const projects=group(parent)
  let lastSites
  const wheel=mill(parent)
  falls(parent);outposts(parent)
  const models=new Map()
  function instance(type,t){
    if(!models.has(type))models.set(type,object(type))
    const root=put(parent,models.get(type).clone(),t.x,ground(t.x,t.s),-t.s)
    root.name=type+'-'+(t.key??t.j)
    return {root,marker:marker(),type,t,base:root.position.y}
  }
  const all=[]
  for(const m of missions)if(!['gear','battle'].includes(m.type)){
    for(const t of m.targets)all.push(instance(m.type,t))
  }
  const chests=[...caches,...supplies]
  const post=new Shapes()
  post.tube(ink,.61,1.8,0,.049,3.59)
  post.box(gold,1.233,3.058,0,1.271,.741,.038)
  const pennant=post.draw(new T.Group(),false)
  chests.forEach((t,j)=>{
    const a=instance('chest',{...t,j})
    a.root.add(pennant.clone())
    all.push(a)
  })
  // A visible rope at the locked section keeps a missed objective discoverable.
  const fence=new Shapes()
  for(const i of sides){
    fence.tube(0x8b5829,3.22*i,.482,0,.128,1.98)
    fence.ball(0xffd355,3.22*i,1.489,0,.194)
  }
  for(let i=-8;i<=8;i++){
    const h=.638+.568*(i/8)**2
    fence.tube(cream,i*.382,h,0,.054,.43,0,pi/2+i*.042)
    if(i%2===0)fence.cone(i%4===0?0xf48953:gold,i*.382,h-.195,0,.211,.386,pi)
  }
  const rope=fence.draw(parent)
  return (time,p,active)=>{
    projects.visible=!!p.done
    if(!p.done){rope.visible=false;for(const a of all)a.root.visible=a.marker.visible=false;return}
    if(lastSites!==p.builds||projects.children.length!==p.builds.length){
      projects.clear();lastSites=p.builds
      for(const b of p.builds){
        if(!models.has(b.type))models.set(b.type,buildModel(b.type))
        put(projects,models.get(b.type).clone(),b.x,ground(b.x,b.s),-b.s)
      }
    }
    wheel.rotation.z=p.done.includes('3-0')?time*.71:0
    rope.visible=!!active&&Math.abs(active.gate-p.s)<31
    if(rope.visible){
      const t=active.gate+.47,x=route(t)
      rope.position.set(x,ground(x,t),-t)
    }
    for(const a of all){
      const {t,root,type,base}=a
      const chest=type==='chest',m=missions[t.id],puzzle=!!m?.puzzle
      const solved=chest?p.caches.includes(t.j):p.done.includes(t.key)
      root.visible=(!chest||t.j<caches.length||p.free)&&Math.abs(t.s-p.s)<77&&Math.abs(t.x-p.x)<80&&(!solved||puzzle)
      a.marker.visible=false
      if(!root.visible)continue
      const pulse=Math.sin(time*2.6+t.s)
      if(puzzle||chest)root.rotation.y=Math.atan2(p.x-t.x,Math.max(2,t.s-p.s))*.32
      else if(type==='ring'){
        root.position.y=base+2.16
        root.rotation.z=time*.38
      }else{
        const bird=type==='chick'||type==='scout'
        root.position.y=base+(type==='chick'?.066+Math.abs(pulse)*.164:1.26+pulse*.12)
        root.rotation.y=bird?Math.atan2(p.x-t.x,t.s-p.s):time*1.87+t.s
        if(bird)root.rotation.z=pulse*.076
      }
      const marked=(m===active||!active||chest)&&Math.abs(t.s-p.s)<26
      if(marked&&(puzzle||type==='chick'||type==='scout'||chest||solved)){
        const h=puzzle?4.04:type==='scout'?2.89:2.21
        a.marker.visible=true
        a.marker.position.set(t.x,base+h+.099*pulse,-t.s)
        a.marker.quaternion.copy(camera.quaternion)
        a.marker.material=a.marker.userData[solved?'heart':type==='chick'||type==='scout'?'paw':'bolt']
      }
    }
  }
}

// Player-built camps are saved as a blueprint and position, never as meshes.
function buildModel(type){
  const a=new Shapes()
  if(type==='tent'){
    for(const i of sides){
      a.box(0x2c9993,i*.943,1.11,0,3.275,.138,3.74,0,0,0,.917*i)
      a.tube(cream,i*.922,1.122,1.885,.06,3.482,0,-.66*i)
    }
    for(let i=0;i<16;i++)a.box(gold,0,i*.151,1.79,3.53-i*.221,.171,.177)
    a.box(ink,0,.707,1.879,1.064,1.581,.078,.038)
    a.tube(copper,-.099,2.68,0,.047,1.68)
    a.box(0xf77139,.431,3.21,0,1.042,.574,.061)
  }else if(type==='solar'){
    a.tube(ink,0,.126,0,.74,.289)
    a.tube(cream,0,.84,0,.354,1.438)
    for(let i=0;i<3;i++)a.tube(i===1?gold:ink,0,.721+.293*i,0,.367,.147)
    a.box(cream,0,1.864,0,2.21,1.55,.165,.068,-.81)
    for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)a.box(0x1a5a72,i*.4,1.966+j*.316,.11-j*.333,.361,.414,.117,0,-.81)
    a.ball(0xffe047,0,2.73,0,.276)
  }else{
    a.tube(ink,0,.238,0,.616,.519)
    a.tube(cream,0,1.387,0,.198,2.652)
    for(let i=0;i<4;i++)a.tube(0xdb5439,0,1+i*.43,0,.21,.19)
    a.ball(gold,0,2.967,0,.527)
    a.tube(ink,0,3.393,0,.566,.123)
    a.cone(0x1b614c,0,3.681,0,.73,.616)
    a.ball(gold,0,4.025,0,.099)
  }
  return a.draw(new T.Group(),false,'PAINT WALL')
}
