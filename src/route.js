// s is distance up the trail. Keep all world positions in the same space,
// including quest targets, props, save points and the illustrated trail map.
import {clamp,lerp,smooth} from './paint.js'

export const finish=2110
export const route=s=>s<0?0:s<20?3.2*Math.sin(s*.092)+1.8*Math.sin(s*.182):
  lerp(3.2*Math.sin(s*.092)+1.8*Math.sin(s*.182),
    9.5*Math.sin(s*.029)+5.4*Math.sin(s*.071)+2.14*Math.sin(s*.124),smooth(20,52,s))
export const cave=s=>smooth(836,848,s)*(1-smooth(1060,1072,s))
export const alpine=s=>smooth(1850,2040,s)
export const limit=s=>lerp(23,5.28,cave(s))-12*alpine(s)-4*smooth(2075,2108,s)
export const point=(s,d=0)=>({s,x:route(s)+d})
export const stream=133,streams=[stream,253,747,1148,1425]
export const crossing=s=>streams.find(v=>Math.abs(v-s)<5)
export const zones=[
  [0,'Huntington Meadow','A spark in the barn','The burst scattered the flock. Repair the barn radio and guide its tiny chicks home.'],
  [150,'Brush Brook','The silent mill','The old waterwheel has jammed. Start the mill and recover the first sun gear.'],
  [310,'Maple Hollow','The sugar harvest','Follow the amber drops to the grove. Its chimes still remember the beacon song.'],
  [488,'Burrows Trail','The treetop express','Gather a winter store and jump the golden hoops to reach a stranded delivery bot.'],
  [660,'Fern Glen','Trouble at the ford','A crowned shade drains the brook. Light up its armor to make it vulnerable.'],
  [820,'Firefly Cavern','Into the dark','Look for shards by flashlight. The blue seams lead deep under the mountain.'],
  [1040,'Crystal Falls','The second sun','Guide a little rover out of the cave and wake the waterfall to reveal a gear.'],
  [1200,'Spruce Steps','The lost patrol','Find the missing clockwork scouts and send their signal through the spruce forest.'],
  [1380,'Windy Ridge','Wings on the wind','The wind has carried away a nest of chicks. Call them back and ring the ridge bells.'],
  [1560,'Hut Clearing','A light in the storm','Restore the shelter radio and free the last sun gear from the twin guardians.'],
  [1740,'Long Trail','The final watch','Cross the last hoop course and break the storm king’s shield with your flashlight.'],
  [1920,'Alpine Garden','The summit signal','Carry the mountain song across the bare ledges. Reconnect the beacon and reach the summit.']
].map(([s,name,title,story],i)=>({s,name,title,story,i}))
export const zone=s=>zones.findLast(z=>z.s<=s)||zones[0]
export const logs=[14,87,180,236,338,399,413,509,614,687,774,805,1127,1218,1256,1310,1450,1504,1597,1677,1787,1841,1852,1904,1976]
export const lanterns=[
  {x:-8.5,s:10,name:'Meadow barn',hint:'Left of the first log'},
  {...point(165,10),name:'Brook bend',hint:'Right of the picnic benches'},
  {...point(1579,-10),name:'Spruce shelter',hint:'Left of the shelter'}
]
export const flowers=zones.flatMap(({s,i})=>[9,34,58,92,124,146].map((d,j)=>{
  const t=s+d
  return point(t,(j%2?1:-1)*(cave(t)?2.96:2+(j*3+i)%7))
})).filter(p=>!crossing(p.s))
export const caches=zones.map(({s,i})=>point(s+[72,65,119,40,115,101,82,77,112,85,66,95][i],
  [15,-16,16,-14,15,3.5,-14,17,-16,16,-14,9][i]))
