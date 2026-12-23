import {icon} from './icons.js'
const $ = id=>document.getElementById(id)
document.querySelectorAll('[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon))

// Individually set the letters along two arcs, then ink the entire silhouette.
for (const [line, width, size, base, fill] of [['SUMMIT',537,151,176,'cream'],['QUEST',430,158,303,'yellow']]) {
  const name = 'word'+line
  const shadow = '#0d362b'
  let word = ''
  const widths = line==='SUMMIT'?[.17,.17,.21,.21,.085,.155]:[.219,.211,.178,.2,.192]
  let x = 300-width/2
  for (let j=0;j<line.length;j++){
    const w=widths[j]*width, offset=(x+w/2-300)/254
    const y=base+offset*offset*(line==='QUEST'?12:23)
    word+='<text text-anchor="middle" transform="translate('+(x+w/2)+' '+y+') rotate('+(offset*8)+')" textLength="'+(w+2)+'" lengthAdjust="spacingAndGlyphs" font-size="'+size+'">'+line[j]+'</text>'
    x+=w
  }
  $('headline').innerHTML+='<defs><g id="'+name+'">'+word+'</g></defs>'+
    [[13,22,shadow,shadow],[5,24,shadow,shadow],[0,17,shadow,shadow],[0,0,'none','url(#'+fill+')']].map(([y,s,c,f])=>'<use href="#'+name+'" y="'+y+'" stroke-width="'+s+'" stroke="'+c+'" fill="'+f+'"/>').join('')
}
for(let i=0;i<31;i++){
  const b=document.createElement('b')
  b.style.cssText='left:'+Math.random()*99+'%;top:'+(18+Math.random()*82)+'%;animation-delay:-'+Math.random()*12+'s;animation-duration:'+(5+Math.random()*7)+'s'
  $('fireflies').append(b)
}
const fs=document.documentElement
$('full').hidden=!(document.fullscreenEnabled||document.webkitFullscreenEnabled)
$('full').onclick=async()=>{
  if(document.fullscreenElement||document.webkitFullscreenElement) await (document.exitFullscreen||document.webkitExitFullscreen).call(document)
  else await (fs.requestFullscreen||fs.webkitRequestFullscreen).call(fs)
}
function resized(){
  const full=document.fullscreenElement||document.webkitFullscreenElement
  $('full').innerHTML=icon(full?'shrink':'expand')
  $('full').setAttribute('aria-label', $('full').title=full?'Exit full screen':'Full screen')
}
document.addEventListener('fullscreenchange',resized)
document.addEventListener('webkitfullscreenchange',resized)

import {sound,score,isMuted,unlock,mute,suspend} from './sound.js'
import {Adventure,load} from './adventure.js'
import {friends} from './characters.js'
import {zones,zone,route,cave,flowers,finish,lanterns} from './trail.js'
import {missions,finished} from './route.js'
import {puzzle} from './puzzles.js'
import {places,dens,river} from './valley.js'
import {Story} from './story.js'
import {clamp} from './paint.js'

const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
$('hud').classList.toggle('touch',touch)
let stage,game,film,screen='home',lastTime=0,frame=0,dialogBack=null
const keys=new Set(),pad={x:0,y:0,id:null},drag={id:null}
const actions=[['wave','Wave','Z'],['light','Light','F'],['pulse','Pulse','X'],['jump','Jump','Space']]
function text(id,v){if($(id).textContent!==v)$(id).textContent=v}
function uiButton(label,fn,ico='',style='pill'){
  const b=document.createElement('button')
  b.className=style
  if(ico)b.innerHTML=icon(ico)
  b.append(label)
  b.onclick=()=>{sound('tap');fn()}
  return b
}
function renderSound(){
  $('sound').innerHTML=icon(isMuted()?'mute':'sound')
  $('sound').setAttribute('aria-label',$('sound').title=isMuted()?'Turn on sound':'Mute sound')
}
renderSound()
$('sound').onclick=()=>{
  unlock();mute(!isMuted());renderSound();sound('bot')
}
function resetInputs(){
  keys.clear();pad.id=drag.id=null
  pad.x=pad.y=0
  $('stick').style.transform=''
}
function showDialog(title,content,back=resume){
  resetInputs()
  dialogBack=back
  const d=$('modal'),panel=$('panel')
  panel.innerHTML='<h2 id="panelTitle">'+title+'</h2>'+content
  if(back){
    const close=uiButton('',back,'close','circle close')
    close.setAttribute('aria-label','Close')
    panel.prepend(close)
  }
  if(!d.open)d.showModal()
  d.scrollTop=0
}
function addButton(...args){$('panel').append(uiButton(...args))}
function resume(){
  $('modal').close()
  if(screen==='play')document.activeElement?.blur()
  resetInputs();lastTime=performance.now()
  if(screen==='play')loop()
}
$('modal').addEventListener('cancel',e=>{e.preventDefault();dialogBack?.()})
$('modal').addEventListener('click',e=>{
  if(e.target===$('modal'))dialogBack?.()
})
function instructions(back=resume){
  const move=touch?'Thumbstick':'WASD / Arrows'
  const control=(ico,what,k)=>'<div class="control"><b>'+icon(ico)+what+'</b><kbd>'+k+'</kbd></div>'
  showDialog('How to Play',
    '<p>Adventure has 12 chapters. Follow the arrow, recover three gears and reach the summit. In Free Play you can roam the valley, build a rover and travel anywhere.</p>'+
    control('compass','Move',move)+
    control('jump','Jump over logs',touch?'Jump':'Space')+
    control('wave','Wave to make friends',touch?'Wave':'Z')+
    control('bolt','Pulse nearby shades',touch?'Pulse':'X')+
    control('light','Flashlight',touch?'Light':'F')+
    control('build','Build with kits',touch?'Wrench':'B')+
    control('rover','Ride or pack a rover',touch?'Drive':'V')+
    control('book','Map and journal',touch?'Book':'M')+
    control('pause','Pause',touch?'Pause':'Esc')+
    '<p class="guide-copy">Drag the view to look around.'+(touch?'':' You can also turn with Q and E.')+' Pulse beside a computer to start a puzzle or a crate to find a kit. Rest or pick a flower to recharge. You can always walk.</p>',back)
  addButton('Got it',back,'check','pill gold')
  if(screen==='home')addButton('Meet the Crew',()=>begin('cast'),'heart','sub')
}
function pause(){
  if(!game||film||game.victory)return
  game.persist()
  showDialog('Trail Break','<div class="tag">'+(game.free?'Free Play':'Adventure')+'  ·  '+game.place+'</div>')
  addButton('Resume',resume,'play','pill gold')
  addButton('Trail Journal',()=>journal(pause),'book')
  addButton('How to Play',()=>instructions(pause),'gamepad')
  addButton(isMuted()?'Turn On Sound':'Mute Sound',()=>{$('sound').click();pause()},isMuted()?'mute':'sound')
  addButton('Save & Exit',home,'home')
  addButton('Replay intro',()=>startFilm(true),'reset','sub')
  addButton('Meet the Crew',()=>enterCast(),'heart','sub')
  if(!game.free)addButton('New Adventure',restart,'','sub')
}
function restart(){
  showDialog('New Adventure','<p>Start again in the meadow? This replaces the saved Adventure on this device. Free Play stays as it is.</p>',pause)
  addButton('Keep My Save',pause,'book','pill gold')
  addButton('Start Over',()=>{
    game=new Adventure('adventure',stage,ui,true)
    game.persist()
    ui.notice('');ui.prompt('')
    startFilm()
  },'reset')
}
function workshop(){
  if(!game||game.victory)return
  const p=game.data
  showDialog('Build', '<div class="tag">'+game.kits+' build kit'+(game.kits===1?'':'s')+' available</div>'+
    '<p class="guide-copy">Use Pulse near a flagged crate to collect a kit. Choose a project to build beside you.</p><div id="plans"></div><div id="issue" role="status"></div>')
  const designs=[
    ['solar','Solar charger','Recharges your battery when you’re nearby.','bolt'],
    ['tent','Trail tent','Restore hearts and fast-travel here from the map.','home'],
    ['tower','Pulse tower','Increases your reach within 92 feet.','light']
  ]
  if(game.free)designs.unshift(['rover',p.rover?(p.driving?'Pack rover':'Drive rover'):'Trail rover','Explore at speed. Pack it to walk again.','rover'])
  for(const [id,label,info,ico] of designs){
    const cost=id==='rover'?(p.rover?0:2):1
    const b=uiButton('',()=>{
      if(!cost&&cave(p.s)){text('issue','Leave the cave to drive the rover.');return}
      if(!cost)game.ride()
      else if(!game.build(id)){text('issue','Find open ground away from water, buildings, caves and the summit.');return}
      resume()
    },ico,'plan')
    b.disabled=game.kits<cost
    b.insertAdjacentHTML('beforeend','<span>'+label+'<small>'+info+'</small></span><b>'+(cost?cost+' kit'+(cost===1?'':'s'):icon('check'))+'</b>')
    $('plans').append(b)
  }
  const near=p.builds.findIndex(b=>Math.hypot(p.x-b.x,p.s-b.s)<9)
  if(near!==-1)addButton('Pack nearby building',()=>{
    p.builds.splice(near,1);game.persist();workshop()
  },'reset','sub')
  addButton('Back',resume,'','pill gold')
}
function valleyMap(g){
  const p=g.data
  const x=v=>200+v*.604,y=s=>82-s*.496
  const path=Array.from({length:69},(_,i)=>{const a=-340+i*10;return x(a)+','+y(river(a))}).join(' ')
  let cells='<rect width="400" height="260" fill="#dae49c"/>'
  // Woodland belts and the two roads orient visitors on the same coordinate
  // grid used for steering, crate pickups and the water collision checks.
  for(let i=0;i<61;i++){
    const u=(i*79)%405,v=i%3===0?15+(i*61)%24:i%3===1?218+(i*7)%39:30+i*3
    const a=i%3===2?(i%2===0?18:380)+11*Math.sin(i):u
    cells+='<path transform="translate('+a+','+v+')" fill="#75a565" d="M-7 0 0-19 7 0Z"/>'
  }
  cells+='<path d="M130 30V223M53 203H347M10 105Q90 138 200 109T390 108" stroke="#fff4c4" fill="none" stroke-width="6"/>'
  cells+='<polyline points="'+path+'" stroke="#64b6bd" fill="none" stroke-width="10"/>'
  cells+='<rect x="125" y="'+(y(river(-116))-8)+'" width="10" height="17" fill="#b8512f" stroke="#552c19"/>'
  g.crates.forEach((c,i)=>{
    if(!p.caches.includes(i)&&c.s<125)cells+='<rect x="'+(x(c.x)-3.4)+'" y="'+(y(c.s)-3.4)+'" width="7" height="7" rx="1" fill="#ffb91f" stroke="#88591c" stroke-width="1.5"/>'
  })
  for(const t of p.builds)if(t.s<125)cells+='<circle cx="'+x(t.x)+'" cy="'+y(t.s)+'" r="4" fill="#174733"/>'
  places.forEach((t,i)=>{
    cells+='<g class="map-stop" data-place="'+i+'" role="button" tabindex="0" aria-label="Visit '+t.name+'" transform="translate('+x(t.x)+','+y(t.s)+')"><circle r="10.5" fill="#fff6d7" stroke="#19412f" stroke-width="2"/><text y="5" fill="#173c2c" text-anchor="middle" font-size="15">'+(i+1)+'</text></g>'
  })
  if(p.s<135)cells+='<path pointer-events="none" transform="translate('+x(p.x)+','+y(p.s)+') rotate('+(-g.yaw*180/Math.PI)+')" d="M0-11 8 9 0 6-8 9Z" stroke="#732a20" stroke-width="1.8" fill="#ff7254"/>'
  return '<svg class="map" viewBox="0 0 400 260" aria-label="Valley map with supply crates and the covered bridge">'+cells+'</svg>'
}
function trailMap(back){
  const g=game,p=g.data
  const high=clamp(p.highest/finish)
  const xy=i=>[52+i*25,150-i*9.7+Math.sin(i*1.61)*14]
  const trail=Array.from({length:13},(_,i)=>xy(i).join(',')).join(' ')
  const map='<svg viewBox="0 0 400 189" class="map" aria-label="Trail to Camel’s Hump">'+
    '<rect width="400" height="189" fill="#ffebae"/><circle cx="326" cy="43" r="34" fill="#ffbd27"/>'+
    '<path fill="#90af77" d="M0 110 54 70 105 96 142 50 182 65 219 40 240 54 302 26 324 30 347 15 366 23 400 4V190H0Z"/>'+
    '<path fill="#477961" d="M0 80Q62 130 100 108T191 98L268 73 336 64 400 37V190H0Z"/>'+
    '<path fill="#245442" d="M0 120Q39 138 87 133T248 104L282 107 336 87 400 79V190H0Z"/>'+
    '<path stroke="#77cfce" stroke-width="6" fill="none" d="M0 176C63 145 52 189 130 159S230 180 253 172"/>'+
    '<polyline fill="none" stroke="#fff4d4" stroke-width="3" stroke-linecap="round" stroke-dasharray="3 5" points="'+trail+'"/>'+
    Array.from({length:13},(_,i)=>{
      const [x,y]=xy(i),visited=i===12?p.won:zones[i].s<=p.highest
      return '<circle cx="'+x+'" cy="'+y+'" r="'+(i===zone(p.s).i?9:6)+'" fill="'+(i===zone(p.s).i?'#fd785b':visited?'#ffcf3d':'#fff7d9')+'" stroke="#183929" stroke-width="2.5"/>'
    }).join('')+'<text x="15" y="26" fill="#163c2c">Camel’s Hump</text><text x="19" y="130" fill="#fff4cc">Huntington</text></svg>'
  showDialog('Trail Map',(g.free&&p.s<130?valleyMap(g):map)+'<div class="tag">'+g.place+' · '+(p.won?'Summit reached':Math.floor(high*100)+'% climbed')+'</div>'+
    '<p class="guide-copy">'+(g.free&&p.s<130?'Gold squares mark supply crates. Tap a destination to travel.':g.free?'Pick a place to explore.':'Travel back to any chapter you’ve reached.')+'</p>'+
    (g.free?'<h3>Huntington Valley</h3><div id="valley"></div>':'')+
    '<h3>Mountain trail</h3><div id="travel"></div><div id="myTents"></div>',back)
  if(g.free)for(const [i,z] of places.entries())$('valley').append(uiButton((i+1)+'. '+z.name,()=>{g.travel(z.s,z.x);resume()},'pin','travel'))
  for(const pin of document.querySelectorAll('.map-stop')){
    const visit=()=>{const t=places[+pin.dataset.place];g.travel(t.s,t.x);resume()}
    pin.onclick=visit
    pin.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();visit()}}
  }
  for(const z of zones){
    const b=uiButton(z.name,()=>{g.travel(z.s);resume()},'pin','travel')
    b.disabled=!g.free&&(z.s>p.highest||z.s>g.gate)
    $('travel').append(b)
  }
  if(p.won)$('travel').append(uiButton('Summit',()=>{g.travel(finish);resume()},'mountain','travel'))
  for(const b of p.builds.filter(b=>b.type==='tent')){
    const btn=uiButton('Tent · '+(b.s<0?'Huntington Valley':zone(b.s).name),()=>{
      g.travel(b.s,b.x+(b.x>route(b.s)?-3:3));resume()
    },'home','travel')
    $('myTents').append(btn)
  }
  addButton('Back',back,'','pill gold')
}
function journal(back=resume){
  if(!game||game.victory)return
  const p=game.data
  const z=game.active?.area||zone(p.s)
  const ch=missions.filter(m=>m.area===z)
  const elapsed=Math.floor(p.seconds/60)+'m '+Math.floor(p.seconds%60)+'s'
  const row=(label,count,total)=>'<div class="control"><span>'+label+'</span><b>'+(count>=total?icon('check'):count+' / '+total)+'</b></div>'
  showDialog('Trail Journal',
    '<div class="tag">'+game.place+'  ·  '+Math.round(1683+2400*clamp(Math.max(0,p.s)/(finish-2))).toLocaleString('en-US')+' ft · '+elapsed+'</div>'+
    '<div id="atlas"></div>'+
    (!game.free&&!p.won?'<h3>Chapter '+(z.i+1)+' · '+z.title+'</h3><p class="guide-copy">'+z.story+'</p>'+
    ch.map(m=>row(m.title,m.targets.filter(t=>p.done.includes(t.key)).length,m.targets.length)).join(''):'')+
    '<h3>Trail record</h3>'+row('Mountain objectives',missions.filter(m=>finished(p,m)).length,missions.length)+row('Find supply crates',p.caches.length,game.crates.length)+
    row('Recover the sun gears',p.gears.length,3)+
    row('Collect pink flowers for an extra heart',p.blooms.length,6)+
    row('Clear four shades to recharge',p.defeated.length,4)+
    row('Make six mountain friends',p.friends.length,friends.length)+
    '<h3>Light the lanterns</h3><p class="guide-copy">Use Pulse beside all three trail lanterns to earn another heart.</p>'+
    lanterns.map((l,i)=>'<div class="control">'+l.name+'<b>'+(p.lanterns.includes(i)?icon('check'):l.hint)+'</b></div>').join('')+
    '<h3>Hiking buddies</h3><p class="guide-copy">Wave nearby to make a friend. Choose a buddy to follow you. All their skills stay with you.</p><div id="buddies"></div>',back)
  $('atlas').append(uiButton('Map & Travel',()=>trailMap(()=>journal(back)),'compass','pill gold'))
  friends.forEach((a,i)=>{
    const met=game.has(i),active=p.companion===i
    const b=uiButton('',()=>{
      game.follow(active?-1:i);game.persist();sound(a.kind);journal(back)
    },active?'heart':met?'check':'wave','buddy'+(active?' chosen':''))
    b.disabled=!met
    b.insertAdjacentHTML('beforeend','<span>'+a.name+'<small>'+(met?a.skill:game.free?dens[i].name:zone(a.s).name)+'</small></span>')
    b.setAttribute('aria-pressed',active)
    $('buddies').append(b)
  })
  addButton('Back',back,'','pill gold')
}
function win(){
  const p=game.data
  showDialog('Summit reached!',
    '<div class="tag">Camel’s Hump  ·  4,083 ft</div><div class="award">'+icon('mountain')+'</div>'+
    '<p class="guide-copy">'+(game.free?'You made it to the top of Vermont’s Camel’s Hump!':'The beacon shines again. From the Huntington valley to the highest ledge, your friends can see its light.')+'</p>'+
    '<div class="tag">'+p.friends.length+' friends &nbsp; · &nbsp; '+p.blooms.length+'/'+flowers.length+' flowers &nbsp; · &nbsp; '+p.defeated.length+' shades</div>',null)
  addButton('Keep Exploring',resume,'compass','pill gold')
  addButton('Main Menu',home,'home')
}
let statusKey=''
const labels=[...$('labels').children]
const distance=(a,b)=>Math.hypot(a.s-b.s,a.x-b.x)
function waypoints(g){
  const p=g.data,nearest=(options)=>options.reduce((a,b)=>!a||distance(p,a)>distance(p,b)?b:a,null)
  const near=nearest(g.crates.filter((_,i)=>!p.caches.includes(i)))
  const pool=[[g.target(),g.active?.puzzle?'Puzzle':({chick:'Chick',gear:'Sun gear',sap:'Amber',nut:'Acorn',ring:'Hoop',gem:'Crystal',battle:'Shade',scout:'Scout'}[g.active?.type]||'Summit')],[near,'Crate']]
  if(g.free&&p.s<130){
    const place=nearest(places.filter(t=>distance(p,t)>22))
    pool[2]=[place,place?.name]
    if(!pool[0][0])pool[0]=[{s:0,x:0},'Trailhead']
  }
  const used=[]
  for(let i=0;i<labels.length;i++){
    const b=labels[i],[t,label]=pool[i]||[]
    let xy=t&&g.stage.project(t,4.9+distance(p,t)*.058)
    if(i===1&&!xy&&t&&g.free&&distance(p,t)<153){
      const theta=Math.atan2(t.x-p.x,t.s-p.s)+g.yaw
      xy=[Math.sin(theta)>0?innerWidth-78:78,innerHeight*.43]
    }
    if(!t||!xy||distance(p,t)<7.5||distance(p,t)>165||used.some(([x,y])=>Math.abs(x-xy[0])<129&&Math.abs(y-xy[1])<33)||xy[1]<(innerWidth<851&&innerHeight>560?150:Math.min(98,innerHeight*.2))){
      b.hidden=true;continue
    }
    used.push(xy)
    const msg=label+' · '+Math.round(distance(p,t)*3.281)+' ft'
    if(b.textContent!==msg)b.textContent=msg
    b.hidden=false
    b.style.transform='translate('+Math.round(clamp(xy[0],75,innerWidth-75))+'px,'+Math.round(xy[1])+'px) translate(-50%,-50%)'
  }
}
const ui={
  touch,win,puzzle:m=>puzzle(game,m,showDialog,resume),notice:v=>text('notice',v),prompt:v=>text('prompt',v),
  refresh(g){
    const p=g.data,l=g.place,goal=g.goal()
    const target=g.aim()
    waypoints(g)
    const percent=Math.ceil(p.charge)
    text('percent','Battery '+percent+'%')
    text('range',g.running?Math.round(g.range*(p.driving?1.471:1)*p.charge/100)+' ft':'Rest to recharge')
    $('charge').style.width=percent+'%'
    $('charge').className=percent<=20?'low':''
    $('ride').hidden=!p.rover||!!cave(p.s)
    $('ride').lastChild.textContent=p.driving?'Pack':'Drive'
    const needle=$('compass')
    if(needle&&target){
      const angle=Math.atan2(target.x-p.x,target.s-p.s)+g.yaw
      needle.style.transform='rotate('+angle+'rad)'
    }
    const boss=g.boss
    const k=[g.free,boss?.hp,p.gears.length,p.blooms.length,p.hearts,p.light,l,goal,g.max].join()
    if(statusKey===k)return
    statusKey=k
    $('act-light').classList.toggle('lit',p.light)
    $('act-light').setAttribute('aria-pressed',p.light)
    let hearts=''
    for(let i=0;i<g.max;i++)hearts+='<span class="'+(i>=p.hearts?'spent':'')+'">'+icon('heart')+'</span>'
    $('vitals').innerHTML='<div class="bar life" aria-label="'+p.hearts+' of '+g.max+' hearts">'+hearts+'</div><div class="bar counts"><span>'+icon('gear')+p.gears.length+'/3</span><span>'+icon('flower')+p.blooms.length+'</span></div>'
    $('goal').innerHTML=(target?'<span id="compass" aria-hidden="true">'+icon('needle')+'</span>':'')+'<div><strong>'+(g.free?l:(zone(p.s).i+1)+' / 12 · '+l)+'</strong><small>'+(boss?'Crowned shade · '+boss.hp+' hits left':goal)+'</small></div>'
  }
}
function home(){
  if(game)game.persist()
  game=null;film=null
  cancelAnimationFrame(frame)
  resetInputs();$('modal').close()
  $('home').hidden=false
  $('tools').classList.remove('playing')
  $('pause').hidden=$('hud').hidden=$('movie').hidden=true
  $('adventure').querySelector('span').textContent=hasTrailProgress()?'Continue Adventure':'Start Adventure'
  screen='home'
}
function hasTrailProgress(){
  const p=load('adventure')
  return p&&(p.x||p.s||p.highest||p.friends.length||p.blooms.length||p.gears.length)
}
const cast=[{name:'Trail Bot',kind:'wave',skill:'Camel’s Hump Coders'},...friends,{name:'Static Shade',kind:'shadow',skill:'Watch out for those spikes!'}]
let castTime=0,castIndex=0,castAngle=0
function enterCast(){
  $('modal').close()
  screen='cast'
  $('tools').classList.remove('playing')
  $('hud').hidden=$('pause').hidden=true
  $('cast').hidden=false
  resetInputs();chooseActor(0)
  lastTime=performance.now()
  loop()
}
function chooseActor(i){
  castIndex=(i+cast.length)%cast.length
  castTime=0;castAngle=-.29
  const a=cast[castIndex]
  text('name',a.name)
  text('description',a.skill+' · Drag to rotate')
  sound(a.kind)
}
$('next').onclick=()=>{unlock();chooseActor(castIndex+1)}
$('prev').onclick=()=>{unlock();chooseActor(castIndex-1)}
$('leave').onclick=()=>{
  stage.showActor(-1)
  $('cast').hidden=true
  if(location.hash==='#crew')history.replaceState(null,'',location.pathname+location.search)
  if(!game)home()
  else{
    screen='play';$('tools').classList.add('playing')
    $('pause').hidden=$('hud').hidden=false
    game.update(.001,{x:0,up:0,turn:0})
    pause()
  }
}
function startFilm(replay=false){
  screen='film';$('modal').close()
  $('tools').classList.remove('playing')
  $('movie').hidden=false
  $('pause').hidden=$('hud').hidden=true
  film=new Story(game,$('caption'))
  if(replay)film.a=new Adventure('adventure',stage,ui,true)
  lastTime=performance.now()
  loop()
}
function play(){
  screen='play'
  for(const m of stage.items)m.scale.setScalar(1)
  film=null;statusKey=''
  $('tools').classList.add('playing')
  $('movie').hidden=true
  $('hud').hidden=$('pause').hidden=false
  document.activeElement?.blur()
  resetInputs()
  if(game.data.legacy){
    game.data.legacy=false
    game.alert('New trail! Your friends and side rewards carried over.',4)
  }else if(game.free&&game.data.seconds<2)game.alert('Explore the valley. Pulse a crate for rover parts!',4)
  game.persist();lastTime=performance.now()
  loop()
}
async function begin(mode,fresh=false){
  if(screen!=='home')return
  if(mode!=='cast'){unlock();sound('start')}
  screen='loading';$('modal').close();$('loading').hidden=false
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
  try{
    if(!stage){
      const {createStage}=await import('./stage.js')
      stage=await createStage($('game'))
    }
    if(mode==='cast'){
      $('home').hidden=true
      enterCast()
      return
    }
    const first=fresh||!hasTrailProgress()
    game=new Adventure(mode,stage,ui,fresh)
    $('home').hidden=true
    ui.notice('');ui.prompt('')
    if(mode==='adventure'&&first)startFilm()
    else play()
  }catch(e){
    console.error(e);home()
    showDialog('Trail unavailable','<p>Couldn’t load the 3D forest. Check that WebGL 2 and hardware acceleration are available, then try again.</p>')
    addButton('Try again',()=>begin(mode,fresh),'reset','pill gold')
  }finally{$('loading').hidden=true}
}
function loop(){
  cancelAnimationFrame(frame)
  if($('modal').open||screen==='home'||document.hidden)return
  const now=performance.now(),dt=clamp((now-lastTime)/1000,.001,.067)
  lastTime=now
  if(screen==='cast'){
    stage.showActor(castIndex,castTime+=dt,dt,castAngle)
  }else if(film){
    score('intro')
    if(film.play(dt)){play();return}
  }else if(screen==='play'){
    const pressed=(...options)=>Number(options.some(k=>keys.has(k)))
    const input={x:pressed('ArrowRight','KeyD')-pressed('ArrowLeft','KeyA')+pad.x,
      up:pressed('ArrowUp','KeyW')-pressed('ArrowDown','KeyS')-pad.y,
      turn:pressed('KeyQ')-pressed('KeyE')}
    if(keys.has('KeyX')){game.action('pulse');if($('modal').open)return}
    game.update(dt,input)
    score(cave(game.data.s)>.5?'cave':'trail')
  }
  frame=requestAnimationFrame(loop)
}
$('instructions').onclick=()=>{unlock();sound('tap');instructions()}
$('adventure').onclick=()=>begin('adventure')
$('free').onclick=()=>begin('free')
$('pause').onclick=pause
$('guide').onclick=()=>journal()
$('craft').onclick=workshop
$('ride').onclick=()=>game.ride()
$('skip').onclick=()=>{if(film)play()}
actions.forEach(([name,label,key])=>{
  let b=uiButton(label,()=>{},name==='pulse'?'bolt':name,'action')
  b.id='act-'+name
  b.onclick=e=>{if(e.detail===0)game.action(name)}
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();game.action(name)})
  b.insertAdjacentHTML('beforeend','<kbd>'+key+'</kbd>')
  $('actions').append(b)
})
function joystick(e){
  const r=$('pad').getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
  const distance=Math.max(r.width*.324,Math.hypot(x,y))
  pad.x=x/distance;pad.y=y/distance
  $('stick').style.transform='translate('+pad.x*r.width*.279+'px,'+pad.y*r.height*.279+'px)'
}
$('pad').onpointerdown=e=>{
  e.preventDefault();$('pad').setPointerCapture(e.pointerId);pad.id=e.pointerId;joystick(e)
}
$('pad').onpointermove=e=>{if(e.pointerId===pad.id)joystick(e)}
$('pad').onlostpointercapture=e=>{
  if(pad.id!==e.pointerId)return
  pad.x=pad.y=0;pad.id=null;$('stick').style.transform=''
}
$('game').onpointerdown=e=>{
  if(screen!=='play'&&screen!=='cast')return
  $('game').setPointerCapture(e.pointerId)
  drag.id=e.pointerId;drag.x=e.clientX;drag.y=e.clientY
}
$('game').onpointermove=e=>{
  if(screen==='cast'&&e.pointerId===drag.id){
    castAngle+=(e.clientX-drag.x)*.016;drag.x=e.clientX
    return
  }
  if(e.pointerId!==drag.id||!game)return
  game.yaw-=(e.clientX-drag.x)*.006
  game.tilt=clamp(game.tilt+(e.clientY-drag.y)*.017,-1.74,4.14)
  drag.x=e.clientX;drag.y=e.clientY
}
$('game').onlostpointercapture=()=>drag.id=null
addEventListener('keydown',e=>{
  if($('modal').open||e.altKey||e.metaKey||e.ctrlKey)return
  if(screen==='cast'){
    if(e.code==='Escape')$('leave').click()
    if(e.code==='ArrowRight')$('next').click()
    if(e.code==='ArrowLeft')$('prev').click()
    return
  }
  if(film&&['Escape','Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)play();return}
  if(screen!=='play')return
  if(e.code==='Space'&&document.activeElement?.matches('button:focus-visible'))return
  e.preventDefault()
  if(e.repeat)return
  keys.add(e.code)
  const id={Space:'jump',KeyZ:'wave',KeyR:'wave',KeyF:'light',KeyX:'pulse'}[e.code]
  if(id)game.action(id)
  if(e.code==='Escape'||e.code==='KeyP')pause()
  if(e.code==='KeyM')journal()
  if(e.code==='KeyB')workshop()
  if(e.code==='KeyV')game.ride()
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',resetInputs)
addEventListener('pagehide',()=>{if(screen==='play')game.persist()})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
    resetInputs();suspend(true);cancelAnimationFrame(frame)
    if(screen==='play'&&!$('modal').open)pause()
  }else{
    suspend(false);lastTime=performance.now()
    if(film||screen==='play'||screen==='cast')loop()
  }
})
home()
if(location.hash==='#crew')begin('cast')
