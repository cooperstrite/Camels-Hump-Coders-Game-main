import {sound} from './sound.js'
import {icon} from './icons.js'

// Every terminal uses real controls, has a visible solution aid and remembers
// partial work. Wire masks use four bits, starting north and going clockwise.
const paths=[
 [3,[0,1,4,5,8]],
 [3,[6,3,0,1,4,7,8,5,2]],
 [4,[4,5,1,2,6,10,9,13,14,15]],
 [4,[12,8,9,5,4,0,1,2,6,10,11,7,3]],
 [5,[10,15,20,21,16,17,12,7,6,1,2,3,8,13,18,23,24,19,14]]
]
export const rot=mask=>((mask*2)&15)|(mask>>3)
export function board(level){
  const [n,path]=paths[level],delta=[-n,1,n,-1]
  const goal=Array.from({length:n*n},(_,i)=>{
    const j=path.indexOf(i)
    if(j<0)return i%2?3:5
    const from=j?delta.indexOf(path[j-1]-i):3
    const to=j===path.length-1?1:delta.indexOf(path[j+1]-i)
    return (1<<from)|(1<<to)
  })
  return {n,path,goal,tiles:goal.map((mask,i)=>i%3===1?rot(rot(mask)):rot(mask))}
}
export function powered(n,path,tiles){
  const start=path[0],end=path.at(-1),live=new Set()
  let pos=start,edge=3
  while(!live.has(pos)&&tiles[pos]&(1<<edge)){
    live.add(pos)
    const dir=Math.log2(tiles[pos]^(1<<edge))
    if(dir===1&&pos===end)return {live,won:true}
    if((dir===1&&pos%n===n-1)||(dir===3&&pos%n===0))break
    edge=(dir+2)%4
    pos+=[-n,1,n,-1][dir]
  }
  return {live,won:false}
}
export const mazes=[
 ['..F','.#.','S#.'],
 ['..#F','.#..','...#','S#..'],
 ['S#...','.#.#.','...#.','##.#.','...#F'],
 ['...#F','.#.#.','S#...','..##.','#....'],
 ['S#...#','.#.#..','...##.','#.#...','..#.#.','###F#.']
]
export function step(grid,i,d){
  const n=grid.length,x=i%n+[0,1,0,-1][d],y=Math.floor(i/n)+[-1,0,1,0][d]
  return x<0||x>=n||y<0||y>=n||grid[y][x]==='#'?-1:x+n*y
}
export function directions(grid,start){
  const queue=[[start,[]]],seen=new Set([start])
  for(const [i,p] of queue){
    if(i===grid.join('').indexOf('F'))return p
    for(let d=0;d<4;d++){
      const j=step(grid,i,d)
      if(j>=0&&!seen.has(j)){queue.push([j,[...p,d]]);seen.add(j)}
    }
  }
}
export const tune=[ [0,1,2,0], [1,2,0,3,2], [3,1,0,2,1,3], [1,3,0,3,1,2,0], [2,0,3,1,2,0,1,3] ]
const arrows=['↑','→','↓','←'],symbols=['flower','heart','mountain','gear']
export function puzzle(game,m,show,resume){
  const p=game.data,level=m.level,state=p.puzzles[m.id]??={}
  const el=id=>document.getElementById(id)
  const copy={
    wire:'Turn the pieces to carry power from the lightning bolt on the left to the gear on the right.',
    code:'Plan a path for the rover to the flag. Pick arrows in order, then press Run. Avoid rocks.',
    echo:'Watch and listen. Tap the same shapes in order. Each round adds another note.'
  }
  show(m.title,'<div class="tag">'+({wire:'Power grid',echo:'Trail chimes',code:'Rover lab'}[m.type])+'  ·  '+(level+1)+' / 5</div><p class="guide-copy">'+copy[m.type]+'</p><div id="board"></div><div id="tip" role="status"></div><div id="commands"></div>',()=>{game.persist();resume()})
  const grid=el('board'),tip=el('tip'),buttons=el('commands')
  const active=()=>grid.isConnected&&el('modal').open
  const later=(fn,ms)=>setTimeout(()=>{if(active())fn()},ms)
  const finish=()=>{
    if(!active())return
    game.complete(m.targets[0])
    delete p.puzzles[m.id]
    game.persist()
    resume()
  }
  function key(parent,name,content,on,css=''){
    const b=document.createElement('button')
    b.className=css;b.setAttribute('aria-label',name);b.innerHTML=content;b.onclick=on;parent.append(b)
    return b
  }
  const action=(name,on,css='')=>key(buttons,name,name,on,css)
  const save=()=>game.persist()
  if(m.type==='wire'){
    const {n,path,goal,tiles}=board(level)
    const v=state.tiles??=tiles
    grid.className='wire';grid.style.setProperty('--n',n)
    function redraw(){
      const {live,won}=powered(n,path,v)
      for(let i=0;i<v.length;i++){
        const b=grid.children[i]
        b.className=(live.has(i)?'powered ':'')+(i===path[0]?'start':i===path.at(-1)?'end':'')
        b.innerHTML=[0,1,2,3].map(d=>v[i]&(1<<d)?'<span style="transform:rotate('+d*90+'deg)"></span>':'').join('')+
          (i===path[0]?icon('bolt'):i===path.at(-1)?icon('gear'):'<b></b>')
        b.setAttribute('aria-label','Tile '+(i+1)+', '+['up','right','down','left'].filter((_,d)=>v[i]&(1<<d)).join(' and ')+(live.has(i)?', on':''))
      }
      tip.textContent=won?'Power restored!':live.size?'Follow the lit wire.':'Start with the lightning bolt.'
      if(won){grid.inert=true;buttons.inert=true;sound('on');later(finish,450)}
      save()
    }
    v.forEach((_,i)=>key(grid,'','',null,'tile').onclick=()=>{sound('tap');v[i]=rot(v[i]);redraw()})
    action('Fix one tile',()=>{
      const j=path.find(i=>v[i]!==goal[i])
      if(j!==undefined){v[j]=goal[j];sound('bloom');redraw()}
    })
    redraw()
  }else if(m.type==='code'){
    const maze=mazes[level],cells=maze.join(''),n=maze.length
    const start=cells.indexOf('S'),end=cells.indexOf('F')
    const moves=state.moves??=[]
    grid.style.setProperty('--n',n)
    grid.className='rover'
    function draw(pos=start){
      grid.innerHTML=[...cells].map((c,i)=>'<span class="'+(c==='#'?'wall':i===end?'flag':'')+'">'+(i===pos?'<img alt="Rover" src="assets/bot.svg">':i===end?icon('flag'):c==='#'?icon('mountain'):'')+'</span>').join('')
      tip.textContent=moves.map(d=>arrows[d]).join(' ')||'Choose a direction'
      save()
    }
    const pad=document.createElement('div')
    pad.className='arrowpad';buttons.before(pad)
    arrows.forEach((symbol,d)=>key(pad,['Up','Right','Down','Left'][d],symbol,()=>{
      if(moves.length<24){moves.push(d);draw();sound('tap')}
    }))
    action('Undo',()=>{moves.pop();draw()})
    action('Run',()=>{
      if(!moves.length)return
      buttons.inert=pad.inert=true
      let i=0,pos=start
      function advance(){
        const next=step(maze,pos,moves[i++])
        if(next>=0){sound('step');draw(next);pos=next}
        if(pos===end){tip.textContent='Rover arrived!';sound('heart');later(finish,390);return}
        if(next<0||i>=moves.length){
          if(next<0){
            moves.splice(i-1);save();sound('hit')
            tip.textContent='Blocked! Kept the first '+moves.length+' steps.'
          }else tip.textContent='Almost! Add a few more steps.'
          buttons.inert=pad.inert=false
        }else later(advance,235)
      }
      advance()
    },'primary')
    action('Clear',()=>{moves.length=0;draw()})
    action('Next step',()=>{
      const solution=directions(maze,start)
      let i=0
      while(i<moves.length&&moves[i]===solution[i])i++
      moves.splice(i)
      if(i<solution.length)moves.push(solution[i])
      draw();sound('bloom')
    })
    draw()
  }else{
    const notes=tune[level],answer=[]
    state.round??=3
    let generation=0
    grid.className='echo';grid.style.setProperty('--n',2)
    const glow=d=>{
      const pad=grid.children[d]
      pad.classList.add('sing');sound('note'+d)
      later(()=>pad.classList.remove('sing'),385)
    }
    function replay(){
      const token=++generation
      answer.length=0
      for(const pad of grid.children)pad.classList.remove('clue')
      const hint=grid.parentNode.querySelector('.notes')
      if(hint)hint.textContent=notes.slice(0,state.round).map(x=>x+1).join(' · ')
      tip.textContent='Listen for '+state.round+' notes'
      grid.inert=true
      for(let i=0;i<state.round;i++)later(()=>{if(generation===token)glow(notes[i])},370+i*555)
      later(()=>{if(generation===token){grid.inert=false;tip.textContent='Your turn'}},370+state.round*555)
    }
    symbols.forEach((s,d)=>key(grid,s,icon(s)+'<small>'+(d+1)+'</small>',()=>{
      if(grid.inert||answer.length>=state.round)return
      if(notes[answer.length]!==d){
        sound('off');tip.textContent='Try again from note '+(answer.length+1)
        grid.children[notes[answer.length]].classList.add('clue')
        return
      }
      answer.push(d);glow(d)
      grid.children[d].classList.remove('clue')
      tip.textContent=answer.length+' of '+state.round
      if(answer.length===state.round){
        grid.inert=true
        if(state.round===notes.length){tip.textContent='Mountain song complete!';buttons.inert=true;later(finish,490)}
        else{
          answer.length=0;state.round++;save()
          tip.textContent='One more note!'
          const token=++generation
          later(()=>{if(token===generation)replay()},590)
        }
      }
    }))
    action('Replay',replay)
    action('Show notes',()=>{
      generation++;grid.inert=false
      tip.innerHTML='<b>'+notes.slice(0,state.round).map(x=>x+1).join(' · ')+'</b>'
      let hint=grid.parentNode.querySelector('.notes')
      if(!hint){hint=document.createElement('div');hint.className='notes tag';grid.before(hint)}
      hint.textContent=tip.textContent
    })
    replay()
  }
}
