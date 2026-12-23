// Small synthesizer. No samples or spoken dialogue.
let ctx, master, noise, nextNote=0, step=0, nextBird=0
let muted=false
try{muted=localStorage.getItem('summit-muted')==='1'}catch{}
export function isMuted(){return muted}
export function unlock(){
  if(!ctx){
    const Audio=window.AudioContext||window.webkitAudioContext
    if(!Audio)return
    ctx=new Audio()
    master=ctx.createGain()
    master.gain.value=muted?0:.49
    master.connect(ctx.destination)
    noise=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export function mute(on){
  muted=on
  try{localStorage.setItem('summit-muted',on?'1':'0')}catch{}
  if(master)master.gain.setTargetAtTime(on?0:.49,ctx.currentTime,.025)
}
export function suspend(on){
  if(ctx) (on?ctx.suspend():ctx.resume()).catch(()=>{})
}
function tone(hz,to,length,vol=.1,type='sine',delay=0,vibrato=0){
  if(!ctx||muted)return
  const t=ctx.currentTime+delay, env=ctx.createGain()
  let src,out
  if(type==='noise'){
    src=ctx.createBufferSource()
    src.buffer=noise
    out=ctx.createBiquadFilter()
    out.type='bandpass'
    out.Q.value=2
    src.connect(out)
  }else{
    src=out=ctx.createOscillator()
    src.type=type
  }
  out.frequency.setValueAtTime(hz,t)
  out.frequency.exponentialRampToValueAtTime(to,t+length*.84)
  if(vibrato){
    const mod=ctx.createOscillator(), amount=ctx.createGain()
    mod.frequency.value=14
    amount.gain.value=vibrato
    mod.connect(amount).connect(out.frequency)
    mod.start(t);mod.stop(t+length)
  }
  env.gain.setValueAtTime(.0001,t)
  env.gain.exponentialRampToValueAtTime(vol,t+Math.min(.027,length/5))
  env.gain.exponentialRampToValueAtTime(.0001,t+length)
  out.connect(env).connect(master)
  src.start(t);src.stop(t+length+.01)
}
function notes(seq,speed=.12,vol=.13){
  seq.forEach((n,i)=>tone(n,n,.46,vol,'sine',i*speed))
}
export function sound(id) {
  if(id.startsWith("note")){const f=[392,523,659,784][+id.slice(-1)];notes([f,f*2],.06,.15);return}
  switch(id){
    case 'start': notes([392,523,659,784],.09);break
    case 'bot': case 'wave':
      tone(490,840,.155,.105,'triangle')
      tone(1000,1200,.13,.102,'triangle',.11)
      tone(750,id==='wave'?1250:590,.24,.085,'sine',.23,30);break
    case 'jump':tone(240,830,.34,.16,'triangle');tone(120,620,.25,.06,'square');break
    case 'land':tone(230,80,.18,.18,'noise');break
    case 'step':tone(780,270,.13,.095,'noise');tone(410,255,.09,.036,'triangle');break
    case 'gear':notes([523,659,784,1046,1319,1568],.085);break
    case 'bloom':notes([880,1174],.07);break
    case 'heart':notes([466,587,698,932],.13);break
    case 'on':case 'off':tone(1100,350,.07,.15,'noise');tone(440,id==='on'?990:220,.2,.11,'triangle',.04);break
    case 'pulse':tone(640,60,.45,.12,'triangle');tone(2200,450,.35,.17,'noise');break
    case 'hit':tone(150,38,.35,.21,'triangle');tone(340,120,.38,.09,'square',0,45);break
    case 'shadow':tone(88,52,.8,.17,'sawtooth',0,20);tone(420,166,.85,.2,'noise');break
    case 'pop':notes([290,410,590],.05);tone(180,1000,.23,.19,'noise');break
    case 'rabbit':tone(1190,980,.15,.065,'sine',0,42);tone(1170,980,.18,.065,'sine',.18,36);break
    case 'deer':tone(430,315,.62,.12,'triangle',0,14);tone(850,640,.56,.065,'sine',.04,31);tone(560,430,.68,.1,'noise');break
    case 'hedgehog':for(let i=0;i<3;i++){tone(1200,380,.22,.13,'noise',i*.18);tone(260,130,.18,.085,'triangle',i*.18)}break
    case 'fox':for(let i=0;i<2;i++){tone(850,410,.29,.14,'triangle',i*.29,70);tone(1300,580,.28,.1,'noise',i*.29)}break
    case 'bird':for(let i=0;i<3;i++)tone(1930+i*250,2700-i*190,.22,.042,'sine',.17*i,25);break
    case 'moth':case 'pod':notes(id==='moth'?[1100,1050,1590]:[440,330,660],.065);break
    case 'win':notes([262,392,523,659,784,1046,1318,1568],.14,.18);notes([131,196,262,392],.28,.19);break
    default:tone(580,810,.125,.085,'triangle')
  }
}
export function score(mode){
  if(!ctx||muted)return
  const t=ctx.currentTime
  if(t>nextNote){
    const bar=Math.floor(step/8)%4, p=step%8
    const seq=mode==='cave'?[110,165,220,247]:[196,165,131,147]
    const root=seq[bar], chord=[2,3,4,0,5,0,4,3]
    if(!p)tone(root,root,2.9,.043,'sine')
    if(chord[p]){
      let n=root*chord[p]*(bar===1&&p===4?.95:1)
      tone(n,n,1.45,.035,'sine')
      tone(n*2,n*2,.42,.011,'triangle')
    }
    nextNote=t+(mode==='cave'?.64:.43)
    step++
  }
  if(t>nextBird&&mode!=='cave'){
    sound('bird')
    nextBird=t+7+Math.random()*15
  }
}
