import {pi,clamp,smooth} from './paint.js'
import {route,grade,ground,finish,gears} from './trail.js'
import {sound} from './sound.js'

const shots=[
  [0,'High above Huntington, Vermont, a little robot\nkept watch over the wildflowers.'],
  [5.9,'Each dawn, a beacon on Camel’s Hump\nwoke the valley with its golden light.'],
  [11.6,'Then a burst of static knocked its three sun gears\ndown the mountain.'],
  [16.9,'Shades crept out of the woods to guard them.'],
  [21.2,'With a little help from the forest,\none small robot could bring the light back.']
]
const cues=[[.38,'bird'],[1.34,'bot'],[3.1,'fox'],[6.15,'gear'],[9.28,'shadow'],[10.12,'hit'],[11.7,'jump'],[14.34,'bloom'],[17.3,'shadow'],[20.22,'shadow'],[21.5,'fox'],[22.85,'wave'],[25.09,'start']]

// Camera cuts and keyed performances in the live scene, at the device's
// aspect ratio. A skipped or replayed film never modifies the adventure.
export class Story{
  constructor(adventure,caption){
    this.a=adventure;this.caption=caption
    this.t=0;this.shot=-1
  }
  play(dt){
    const a=this.a,b=a.stage,{camera,hero,items}=b
    const t=this.t+=dt
    for(const [when,id] of cues)if(t-dt<when&&t>=when)sound(id)
    const shot=shots.findLastIndex(([start])=>start<=t)
    if(this.shot!==shot){
      this.caption.textContent=shots[shot][1].replace('\n',' ');this.shot=shot
    }
    const local=t-shots[shot][0],end=shots[shot+1]?.[0]||26.9
    this.caption.style.opacity=Math.min(smooth(0,.43,local),smooth(end,end-.38,t))
    const open=shot===0||shot===4
    let progress=0
    hero.root.visible=open
    const wide=camera.aspect>1.14
    if(open){
      const wave=shot===0?smooth(.92,1.73,t)*smooth(5.61,4.26,t):smooth(1.16,2.14,local)
      b.openShot(local,dt,shot===4?smooth(3.16,1.84,local):1,wave)
      if(shot===4){
        camera.position.z+=local*.21
        camera.lookAt(.5,1.42+.063*local,0)
      }
    }else{
      b.collectibles(t,{gears:[],blooms:[],won:false})
      a.time=t
      a.companions(dt,true);a.monsters(dt,true)
      if(shot===1){
        const x=route(finish),y=grade(finish)
        progress=finish
        camera.position.set(x-3.76+.529*local,y+3.65,-finish+7.24-local*.285)
        camera.lookAt(x,y+2.52,-finish)
        b.beacon.visible=local<3.5||(local<4.17&&Math.sin(t*17)>0)
        if(t-dt<10.03&&t>=10.03)b.burst(x,y+3.27,-finish,82)
        if(local>=4.13)items.forEach((mesh,i)=>{
          const e=local-4.13
          mesh.position.set(x+(i-1)*e*2.7,y+3.2+e*(2.71-i*.32)-e*e*2.53,-finish+e*1.751)
          mesh.scale.setScalar(.46);mesh.rotation.y=t*3
        })
      }else if(shot===2){
        progress=gears[0].s
        const x=route(progress),y=ground(x,progress)
        camera.position.set(x+(wide?2.31:1.1)-local*.244,y+3.42-local*.217,-progress+5.86-.241*local)
        camera.lookAt(x,y+1.04,-progress)
        items.forEach(m=>m.scale.setScalar(1))
        const v=Math.max(0,local-.43)
        items[0].position.y+=Math.max(0,4.1-2.33*v*v)
        if(local>=1.75&&local-dt<1.75)b.burst(x,y+1.32,-19,32)
      }else{
        progress=1687
        const x=route(progress),y=ground(x,progress)
        camera.position.set(x-.3+local*.25,y+1.91,-progress+7.9-local*.46)
        camera.lookAt(x,y+1.16,-progress)
        for(let i=6;i<8;i++){
          const o=b.enemies[i]
          o.root.visible=true; o.shadow.visible=true
          const n=progress+.7-local*.86+(i-6)*.66
          b.place(o,x+(i===6?-1:1)*(wide?1.21:.73),n,Math.sin(t*4)*.18)
          o.pose(t+i,1)
        }
      }
    }
    b.render(t,dt,progress,open)
    return t>=26.9
  }
}
