import {T,group,put,card,paint,world,Shapes,shade,canvasTexture,rand,clamp,lerp,smooth,pi,tau,ink,gold,cream} from './paint.js'
import {horizon} from './horizon.js'
import {mountain,overlook,ground,floor,finish,route,cave,gears,flowers,foes,grade} from './trail.js'
import {robot,creature,friends} from './characters.js'
import {trailRover} from './valley.js'
import {landmarks} from './landmarks.js'
import {clearings} from './clearings.js'

function cog(parent){
  const root=group(parent)
  const g=new Shapes()
  g.add(new T.TorusGeometry(.399,.144,10,30),gold,0,0,0)
  for(let i=0;i<8;i++){
    const a=tau*i/8
    g.box(gold,.545*Math.sin(a),.545*Math.cos(a),0,.203,.23,.22,.034,0,0,-a)
  }
  g.draw(root,true,'PAINT GLOW')
  const inner=new Shapes()
  inner.add(new T.TorusGeometry(.354,.048,6,24),0xffef92,0,0,.135)
  inner.add(new T.TorusGeometry(.354,.048,6,24),0xffef92,0,0,-.135)
  inner.draw(root,false,'PAINT GLOW FLAT')
  return root
}
function blossom(parent){
  const b=new Shapes()
  for(let i=0;i<5;i++){
    const a=i*tau/5
    b.ball(0xff5f75,.177*Math.sin(a),.177*Math.cos(a),0,.118,.173,.092,0,0,-a)
  }
  b.ball(0xffdf48,0,0,.053,.133)
  return b.draw(parent,true,'PAINT FLAT GLOW')
}
function sign(parent,style){
  const t=canvasTexture(128,128,c=>{
    c.lineWidth=7
    c.strokeStyle='#15392e'
    c.beginPath();c.arc(64,56,47,0,tau)
    c.moveTo(45,96);c.lineTo(64,118);c.lineTo(83,96)
    c.fillStyle=style==='foe'?'#e66c47':'#fff3bc'
    c.fill();c.stroke()
    if(style==='foe'||style==='bolt'){
      c.fillStyle=style==='bolt'?'#375243':'#fff2bc';c.font='80px Lilita';c.textAlign='center'
      if(style==='bolt')c.fill(new Path2D('M71 19 38 62 60 62 52 92 91 49 69 49Z'))
      else c.fillText('!',64,84)
    }else{
      c.fillStyle=style==='heart'?'#f66a52':'#254b3b'
      c.beginPath()
      if(style==='paw'){
        for(const [x,y] of [[40,49],[56,37],[74,37],[88,49]]) {c.moveTo(x+7,y);c.ellipse(x,y,7,9,0,0,tau)}
        c.moveTo(85,74);c.bezierCurveTo(86,64,76,52,64,52);c.bezierCurveTo(52,52,42,64,43,74);c.quadraticCurveTo(43,85,64,78);c.quadraticCurveTo(85,85,85,74)
      }else{
        c.moveTo(64,84);c.bezierCurveTo(2,47,53,16,64,43);c.bezierCurveTo(77,16,126,47,64,84)
      }
      c.fill()
    }
  })
  return paint('DRAWING FLAT GLOW',t)
}
function actor(parent,model,r){
  const shadow=shade(parent,r)
  return {...model,shadow}
}

