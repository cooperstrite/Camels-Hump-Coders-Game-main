import {clamp,pi,smooth,lerp} from './paint.js'
import {friends} from './characters.js'
import {flowers,foes,ground,cave,logs,limit,blocked,finish,route,crossing,zone,lanterns,caches,current,missions,finished,summit,point} from './trail.js'
import {dens,places,supplies,reach,wet} from './valley.js'
import {sound} from './sound.js'
const distance=(a,b)=>Math.hypot(a.x-b.x,a.s-b.s)
const turn=(from,to,rate)=>from+Math.atan2(Math.sin(to-from),Math.cos(to-from))*clamp(rate)
const start=()=>({x:0,s:0,gears:[],friends:[],blooms:[],defeated:[],lanterns:[],companion:-1,hearts:4,highest:0,won:false,light:false,
  builds:[],done:[],caches:[],charge:100,seconds:0,puzzles:{},checkpoint:0,rover:false,driving:false})
const key=mode=>'chc.summit.3.'+mode
export function load(mode){
  try{
    const data=JSON.parse(localStorage.getItem(key(mode)))
    if(!data){
      // Keep the old route intact in its own slot. Previously earned companions
      // and side-quest bonuses carry into the expanded story from the meadow.
      const old=JSON.parse(localStorage.getItem('chc.summit.2.'+mode))
      if(old?.highest||old?.friends?.length||old?.blooms?.length){
        const {companion,friends,lanterns,hearts,blooms}=old
        return {...start(),companion,friends,lanterns:lanterns||[],hearts,blooms,legacy:true}
      }
    }
    if(data&&Number.isFinite(data.s)&&Number.isFinite(data.x)&&['gears','friends','blooms','defeated'].every(k=>Array.isArray(data[k])))return {...start(),...data}
  }catch{}
  return null
}
export function save(mode,state){
  try{localStorage.setItem(key(mode),JSON.stringify(state));return true}catch{return false}
}
export class Adventure{
  constructor(mode,stage,ui,fresh=false){
    this.mode=mode;this.free=mode==='free'
    this.stage=stage;this.ui=ui
    const saved=fresh?null:load(mode)
    this.data=saved||start()
    this.data.free=this.free
    if((!saved||saved.legacy)&&this.free){
      this.data.s=-48
      this.data.x=0
    }
    this.width=s=>this.free?reach(s):limit(s)
    this.low=this.free?-336:-7
    this.time=0;this.saveAt=2;this.yaw=0;this.tilt=0;this.angle=pi
    this.jump=0;this.velocity=0;this.wave=0;this.strike=0;this.hurt=0;this.steps=0
    this.run=0;this.victory=0;this.alertUntil=0;this.idle=0
    this.beasts=friends.map((spec,i)=>{
      const {x,s}=this.free?dens[i]:point(spec.s,spec.x)
      return {...spec,home:x,origin:s,x,s,angle:i?0:-.9,mood:0,timer:i+1,dx:x,ds:s,speed:0}
    })
    this.shades=foes.map(f=>({...f,angle:0,stun:0,back:0,engaged:false,cool:1.4,wave:0}))
    this.noticeZone=zone(this.data.s)
    this.batteryFlat=this.data.charge<=0
    this.resting=0
    this.active=this.free||this.data.won?null:current(this.data)
    this.stage.ring.visible=false
    this.stage.hero.root.visible=true
    if(this.data.companion!==-1)this.follow(this.data.companion)
  }
  get max(){return 4+Number(this.data.blooms.length>=6)+Number(this.data.lanterns.length===3)}
  get pulseRange(){return (this.has(5)?6.55:4.55)+(this.tower?5:0)}
  get gate(){return this.active?.gate??(finish+2.5)}
  get crates(){return this.free?[...caches,...supplies]:caches}
  get kits(){return this.data.caches.length-this.data.builds.length+1-(this.data.rover?2:0)}
  get place(){
    const p=this.data
    if(!this.free||p.s>120||p.s>=-6&&Math.abs(p.x)<34)return zone(p.s).name
    const near=places.find(t=>distance(p,t)<32)
    return near?.name||(Math.abs(p.x)>236?'Green foothills':'Huntington Valley')
  }
  ride(){
    const p=this.data
    if(!p.rover||cave(p.s)>.01)return
    p.driving=!p.driving;this.angle=this.yaw+pi
    sound('on')
    this.alert(p.driving?'Rover ready! Steer with the movement controls.':'Back on foot')
    this.persist()
  }
  get range(){return 1200+this.data.caches.length*75}
  get running(){return !this.batteryFlat}
  get boss(){return this.shades.find((a,i)=>a.boss&&!this.data.defeated.includes(i)&&distance(a,this.data)<13)}
  build(type){
    const p=this.data
    if(this.free&&type==='rover'&&!p.rover&&this.kits>=2&&!cave(p.s)){
      p.rover=true;this.ride();return true
    }
    if(this.kits<=0||!['solar','tent','tower'].includes(type))return false
    if(cave(p.s)>.01||crossing(p.s)||p.s>finish-7||p.builds.some(b=>distance(p,b)<5))return false
    const side=p.x<route(p.s)?-1:1
    const b=point(p.s,clamp(Math.abs(p.x-route(p.s))+2.8,4.4,this.width(p.s)-1.6)*side)
    if(wet(b.x,b.s))return false
    b.type=type
    p.builds.push(b)
    this.stage.burst(b.x,ground(b.x,b.s)+2,-b.s,38)
    sound('gear');this.persist()
    this.alert(type==='tower'?'Pulse tower online!':type==='tent'?'Camp built! Travel here from the journal.':'Solar charger online!')
    return true
  }
  target(){
    const m=this.active,p=this.data
    if(!m)return p.won||this.free?null:summit
    const candidates=m.targets.filter(t=>!p.done.includes(t.key)).map(t=>m.type==='battle'?this.shades[t.index]:t)
    return candidates.sort((a,b)=>distance(p,a)-distance(p,b))[0]
  }
  aim(){
    const p=this.data,t=this.target()
    if(!t)return null
    const dir=Math.sign(t.s-p.s)
    const bridge=crossing(p.s+4.5*dir)||crossing(p.s)
    if(bridge&&Math.abs(t.s-p.s)>8)return {s:bridge+dir*4.6,x:route(bridge)}
    return Math.abs(t.s-p.s)>19?point(p.s+dir*10):t
  }
  complete(t){
    const p=this.data,m=missions[t.id]
    if(p.done.includes(t.key))return
    p.done.push(t.key)
    this.stage.burst(t.x,ground(t.x,t.s)+1.2,-t.s,25)
    if(finished(p,m)){
      if(this.active===m)this.active=current(p)
      const final=!missions.some(a=>a.area===m.area&&!finished(p,a))
      if(m.type==='gear')p.gears.push(m.gear)
      p.checkpoint=Math.max(p.checkpoint,Math.min(p.s,t.s))
      p.charge=Math.min(100,p.charge+12);p.hearts=this.max
      sound(final?'win':'gear')
      this.alert(m.type==='gear'?'Sun gear found!  '+p.gears.length+' of 3':final?m.area.name+' complete!':m.title+'  ✓',2.2)
    }else{
      const n=m.targets.filter(k=>p.done.includes(k.key)).length
      this.alert(m.title+'  '+n+' / '+m.targets.length,1.12)
      sound(m.type==='chick'?'bird':m.type==='scout'?'moth':'bloom')
    }
    this.persist()
  }
  nearTask(type,r=3.9){
    const p=this.data
    const all=this.active?[this.active]:missions
    for(const m of all){
      if(type==='puzzle'?!m.puzzle:!type.includes(m.type))continue
      const t=m.targets.find(t=>!p.done.includes(t.key)&&distance(t,p)<r)
      if(t)return t
    }
  }
  get tower(){return this.data.builds.some(b=>b.type==='tower'&&distance(b,this.data)<28)}
  has(i){return this.data.friends.includes(i)}
  persist(){return save(this.mode,this.data)}
  alert(text,seconds=2.45){
    this.alertUntil=this.time+seconds
    this.ui.notice(text)
  }
  follow(i){
    this.data.companion=i
    if(i<0)return
    const a=this.beasts[i]
    a.x=this.data.x+1.61;a.s=this.data.s-.7
  }
  travel(s,x=route(s)){
    if(s>this.gate||(!this.free&&s>this.data.highest))return
    const p=this.data
    p.s=s;p.x=x
    if(cave(s))p.driving=false
    this.noticeZone=zone(s)
    this.velocity=0;this.run=0;this.strike=0
    this.stage.ring.visible=false
    this.yaw=this.free&&[places[1],places[2]].some(t=>t.s===s&&t.x===x)?pi:0
    this.angle=pi+this.yaw;this.tilt=0;this.jump=this.velocity=0;this.hurt=2
    if(p.companion!==-1)this.follow(p.companion)
    this.persist()
    this.alert(this.place)
  }
  nearby(){
    let index=-1,r=4.65
    this.beasts.forEach((a,i)=>{
      const d=distance(a,this.data)
      if(d<r&&i!==this.data.companion){index=i;r=d}
    })
    return index
  }
  action(id){
    if(this.victory)return
    const p=this.data
    if(id==='jump'&&this.jump===0&&this.velocity===0){
      this.velocity=this.has(1)?8.7:7.85
      sound('jump')
    }
    if(id==='light'){
      p.light=!p.light;sound(p.light?'on':'off')
      if(cave(p.s)<.5)this.alert(p.light?'Flashlight on':'Flashlight off',1.2)
    }
    if(id==='wave'&&this.wave<.48){
      this.wave=1.5;sound('wave')
      const rescue=this.nearTask(['chick','scout'],4.7)
      if(rescue){
        this.angle=Math.atan2(rescue.x-p.x,p.s-rescue.s)
        this.complete(rescue);return
      }
      let i=this.nearby()
      if(i<0&&p.companion>=0&&distance(p,this.beasts[p.companion])<5)i=p.companion
      if(i>=0){
        const a=this.beasts[i]
        this.angle=Math.atan2(a.x-p.x,p.s-a.s);a.mood=1.68
        sound(a.kind)
        const met=this.has(i)
        if(!met){
          p.friends.push(i)
          if(p.friends.length===friends.length){p.hearts=this.max;sound('win')}
          else sound('heart')
        }
        p.companion=i
        this.stage.burst(a.x,ground(a.x,a.s)+1,-a.s,17,[0xff9373,0xffca47,0xffefe8])
        this.alert(met?a.name+' is hiking with you':a.name+' joined you!  '+a.skill,3)
        this.persist()
      }else this.angle=this.yaw
    }
    if(id==='pulse'&&this.strike<=0){
      const target=this.nearTask('puzzle',4.7)
      if(target){
        this.ui.puzzle(missions[target.id])
        return
      }
      this.crates.forEach((c,i)=>{
        if(distance(p,c)>this.pulseRange||p.caches.includes(i))return
        p.caches.push(i);p.charge=100;p.hearts=this.max
        this.stage.burst(c.x,ground(c.x,c.s)+1,-c.s,31)
        this.alert('Supply crate! +1 build kit and a bigger battery',2.7)
        this.persist();sound('gear')
      })
      this.strike=.62
      const {ring}=this.stage
      ring.visible=true;ring.position.set(p.x,ground(p.x,p.s)+.62+this.jump,-p.s)
      sound('pulse')
      lanterns.forEach((post,i)=>{
        if(p.lanterns.includes(i)||distance(post,p)>this.pulseRange)return
        p.lanterns.push(i)
        this.stage.burst(post.x,ground(post.x,post.s)+2,-post.s,39)
        if(p.lanterns.length===3){
          sound('win');p.hearts=this.max
          this.alert('All three lanterns glow! You earned a heart.')
        }else{sound('gear');this.alert('Lantern lit!  '+p.lanterns.length+' of 3')}
        this.persist()
      })
      this.shades.forEach((a,i)=>{
        if(a.hp<=0||p.defeated.includes(i)||distance(a,p)>this.pulseRange)return
        const f=foes[i]
        this.stage.burst(a.x,ground(a.x,a.s)+.7,-a.s,16,[0x9467cb,0xffdf72,0xff8966])
        if(a.boss&&!p.light){this.alert('Turn on the flashlight to break the shield',1.3);return}
        if(a.boss&&a.stun>.04)return
        a.stun=a.boss?1.13:.68;a.hp--
        if(a.hp<=0){
          sound('pop');p.defeated.push(i);a.back=this.time+21
          if(a.guard)this.complete(f)
          else if(p.defeated.length===4){p.hearts=this.max;this.alert('Shade patrol complete! Hearts restored.')}
          else this.alert('Shade cleared!',1.35)
        }else this.alert(a.hp===1?'One more pulse!':a.hp+' pulses to go',.95)
      })
    }
  }
  recharge(dt,moving){
    const p=this.data
    const camping=p.builds.some(b=>b.type!=='tower'&&distance(b,p)<7)
    if(camping||!moving){
      this.resting+=dt
      p.charge=clamp(p.charge+dt*(camping?23:3.4),0,100)
      if(camping&&this.resting>1.7)p.hearts=this.max
    }else this.resting=0
    if(this.batteryFlat&&p.charge>=9)this.batteryFlat=false
    if(!this.batteryFlat&&p.charge<=0){
      this.batteryFlat=true;this.alert('Walking now. Rest or pick a flower to recharge.',3.2)
    }
  }
  move(dt,input){
    const p=this.data
    this.yaw+=input.turn*dt*2.5
    const sin=Math.sin(this.yaw),cos=Math.cos(this.yaw)
    let dx=input.x*cos-input.up*sin,ds=input.up*cos+input.x*sin
    const mag=Math.hypot(dx,ds)
    this.run=lerp(this.run,clamp(mag),clamp(dt*15))
    if(this.velocity||this.jump){
      this.velocity-=18*dt
      this.jump=Math.max(0,this.jump+this.velocity*dt)
      if(this.jump===0){this.velocity=0;sound('land')}
    }
    this.recharge(dt,mag>=.06)
    if(mag<.06){this.idle+=dt;return}
    this.idle=0
    const speed=(p.driving?(this.running?16.9:8.5):this.running?(this.has(2)?6.45:5.4):3.45)*dt/Math.max(mag,1)
    this.steps+=speed*mag
    if(this.steps>.98){this.steps=0;if(this.jump===0)sound('step')}
    this.angle=turn(this.angle,Math.atan2(dx,-ds),dt*16)
    let s=clamp(p.s+ds*speed,this.low,this.gate)
    let mid=route(s)
    // Slide along the valley rim instead of pulling a rover sideways as the
    // land narrows into the approach to Brush Brook.
    if(this.free&&s<130&&Math.abs(p.x-mid)>this.width(s)){
      s=p.s;mid=route(s)
      if(this.idle===0&&this.time>this.alertUntil)this.alert('Head toward the barn to reach Brush Brook',2)
    }
    let x=clamp(p.x+dx*speed,mid-this.width(s),mid+this.width(s))
    if(blocked(x,s)){
      if(!blocked(x,p.s))s=p.s
      else {
        const cx=wet(x,s)?-116:route(crossing(s))
        if(!blocked(p.x,s))x=p.x
        else if(wet(x,s)){x=p.x;s=p.s}
        else x=clamp(x,cx-2.17,cx+2.17)
      }
    }
    for(const log of logs){
      if(Math.abs(x-route(log))<4.46&&Math.abs(s-log)<.72&&this.jump<.69){
        if(Math.abs(p.s-log)>=.715)s=p.s
        else if(Math.abs(p.x-route(log))>=4.46)x=p.x
        // Landing on a log always allows walking off either side.
      }
    }
    if(this.jump<.71)for(const a of this.stage.colliders){
      if(Math.abs(s-a.s)>2||Math.abs(x-a.x)>2)continue
      const d=Math.hypot(x-a.x,s-a.s)
      if(d<a.r+.24&&d>.001){
        x=a.x+(x-a.x)/d*(a.r+.24);s=a.s+(s-a.s)/d*(a.r+.24)
      }
    }
    if(blocked(x,s)){x=p.x;s=p.s}
    if(cave(s)&&p.driving){p.driving=false;this.alert('Rover packed for the cave')}
    p.charge=Math.max(0,p.charge-Math.hypot(s-p.s,x-p.x)*(p.driving?223:328.084)/this.range)
    p.s=clamp(s,this.low,this.gate);p.x=clamp(x,route(p.s)-this.width(p.s),route(p.s)+this.width(p.s))
    if(p.s>p.highest&&zone(p.s)!==zone(p.highest)){
      p.charge=Math.min(100,p.charge+17);p.hearts=this.max;p.checkpoint=zone(p.s).s
    }
    p.highest=Math.max(p.highest,p.s)
    if(!this.free&&zone(p.s)!==this.noticeZone){
      const z=this.noticeZone=zone(p.s)
      this.alert('Chapter '+(z.i+1)+'  ·  '+z.title,2.95)
    }
  }
  companions(dt,story=false){
    const p=this.data,t=this.time
    this.beasts.forEach((a,i)=>{
      const model=this.stage.npcs[i],follow=p.companion===i
      const home=a.origin,dist=distance(p,a)
      a.timer-=dt;a.mood=Math.max(0,a.mood-dt)
      const near=dist<3.91&&!story
      if(follow){
        const side=p.x-route(p.s)>0?-1:1
        a.dx=p.x+side*1.59
        a.ds=p.s-1.13
        if(dist>14){a.x=a.dx;a.s=a.ds}
      }else if(near){
        a.dx=a.x;a.ds=a.s
      }else if(a.timer<=0||Math.abs(a.s-home)>6){
        a.timer=2.1+Math.random()*4
        a.dx=a.home+(Math.random()-.5)*3.56
        a.ds=home+(Math.random()-.5)*4.6
        if(Math.abs(a.s-home)>12){a.x=a.home;a.s=home}
      }
      const dx=a.dx-a.x, ds=a.ds-a.s, d=Math.hypot(dx,ds)
      const speed=follow?Math.min(d*3.9,p.driving?20.4:8.26):1.13
      const moving=d>.15&&a.mood<.79
      if(moving){
        a.x+=dx/d*speed*dt;a.s+=ds/d*speed*dt
        const stream=crossing(a.s)
        if(stream)a.x=clamp(a.x,route(stream)-1.88,route(stream)+1.88)
        if(cave(a.s)>.1)a.x=clamp(a.x,route(a.s)-3.44,route(a.s)+3.44)
      }
      const facing=near&&(!moving||d<.9)?Math.atan2(p.x-a.x,a.s-p.s):moving?Math.atan2(dx,-ds):a.angle
      a.angle=turn(a.angle,facing,dt*6)
      a.speed=lerp(a.speed,moving?.9:0,clamp(dt*8))
      if(!story&&dist<4.21&&!a.greeted&&this.time>1.5){a.greeted=true;sound(a.kind)}
      if(dist>10)a.greeted=false
      model.root.visible=model.shadow.visible=story?false:dist<29
      const hop=follow?Math.max(0,...logs.map(l=>1-Math.abs(a.s-l)*.65)):0
      this.stage.place(model,a.x,a.s,a.angle,hop)
      model.pose(t+i,a.speed,a.mood>0?Math.abs(Math.sin(a.mood*5)):0)
      this.stage.marker(model,story?null:a.mood||!this.has(i)?(this.has(i)?'heart':'paw'):null,a.height,t)
    })
  }
  monsters(dt,story=false){
    const p=this.data,t=this.time
    this.shades.forEach((a,i)=>{
      const model=this.stage.enemies[i],f=foes[i]
      if(this.free&&!f.guard&&p.defeated.includes(i)&&a.back<t&&distance(p,f)>6){
        p.defeated=p.defeated.filter(k=>k!==i);a.back=0;a.hp=f.hp
      }
      if(model.wave)model.wave.visible=false
      model.root.visible=model.shadow.visible=!story&&!p.defeated.includes(i)&&distance(p,a)<38
      if(!model.root.visible){model.marker.visible=false;return}
      const d=distance(a,p),chase=d<(f.boss?11:7.68)&&distance(p,f)<(f.boss?14:10.7)&&!story&&!this.victory
      if(chase&&!a.engaged)sound('shadow')
      a.engaged=chase
      a.stun=Math.max(0,a.stun-dt)
      let target=chase?p:{x:f.x+Math.sin(t+i)*1.25,s:f.s+Math.cos(t*.8)*.98}
      const dx=target.x-a.x,ds=target.s-a.s,n=Math.hypot(dx,ds)
      if(n>(f.boss?2.35:.36)&&a.stun<=0){
        const speed=(chase?2.18:1.34)*dt/n
        a.x+=dx*speed;a.s+=ds*speed
        a.angle=turn(a.angle,Math.atan2(dx,-ds),dt*6)
      }
      let hit=chase&&!f.boss&&d<1.33&&this.jump<.79&&a.stun<=0
      if(f.boss){
        if(chase&&a.wave===0&&(a.cool-=dt)<=0){
          a.wave=.01;a.origin={x:a.x,s:a.s};sound('shadow')
        }
        if(a.wave){
          a.wave+=dt*4.05
          if(model.wave){
            model.wave.visible=true
            model.wave.position.set(a.origin.x,ground(a.origin.x,a.origin.s)+.37,-a.origin.s)
            model.wave.rotation.x=-pi/2+Math.atan((ground(a.x,a.s+.5)-ground(a.x,a.s-.5)))
            model.wave.scale.setScalar(a.wave)
          }
          if(Math.abs(distance(p,a.origin)-a.wave)<.41&&this.jump<.51)hit=true
          if(a.wave>10){a.wave=0;a.cool=1.8}
        }
      }
      if(hit&&this.hurt<=0){
        sound('hit');this.hurt=this.has(3)?4.6:2.65
        if(!f.boss)a.stun=1.02
        if(--p.hearts<=0){
          p.hearts=this.max;p.charge=100
          const rest=Math.max(zone(p.s).s,p.checkpoint<=p.s?p.checkpoint:0)
          this.travel(rest)
          this.alert('Recharged at '+zone(rest).name+'. Your treasures are safe.',3.1)
        }
      }
      this.stage.place(model,a.x,a.s,a.angle,a.stun*.29)
      model.pose(t+i,.76)
      this.stage.marker(model,!story&&chase?'foe':null,f.boss?4.3:1.61,t)
    })
  }
  collect(){
    const p=this.data
    for(const m of this.active?[this.active]:missions){
      if(m.puzzle||['chick','scout','battle'].includes(m.type))continue
      if(m.type==='gem'&&!p.light||m.type==='ring'&&this.jump<.48)continue
      for(const t of m.targets){
        if(!p.done.includes(t.key)&&distance(t,p)<(m.type==='ring'?2.06:1.87))this.complete(t)
      }
    }
    flowers.forEach((f,i)=>{
      if(p.blooms.includes(i)||distance(f,p)>(this.has(0)?2.17:1.26))return
      p.blooms.push(i);p.charge=Math.min(100,p.charge+12);p.hearts=Math.min(p.hearts+1,this.max)
      this.stage.burst(f.x,ground(f.x,f.s)+1,-f.s,13,[0xff8e8d,0xffefa6])
      if(p.blooms.length===6){this.alert('Wildflower quest complete! An extra heart!');sound('win');p.hearts=this.max}
      else if(p.blooms.length===flowers.length){this.alert('You found all the wildflowers!');sound('win')}
      else sound('bloom')
    })
    if(!p.won&&!this.active&&distance(p,{s:finish,x:route(finish)})<2.12){
      p.won=true;p.highest=finish
      this.victory=.001;sound('win');this.persist()
      this.stage.burst(p.x,ground(p.x,p.s)+2,-p.s,89,[0xffdc47,0xff825e,0x55dfd4,0xfff3c3])
      this.ui.notice('');this.ui.prompt('')
    }
  }
  hint(){
    const p=this.data,i=this.nearby(),s=p.s
    const enemy=this.shades.find((a,j)=>!p.defeated.includes(j)&&distance(a,p)<(a.boss?11:6.91))
    if(enemy?.boss)return p.light?'Pulse the crown and jump the red waves':'Light breaks the crown’s shield'
    if(enemy)return 'Use Pulse to clear the shade'+(enemy.hp===2?' twice':'')
    if(this.nearTask(['chick','scout'],4.7))return 'Wave to send this little one home'
    if(this.nearTask('puzzle',4.7))return 'Use Pulse to start the puzzle'
    if(this.crates.some((c,i)=>!p.caches.includes(i)&&distance(c,p)<this.pulseRange))return 'Use Pulse to open the supply crate'
    if(lanterns.some((lamp,i)=>!p.lanterns.includes(i)&&distance(lamp,p)<this.pulseRange))return 'Use Pulse to light the trail lantern'
    if((cave(s)>.12||this.nearTask(['gem'],8))&&!p.light)return 'Switch on your flashlight'
    if(this.nearTask(['ring'],5.4))return 'Jump through the gold hoop'
    if(logs.some(l=>Math.abs(l-s)<4.7&&Math.abs(p.x-route(l))<4.4))return 'Jump the log or walk around it'
    if(i>=0&&!this.has(i))return 'Wave to befriend '+friends[i].name
    const stream=crossing(s+2)||crossing(s-2)
    if(stream&&Math.abs(p.x-route(stream))>2.2)return 'Cross the brook on the bridge  '+(route(stream)>p.x?'→':'←')
    if(this.gate-s<1.93&&this.active)return 'Follow the arrow to finish this task'
    if(this.free&&this.tower)return 'Pulse tower in range'
    if(this.free&&wet(p.x,p.s-3))return 'Cross at the covered bridge'
    if(this.free&&p.s<0&&!p.rover&&this.kits>=2)return 'Build a rover with two kits'
    if(this.idle>4&&s<3)return this.ui.touch?'Move with the thumbstick':'Move with WASD or the arrow keys'
    return ''
  }
  goal(){
    const p=this.data,m=this.active
    if(this.free||p.won)return 'Explore freely'
    if(!m)return 'Reach the beacon on Camel’s Hump'
    const n=m.targets.filter(t=>p.done.includes(t.key)).length
    return m.title+(m.targets.length>1?'  ·  '+n+'/'+m.targets.length:'')
  }
  update(dt,input){
    this.time+=dt;this.data.seconds+=dt
    const t=this.time,p=this.data,stage=this.stage
    this.hurt=Math.max(0,this.hurt-dt)
    this.wave=Math.max(0,this.wave-dt);this.strike=Math.max(0,this.strike-dt)
    stage.ring.visible=this.strike>.15
    stage.ring.scale.setScalar(this.pulseRange*clamp((.62-this.strike)*2.2))
    if(!this.victory){
      this.move(dt,input)
      this.collect()
      if(t>this.alertUntil)this.ui.notice('')
      this.ui.prompt(t>this.alertUntil?this.hint():'')
      if(t>this.saveAt){this.persist();this.saveAt=t+2}
    }else{
      this.victory+=dt;this.angle=turn(this.angle,this.yaw,dt*5)
      if(this.victory>=2.65){this.victory=0;this.ui.win()}
    }
    const {x,s}=p
    stage.look(x,s,this.yaw,this.tilt,p.driving?1.36:this.free&&!cave(s)?1.13:1)
    stage.vehicle?.(p,this.angle,this.jump,this.run*dt)
    stage.place(stage.hero,x,s,this.angle,this.jump+(p.driving?1.007:0))
    stage.hero.root.visible=true
    stage.hero.pose(t,dt,{sit:p.driving?1:0,run:this.victory||p.driving?0:this.run,jump:clamp(this.jump*2),wave:this.victory?1:smooth(0,.28,this.wave)*smooth(1.51,1.28,this.wave),attack:clamp(this.strike*2),hurt:this.hurt?.5*Math.sin(t*17):0})
    this.companions(dt);this.monsters(dt)
    stage.collectibles(t,p,this.active)
    stage.render(t,dt,s,false,p.light,this.has(4))
    this.ui.refresh(this)
  }
}
