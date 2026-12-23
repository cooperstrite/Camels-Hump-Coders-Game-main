import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Adventure,load} from '../src/adventure.js'
import {route,gears,logs,foes,flowers,finish,stream,blocked,missions,finished,targets,limit,crossing,zones,lanterns} from '../src/trail.js'
import {board,powered,mazes,directions,step,tune} from '../src/puzzles.js'
import {supplies,places,wet} from '../src/valley.js'
import {friends} from '../src/characters.js'

const none=()=>{}
function expedition(mode='adventure'){
  const model=()=>({root:{},shadow:{},marker:{},pose:none})
  const stage={npcs:friends.map(model),enemies:foes.map(model),hero:model(),colliders:[],burst:none,ring:{scale:{setScalar:none},position:{set:none}},place:none,marker:none,look:none,render:none,collectibles:none}
  const ui={prompt:none,notice:none,refresh:none,win:()=>{ui.won=true}}
  return new Adventure(mode,stage,ui,true)
}
const idle={up:0,x:0,turn:0}
test('all three optional lanterns light once and grant one extra heart',async()=>{
  const a=expedition(),p=a.data
  for(const lamp of lanterns){
    p.x=lamp.x;p.s=lamp.s
    for(let i=0;i<2;i++){
      a.strike=0
      a.action('pulse')
    }
  }
  assert.deepEqual(p.lanterns,[0,1,2])
  assert.equal(a.max,5)
  assert.equal(p.hearts,5)
})

test('the SolidCraft GLB contains all pivots and valid indexed geometry',async()=>{
  const {readFile}=await import('node:fs/promises')
  const raw=await readFile(new URL('../assets/trail-bot.glb',import.meta.url))
  assert.equal(raw.toString('utf8',0,4),'glTF')
  assert.equal(raw.readUInt32LE(8),raw.length)
  const size=raw.readUInt32LE(12)
  const model=JSON.parse(raw.toString('utf8',20,20+size))
  const names=model.nodes.map(n=>n.name)
  assert.deepEqual(names,['Body','Head','Eyes','Mark','ArmL','ElbowL','HandL','LegL','KneeL','ArmR','ElbowR','HandR','LegR','KneeR'])
  for(const m of model.meshes){
    const {indices,attributes}=m.primitives[0]
    const pos=model.accessors[attributes.POSITION]
    const index=model.accessors[indices]
    const block=model.bufferViews[index.bufferView]
    assert.ok(pos.count>0&&index.count%3===0)
    assert.equal(model.accessors[attributes.NORMAL].count,pos.count)
    assert.equal(model.accessors[attributes.COLOR_0].count,pos.count)
    for(let i=0;i<index.count;i++)assert.ok(raw.readUInt16LE(28+size+block.byteOffset+i*2)<pos.count)
  }
})

