import {T,pi,tau,canvasTexture,rand,pick,paint,plane,put,rng} from './paint.js'

// Draw in ink and overlapping washes. The little cutouts become detail on
// crossed foliage planes spread through the 3D woods and meadow.
function brush(c,seed){
  const r=rng(seed), range=(a,b)=>a+r()*(b-a), any=list=>list[Math.floor(r()*list.length)]
  function line(x,y,bx,by,ex,ey,color,width){
    c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(bx,by,ex,ey)
    c.lineWidth=width;c.strokeStyle=color;c.stroke()
  }
  function leaf(x,y,l,w,a,color,stroke){
    c.beginPath();c.ellipse(x,y,w,l,a,0,tau)
    c.fillStyle=color;c.fill()
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1.4;c.stroke()}
  }
  function tri(x,y,u,v,a,b,col){
    c.fillStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineTo(a,b);c.fill()
  }
  return {r,range,any,line,leaf,tri}
}
function spruce(seed){
  return canvasTexture(384,768,c=>{
    const {r,range,any,line,tri}=brush(c,seed)
    tri(180,768,204,768,190,12,'#423320')
    tri(182,768,190,768,190,38,'#936438')
    const palette=seed===41?['#12392d','#194735','#275b3b','#478144','#81a549']:['#123734','#174237','#21543c','#307052','#789c55']
    for(let k=22;k>=0;k--){
      let y=k*26+23
      for(let j=0;j<6;j++){
        let side=(j%2?1:-1),width=(14+156*Math.pow(k/22,.78))*range(.61,1.09)
        let x=192+side*width, h=y+range(26,86)
        let l=j===0?1:0
        line(192,y,x-side*6,h+9,x,h,palette[l],7)
        for(let i=0;i<34;i++){
          const u=i/34, a=192+side*width*u, b=y+(h-y)*u+8*Math.sin(pi*u)
          const color=any([0,0,1,1,2])+l
          const s=range(14,34)*(1-.44*u)
          tri(a,b-5,a+side*range(5,23),b+s,a-side*19,b+6,palette[color])
          tri(a,b+6,a-side*8,b+4,a+side*range(8,28),b-s*.32,palette[color])
          if(r()>.37)line(a,b,a+side*6,b-4,a+side*range(10,31),b-range(-11,14),palette[Math.min(4,color+1)],range(1,4))
        }
      }
    }
    tri(181,92,195,1,202,100,palette[2])
  })
}
function maple(seed){
  return canvasTexture(512,600,c=>{
    const {r,range,any,line,leaf,tri}=brush(c,seed)
    tri(239,600,270,600,255,111,'#533621')
    tri(245,600,254,600,255,236,'#976337')
    for(let i=0;i<12;i++)line(255,range(366,504),256,385,range(63,450),range(100,320),'#503526',range(5,16))
    const greens=seed===83?['#633c24','#8c4821','#c66323','#ef8f2d','#ffbf39','#ffdb6a']:['#164337','#265632','#3b7739','#729934','#a8bb41','#d6d859']
    for(let i=0;i<64;i++){
      const a=range(0,tau),d=Math.sqrt(r()),x=256+Math.cos(a)*d*169,y=220+Math.sin(a)*d*145
      const tone=Math.floor((470-y-x*.29)/141+1.35)
      leaf(x,y,67,69,.4,greens[0])
      for(let k=0;k<85;k++){
        const a=range(0,tau),u=range(0,69),px=x+Math.cos(a)*u,py=y+Math.sin(a)*u
        const j=Math.max(0,Math.min(5,Math.floor(tone+(y-py)*.024+range(-1,1.34))))
        leaf(px,py,range(9,26),range(6,13),a,greens[j])
      }
      for(let k=0;k<30;k++)leaf(x+range(-70,56),y+range(-71,18),range(3,10),range(2,5),.65,any(greens.slice(2)))
    }
  })
}
function sprout(seed,flowers){
  return canvasTexture(256,256,c=>{
    const {r,range,any,line,leaf,tri}=brush(c,seed)
    const colors=['#345826','#63812d','#93a92f','#b6c03c','#587732','#d0ce48']
    for(let i=0;i<62;i++){
      let x=range(29,223), h=range(30,flowers?119:223), bend=range(-53,53)
      c.beginPath();c.moveTo(x,256);c.quadraticCurveTo(x,256-h*.67,x+bend,256-h);c.quadraticCurveTo(x+13,256-h*.5,x+9,256)
      c.fillStyle=any(colors);c.fill()
    }
    for(let i=0;i<flowers;i++){
      const x=range(32,224), y=range(31,158), size=range(12,25)
      line(126,263,x,y+49,x,y,'#26472b',4)
      for(let j=0;j<5;j++){
        let side=j%2?1:-1
        const u=.11*j+.22
        leaf(x+(126-x)*u*u+side*12,y+(258-y)*u,21,6,side*.85,any(colors),'#37592c')
      }
      const petal=seed===29?'#fff7c9':seed===47?'#ff8723':'#ffc526'
      for(let k=0;k<10;k++){
        const t=k*.628
        leaf(x+Math.sin(t)*size*.59,y+Math.cos(t)*size*.48,size*.49,size*.187,-t,petal,'#a4691c')
      }
      leaf(x,y,size*.285,size*.33,0,seed===29?'#ffbb29':'#55361b','#41371e')
      leaf(x-2,y-3,1.73,3,.35,'#ffd032')
    }
  })
}
export function plants(){
  const sheets=[spruce(41),spruce(16),maple(81),maple(83),sprout(16,0),sprout(8,5),sprout(29,6),sprout(47,3)]
  return parent=>{
    const batches=new Map()
    function add(type,x,y,z,w,h,yaw=0,brightness=1){
      const tag=type+'-'+Math.floor(z/32)+'-'+Math.floor((x+48)/96)
      if(!batches.has(tag))batches.set(tag,{type,items:[]})
      batches.get(tag).items.push({x,y,z,w,h,yaw,brightness})
    }
    return {
      tree(x,y,z,h,broad=false,orange=false){
        let type=broad?(orange?3:2):pick([0,1])
        const a=rand(-.51,.51),b=rand(.78,1.16)
        for(let j=0;j<3;j++)add(type,x,y-.23,z,h*(broad?.81:rand(.43,.61)),h,a+j*pi/3,b)
      },
      grass(x,y,z,h,flowers=false){
        const k=flowers?pick([5,5,5,5,6,6,7]):4
        const a=rand(-.54,.54)
        add(k,x,y-.05,z,h*1.12,h,a,rand(.84,1.12))
        if(h>.38)add(k,x,y-.05,z,h*1.12,h,a+pi*.5,.95)
      },
      finish(){
        const tmp=new T.Object3D(),color=new T.Color()
        for(const {type,items} of batches.values()){
          const mesh=new T.InstancedMesh(plane(),paint('DRAWING FLAT BOTH WIND VEG'+(type<4?' TREE':''),sheets[type]),items.length)
          items.forEach(({x,y,z,w,h,yaw,brightness},i)=>{
            tmp.position.set(x,y+h*.5,z);tmp.rotation.y=yaw;tmp.scale.set(w,h,1);tmp.updateMatrix()
            mesh.setMatrixAt(i,tmp.matrix)
            mesh.setColorAt(i,color.setScalar(brightness))
          })
          parent.add(mesh)
        }
      }
    }
  }
}