export async function createStage(canvas){
  const sky=await horizon()
  const renderer=new T.WebGLRenderer({canvas,antialias:devicePixelRatio<2,alpha:false,powerPreference:'high-performance'})
  renderer.autoClear=false
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.08,103)
  const trail=group(scene),meadow=group(scene)
  const {colliders,beacon,paintPlants,showSections}=mountain(trail)
  const rover=trailRover(trail)
  function vehicle(p,angle,jump,speed){
    rover.root.visible=!!p.driving
    if(!p.driving)return
    const {x,s}=p
    rover.root.position.set(x,ground(x,s)+jump,-s)
    rover.root.rotation.set(0,angle,0)
    const sin=Math.sin(angle),cos=Math.cos(angle)
    rover.root.rotateX(Math.atan((ground(x-sin,s+cos)-ground(x+sin,s-cos))*.5))
    for(const wheel of rover.wheels)wheel.rotation.x+=speed*24
  }
  const lanterns=clearings(trail,colliders)
  overlook(meadow,paintPlants)
  const hero=actor(scene,await robot(scene),1.01),fox=creature(meadow,'fox')
  const signs=Object.fromEntries(['paw','heart','foe','bolt'].map(k=>[k,sign(scene,k)]))
  const features=landmarks(trail,camera,()=>{
    const flag=card(trail,signs.paw,0,0,0,.85,.85)
    flag.userData=signs
    return flag
  })
  const bolts=lanterns.map(m=>card(m.parent,signs.bolt,0,3.44,0,.87,.87))
  const npcs=friends.map(f=>{
    const a=actor(trail,creature(trail,f.kind),.846)
    a.marker=card(trail,signs.paw,0,0,0,.61,.61)
    return a
  })
  const enemies=foes.map(f=>{
    const a=actor(trail,creature(trail,'shade'),.95)
    a.marker=card(trail,signs.foe,0,0,0,.57,.57)
    if(f.boss){
      a.root.scale.setScalar(f.hp===6?2.18:1.69)
      const crown=new Shapes()
      crown.tube(0xe98d2a,0,.75,0,.403,.173)
      for(let i=0;i<6;i++)crown.cone(gold,.338*Math.cos(i*pi/3),.952,.338*Math.sin(i*pi/3),.126,.39)
      crown.ball(0x47fed5,0,.763,.393,.08)
      crown.draw(a.body,true,'PAINT GLOW')
      a.wave=put(trail,new T.Mesh(new T.TorusGeometry(1,.047,8,48),new T.MeshBasicMaterial({color:0xff563e})))
      a.wave.rotation.x=-pi/2
      a.wave.visible=false
    }
    return a
  })
  const items=gears.map((item,i)=>{
    const mesh=cog(trail)
    const plinth=new Shapes(),y=ground(item.x,item.s)
    plinth.tube(ink,item.x,y+.064,-item.s,.86,.197)
    plinth.tube(0x9c9b79,item.x,y+.186,-item.s,.781,.101)
    plinth.tube(gold,item.x,y+.242,-item.s,.61,.031)
    plinth.draw(trail,false)
    return mesh
  })
  const flower=blossom(trail)
  const blooms=flowers.map((f,i)=>i?put(trail,flower.clone()):flower)
  const ring=put(trail,new T.Mesh(new T.TorusGeometry(1,.024,6,54),new T.MeshBasicMaterial({color:0xffda4b})))
  ring.rotation.x=pi*.5
  ring.visible=false
  const flecks=new T.InstancedMesh(new T.OctahedronGeometry(1,0),paint('FLAT GLOW'),158)
  scene.add(flecks);flecks.frustumCulled=false
  const temp=new T.Object3D(),color=new T.Color()
  const sparks=Array.from({length:158},()=>({life:0,a:rand(-15,15),b:rand(0,8),c:rand(-15,15)}))
  let cursor=0
  function burst(x,y,z,count=14,colors=[0xffef8b,0xffbd2a]){
    for(let i=0;i<count;i++){
      const a=rand(0,tau),r=rand(.65,3.3)
      const target=sparks[cursor++%sparks.length]
      Object.assign(target,{x,y,z,vx:r*Math.sin(a),vy:rand(1.1,5.8),vz:r*Math.cos(a),life:rand(.48,1.4),color:colors[i%colors.length]})
    }
  }
  function particles(time,dt){
    sparks.forEach((f,i)=>{
      let r=.021+.017*Math.sin(time*2+i)
      if(f.life>0){
        f.life-=dt;f.x+=dt*f.vx;f.y+=f.vy*dt;f.vy-=7*dt;f.z+=dt*f.vz
        temp.position.set(f.x,f.y,f.z);r=.085*clamp(f.life*3);color.setHex(f.color,T.SRGBColorSpace)
      }else{
        const x=hero.root.position.x+f.a+Math.sin(time*.49+i)
        const z=hero.root.position.z+f.c+Math.sin(time*.41+i)
        temp.position.set(x,hero.root.position.y+f.b+Math.sin(time),z)
        color.setRGB(1,.939,.46)
        if(r<.01)r=0
      }
      temp.scale.set(r,r*1.58,r);temp.rotation.set(0,time,i+time*1.4)
      temp.updateMatrix();flecks.setMatrixAt(i,temp.matrix);flecks.setColorAt(i,color)
    })
    flecks.instanceMatrix.needsUpdate=true;flecks.instanceColor.needsUpdate=true
  }
  let quality=1,slowFrames=0,still=false
  function resize(){
    const w=canvas.clientWidth,h=canvas.clientHeight
    const scale=Math.min(devicePixelRatio,1.8,Math.sqrt(1950000/(w*h)))
    renderer.setPixelRatio(still?scale:Math.max(Math.min(1,scale),quality*scale))
    renderer.setSize(w,h,false)
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize',resize)
  function place(a,x,s,angle,lift=0){
    const y=ground(x,s)
    a.root.position.set(x,y+lift,-s)
    a.root.rotation.y=angle
    a.shadow.position.set(x,y+.067,-s)
    a.shadow.rotation.x=-pi/2+Math.atan((ground(x,s+.1)-ground(x,s-.1))/.2)
    a.shadow.rotation.y=-Math.atan((ground(x+.1,s)-ground(x-.1,s))/.2)
  }
  function marker(a,type,h,time){
    const mesh=a.marker
    mesh.visible=a.root.visible&&!!type&&a.root.position.distanceTo(camera.position)<20
    if(!mesh.visible)return
    mesh.material=signs[type];mesh.quaternion.copy(camera.quaternion)
    mesh.position.copy(a.root.position);mesh.position.y+=h+.31+.053*Math.sin(time*3)
  }
  function collectibles(t,save,active){
    if(!save.driving)rover.root.visible=false
    features(t,save,active)
    lanterns.forEach((part,i)=>{
      part.visible=!!save.lanterns?.includes(i)
      bolts[i].visible=!part.visible
      bolts[i].position.y=3.51+.1*Math.sin(3*t)
      bolts[i].quaternion.copy(camera.quaternion)
    })
    items.forEach((mesh,i)=>{
      const {x,s}=gears[i]
      mesh.visible=!save.gears.includes(i)
      mesh.position.set(x,ground(x,s)+1.48+Math.sin(t*2.66)*.149,-s)
      mesh.rotation.set(0,Math.sin(t*1.66)*.77,t*.6)
    })
    blooms.forEach((mesh,i)=>{
      mesh.visible=!save.blooms.includes(i)
      const {x,s}=flowers[i]
      mesh.position.set(x,ground(x,s)+1.01+.101*Math.sin(t*2.42+i),-s)
      mesh.quaternion.copy(camera.quaternion)
      mesh.rotateZ(.2*Math.sin(t*2+i))
    })
    beacon.visible=!!save.won
  }
  function openShot(t,dt,sit=1,wave=1){
    hero.root.position.set(.46,.32,0)
    hero.root.rotation.y=-.43
    hero.pose(t,dt,{sit,wave})
    fox.root.position.set(2.042,.192,.18);fox.root.rotation.y=-.936
    fox.root.scale.setScalar(.86)
    fox.pose(t,0,0,true)
    const a=camera.aspect
    const d=5.52+Math.max(0,1.45/a-1)*2.27
    camera.position.set(-.29+.097*t,1.52+.12*Math.cos(t*.53),d-.099*t)
    camera.lookAt(lerp(.82,.15,clamp((a-.83)/.81)),1.53,-.23)
  }
  function look(x,s,yaw,tilt,zoom=1){
    const portrait=clamp((1-camera.aspect)*2)
    let back=(11.7+portrait*1.49+Math.min(4,Math.max(0,camera.aspect-1.7)*2.1))*zoom
    back*=1-.463*cave(s)
    const px=x+Math.sin(yaw)*back,pz=-s+Math.cos(yaw)*back
    const h=ground(x,s)
    let py=h+4.47+tilt+portrait*1.08
    py=Math.max(ground(px,-pz)+1.46,py)
    if(cave(s)>.01)py=Math.min(py,h+3.62)
    else for(let i=2;i<10;i++){
      const ratio=i*.1
      const obstacle=ground(lerp(x,px,ratio),lerp(s,-pz,ratio))
      py=Math.max(py,h+1+(obstacle+.84-h-1)/ratio)
    }
    camera.position.set(px,py,pz)
    camera.lookAt(x,h+2.28+.122*tilt-portrait*.42+(s<0?.9:0),-s)
  }
  const cast=group(meadow),actors=[hero,...npcs,...enemies.slice(0,1)]
  const contact=shade(cast,1.06)
  let actorIndex=-1
  function showActor(i,t,dt,angle){
    if(actorIndex!==i){
      if(actorIndex>0)trail.add(actors[actorIndex].root)
      actorIndex=i
      if(i>0)cast.add(actors[i].root)
    }
    fox.root.visible=i===-1
    hero.root.visible=i<=0
    contact.visible=i!==-1
    if(i<0)return
    const a=actors[i],h=[3.04,1.83,1.72,2.897,1.13,2.19,1.66,1.67][i]
    a.root.visible=true
    a.root.position.set(.42,.416,0)
    a.root.rotation.y=angle+.08*Math.sin(t*.64)
    contact.position.set(.42,.421,0)
    if(!i)a.pose(t,dt,{wave:smoothstepWave(t)})
    else a.pose(t,0,.07*Math.pow(Math.max(0,Math.sin(t*2.31)),4))
    const distance=h*1.847*Math.max(1,(i===0?.558:.68)/camera.aspect)
    camera.position.set(.42,.42+h*.64,distance)
    camera.lookAt(.42,.42+h*.378,0)
    render(t,dt,0,true)
  }
  function smoothstepWave(t){
    return clamp((Math.sin(1.49*t+.93)+.24)*1.58)
  }
  function render(time,dt,s,open=false,light=false,bonus=false){
    if(still!==open){still=open;resize()}
    // Scale the drawing buffer down on sustained slow devices without
    // reducing touch targets, the journal or the painted type.
    slowFrames=dt>.042&&!open?slowFrames+1:Math.max(0,slowFrames-2)
    if(slowFrames>15&&quality>.64){quality*=.79;slowFrames=0;resize()}
    trail.visible=!open;meadow.visible=open
    hero.shadow.visible=!open
    world.time.value=time;world.night.value=open?0:cave(s);world.lamp.value=light?(bonus?1.78:1.26):0
    if(!open)showSections(s,hero.root.position.x)
    world.sunset.value=open?.21:.35+.56*smooth(264,326,s)*(1-smooth(470,542,s))+.52*smooth(1830,2030,s)
    world.storm.value=open?0:smooth(1360,1515,s)*(1-smooth(1760,1940,s))*.93
    world.farFog.value=!open&&s<110?137:85
    const p=hero.root.position
    world.eye.value.set(p.x,p.y+1.62,p.z)
    world.beam.value.set(Math.sin(hero.root.rotation.y),-.255,Math.cos(hero.root.rotation.y)).normalize()
    particles(time,dt)
    renderer.clear()
    sky(renderer,camera,open?0:s)
    renderer.render(scene,camera)
  }
  const projectV=new T.Vector3()
  function project(target,height=2.7){
    const {x,s}=target
    const v=projectV.set(x,ground(x,s)+height,-s).project(camera)
    if(v.z>=1||v.z<=0||Math.abs(v.x)>.91||v.y>.8||v.y<-.54)return null
    return [(v.x*.5+.5)*canvas.clientWidth,(.5-.5*v.y)*canvas.clientHeight]
  }
  return {vehicle,project,renderer,camera,hero,fox,npcs,enemies,items,blooms,beacon,colliders,ring,openShot,place,look,render,burst,marker,collectibles,showActor}
}