test('twelve chapters, three gears and 89 reachable objective points',()=>{
  assert.equal(zones.length,12)
  assert.equal(missions.length,39)
  assert.equal(targets.length,89)
  assert.equal(gears.length,3)
  for(const t of targets){
    assert.ok(Math.abs(t.x-route(t.s))<limit(t.s))
    assert.ok(!blocked(t.x,t.s))
    assert.ok(t.s<missions[t.id].gate)
  }
  for(const t of [...places,...supplies])assert.ok(!wet(t.x,t.s),JSON.stringify(t))
})
test('all wire panels, programmed rovers and chime patterns can be completed',()=>{
  for(let i=0;i<5;i++){
    const {n,path,tiles,goal}=board(i)
    assert.equal(powered(n,path,tiles).won,false)
    assert.equal(powered(n,path,goal).won,true)
    const maze=mazes[i],start=maze.join('').indexOf('S')
    const sequence=directions(maze,start)
    assert.ok(sequence.length<=24)
    assert.equal(sequence.reduce((p,d)=>step(maze,p,d),start),maze.join('').indexOf('F'))
    assert.ok(tune[i].every(n=>n>=0&&n<4))
  }
})
test('a full on-foot expedition from the meadow to victory, including every gate',()=>{
  const a=expedition(),p=a.data
  const panels=[]
  a.ui.puzzle=m=>{panels.push(m.id);a.complete(m.targets[0])}
  for(let frame=0;frame<60*990&&!a.ui.won;frame++){
    const {x,s}=p,m=a.active,t=a.target()||{s:finish,x:route(finish)}
    const dist=Math.hypot(x-t.x,s-t.s)
    if(s>760&&!p.light)a.action('light')
    if(logs.some(l=>l>s&&l-s<1.85)||m?.type==='ring'&&dist<2.84)a.action('jump')
    if((m?.type==='chick'||m?.type==='scout')&&dist<4.46)a.action('wave')
    if((m?.puzzle&&dist<4.46)||a.shades.some((e,i)=>!p.defeated.includes(i)&&Math.hypot(e.x-x,e.s-s)<a.pulseRange-.15))a.action('pulse')
    const brook=crossing(s+3)||crossing(s)
    const close=Math.abs(t.s-s)<14
    const tx=brook?route(brook):close?t.x:route(s+1.5)
    const dx=tx-x,ds=close?t.s-s:1.85
    const mag=Math.max(.8,Math.hypot(dx,ds))
    a.update(1/60,{x:dx/mag,up:ds/mag,turn:0})
    assert.ok(!blocked(p.x,p.s))
    assert.ok(p.s<=a.gate)
  }
  assert.equal(a.ui.won,true,JSON.stringify({location:p.s,x:p.x,target:a.target(),goal:a.goal()}))
  assert.deepEqual(p.gears,[0,1,2])
  assert.ok(missions.every(m=>finished(p,m)))
  assert.equal(panels.length,15)
  assert.ok(p.seconds>300)
  console.log('On-foot movement and combat simulation in seconds',Math.round(p.seconds))
})
test('free exploration, building, driving and map travel are independent of story tasks',()=>{
  const a=expedition('free'),p=a.data
  assert.equal(p.s,-48)
  a.travel(1880);assert.equal(p.s,1880)
  a.travel(-34,5)
  a.action('pulse')
  assert.equal(a.kits,2)
  assert.ok(a.build('rover'))
  assert.ok(p.driving&&p.rover)
  assert.equal(a.kits,0)
  assert.ok(!a.build('solar'))
  for(let i=0;i<60;i++)a.update(1/60,{...idle,x:1})
  assert.ok(p.x>21)
  a.ride()
  assert.ok(!p.driving)
  a.travel(-30,-23);a.action('pulse')
  assert.ok(a.build('tent'))
  assert.ok(!a.build('tower'))
  assert.equal(p.builds.length,1)
  a.travel(-48,0)
  p.charge=0
  a.update(1/60,{...idle,x:1})
  assert.ok(!a.running)
  for(let i=0;i<185;i++)a.update(1/60,idle)
  assert.ok(a.running)
  assert.equal(p.done.length,0)
})
test('companions, older progress, and the two save slots',()=>{
  const slots=new Map()
  globalThis.localStorage={getItem:k=>slots.get(k)??null,setItem:(k,v)=>slots.set(k,v)}
  const a=expedition(),p=a.data
  for(let i=0;i<friends.length;i++){
    p.x=a.beasts[i].x;p.s=a.beasts[i].s;a.wave=0;a.action('wave')
    assert.ok(a.has(i))
  }
  assert.ok(a.pulseRange>6)
  for(const point of flowers.slice(0,6)){Object.assign(p,point);a.collect()}
  assert.equal(a.max,5)
  p.s=24;p.x=0;p.highest=24
  slots.clear()
  slots.set('chc.summit.2.adventure',JSON.stringify(p))
  assert.ok(load('adventure').legacy)
  assert.equal(load('adventure').friends.length,6)
  a.persist()
  const b=expedition('free')
  b.travel(700);b.persist()
  assert.equal(load('adventure').s,24)
  assert.equal(load('free').s,700)
  assert.equal(load('adventure').legacy,undefined)
  delete globalThis.localStorage
})

test('collected crates, hoops and companions disappear while terminals remain',async()=>{
  const {landmarks}=await import('../src/landmarks.js')
  const {T}=await import('../src/paint.js')
  const parent=new T.Group()
  const draw=landmarks(parent,new T.PerspectiveCamera(),()=>new T.Object3D())
  const a=expedition('free'),p=a.data
  p.x=5;p.s=-34
  draw(0,p,null)
  const chest=parent.getObjectByName('chest-12')
  assert.equal(chest.visible,true)
  a.action('pulse')
  draw(1,p,null)
  assert.equal(chest.visible,false)
  for(const m of missions.filter(m=>!['battle','gear'].includes(m.type))){
    const t=m.targets[0]
    const mesh=parent.getObjectByName(m.type+'-'+t.key)
    p.x=t.x;p.s=t.s
    draw(1,p,null)
    assert.equal(mesh.visible,true)
    p.done.push(t.key)
    draw(2,p,null)
    assert.equal(mesh.visible,!!m.puzzle)
  }
})