export const foes=[],gears=[],missions=[],consoles=[]
function add(type,title,spots,extra={}){
  const id=missions.length
  const targets=spots.map(([s,d=0],j)=>({...point(s,d),key:id+'-'+j,id,j}))
  const area=zone(targets[0].s)
  const last=Math.max(...targets.map(t=>t.s))
  const m={id,type,title,targets,area,gate:Math.min(last+10,(zones[area.i+1]?.s??finish)-2),...extra}
  missions.push(m)
  return m
}
function consoleAt(kind,title,s,d,level){
  const m=add(kind,title,[[s,d]],{level,puzzle:true})
  consoles.push(m)
}
function battle(title,spots,hp=2){
  const m=add('battle',title,spots,{hp})
  for(const target of m.targets){
    target.index=foes.length
    foes.push({...target,guard:true,hp,boss:hp>2})
  }
}
function gear(s){
  const m=add('gear','Recover sun gear '+(gears.length+1),[[s]],{gear:gears.length})
  gears.push(m.targets[0])
}
add('chick','Wave to the lost chicks',[[29,4],[49,-9],[78,7]])
consoleAt('wire','Repair the meadow radio',106,-5,0)
add('sap','Find the mill’s amber drops',[[163,-7],[181,9],[202,-6]])
consoleAt('code','Restart the waterwheel',225,5,0)
battle('Clear the mill guards',[[268,-2],[276,3]],1)
gear(292)
add('sap','Collect maple syrup',[[327,9],[348,-12],[366,5],[387,-7]])
consoleAt('echo','Play the maple chimes',421,4,0)
add('ring','Jump through the grove hoops',[[441,0],[452,-1],[463,1],[474,0]])
add('nut','Gather the winter acorns',[[502,-5],[524,9],[539,-10],[557,6]])
add('ring','Jump the treetop course',[[573,0],[583,1.6],[593,-1.8],[604,1],[617,0]])
consoleAt('wire','Repair the delivery bot',641,-4,1)
add('scout','Wave to the brook scouts',[[677,-6],[697,10],[719,-8]])
consoleAt('code','Plot a route across the ford',737,3,1)
battle('Defeat the Brook Keeper',[[785,0]],4)
add('gem','Find the glowing crystals',[[852,2.8],[870,-3],[891,2.8],[901,-3]])
consoleAt('echo','Repeat the cave echoes',925,0,1)
battle('Clear the tunnel shades',[[946,-1],[967,1],[978,-1]])
add('gem','Light up the deep crystals',[[990,-3],[1006,3],[1025,-3]])
consoleAt('code','Guide the crystal rover',1054,0,2)
add('scout','Find the waterfall scouts',[[1085,-8],[1102,10],[1120,-9]])
consoleAt('wire','Restore the falls generator',1164,4,2)
gear(1187)
add('ring','Jump the spruce hoops',[[1220,0],[1232,1.3],[1244,0],[1257,-1],[1271,0]])
add('scout','Wave to the lost patrol',[[1288,8],[1303,-7],[1320,13],[1335,-9]])
consoleAt('echo','Send the rescue signal',1357,-3,2)
add('chick','Rescue the ridge chicks',[[1390,-9],[1412,8],[1437,-7],[1460,12]])
consoleAt('code','Steer through the gusts',1483,-6,3)
consoleAt('echo','Play the ridge bells',1533,5,3)
add('nut','Stock the mountain shelter',[[1573,8],[1595,-9],[1614,6]])
consoleAt('wire','Fix the shelter radio',1640,-5,3)
battle('Defeat the twin guardians',[[1687,-3],[1696,3]],3)
gear(1724)
add('ring','Leap along the Long Trail',[[1753,1],[1765,-1],[1778,0],[1789,0],[1803,1],[1814,-1]])
consoleAt('code','Chart the summit passage',1831,-3,4)
battle('Beat the Storm King',[[1881,0]],6)
add('gem','Reveal the sunstones',[[1938,8],[1956,-8],[1974,6],[1991,-7]])
consoleAt('echo','Sing the mountain song',2021,3,4)
consoleAt('wire','Reconnect the beacon',2070,-2,4)
export const summit=point(finish)
export const targets=missions.flatMap(m=>m.targets)
export const sentries=foes.length
for(const [s,d] of [[57,-1],[93,2],[173,1],[240,-1],[352,-2],[404,1],[515,1],[548,-1],[624,2],[709,0],[758,-1],[863,-1],[899,0],[1012,1],[1094,1],[1128,1],[1280,2],[1315,-2],[1410,1],[1456,-1],[1512,1],[1589,1],[1618,2],[1664,0],[1847,-1],[1944,2],[1984,-1],[2048,0]])foes.push({...point(s,d),hp:s>1200?2:1})
export const finished=(p,m)=>m.targets.every(t=>p.done.includes(t.key))
export const current=p=>missions.find(m=>!finished(p,m))
// A short, nested list makes the hand-painted branches affordable to sample
// for every vertex on the trail.
export const forks=[...targets,...caches,...lanterns].filter(t=>Math.abs(t.x-route(t.s))>3.8)
export function fork(t){
  if(!t.branches)t.branches=[-1,1].map(dir=>{
    const s=t.s+dir*12,x=route(s)
    return {s,x,dx:t.x-x,ds:t.s-s}
  })
  return t.branches
}
