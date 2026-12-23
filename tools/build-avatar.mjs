// Export models/TrailBot.sc as TrailBot.obj (with its .mtl) in SolidCraft.
// Run with Node and meshoptimizer 0.23.0. The game reads the finished GLB directly.
import {readFileSync,writeFileSync,createReadStream} from 'node:fs'
import {createInterface} from 'node:readline'
const {MeshoptSimplifier:opt}=await import(process.argv[3]||'meshoptimizer')
await opt.ready
const obj=process.argv[2]
const colors={}
let last
for(const line of readFileSync(obj.replace(/\.obj$/,'.mtl'),'utf8').split('\n')){
  if(line.startsWith('newmtl '))last=line.substring(7).trim()
  if(line.startsWith('Kd '))colors[last]=line.split(' ').slice(1).map(x=>Math.round((x<.04045?x/12.92:((+x+.055)/1.055)**2.4)*255))
}
// Global game-space pivots (millimetres). The CAD Z axis becomes up and -Y faces the camera.
const joints=[['Body',null,0,82,0],['Head','Body',0,201,0],['Eyes','Head',0,201,0],['Mark','Body',0,118,0]]
for(const sign of [-1,1]){
  const name=sign===1?'R':'L'
  joints.push(['Arm'+name,'Body',62*sign,139,0],['Elbow'+name,'Arm'+name,62*sign,103,0],
    ['Hand'+name,'Elbow'+name,62*sign,59.6,0],['Leg'+name,'Body',22.5*sign,82,0],['Knee'+name,'Leg'+name,22.5*sign,45,0])
}
const groups=Object.fromEntries(joints.map(([name,parent,...pivot])=>[name,{pivot,parent,p:[],n:[],color:[],index:[]}]))
let points=[],normals=[],startPoint=1,startNorm=1,vertices,dirs,idx,name,lookup
let before=0,after=0,total=0
function addBody(){
  if(!name)return
  const key=name.split('_')[0],g=groups[key]
  if(!g||!colors[name])throw Error('Unknown part '+name)
  const scale=opt.getScale(new Float32Array(vertices),3)
  const budget=/shell|visor|globe|plate|chassis/.test(name)?1860:/ear|jaw|boot|sleeve|pivot|shoulder|thigh|sole|hinge|knee|shin|pauldron|bezel|upper|lower|pack|battery/.test(name)?740:scale>18?388:184
  const [faces]=opt.simplifyWithAttributes(new Uint32Array(idx),new Float32Array(vertices),3,new Float32Array(dirs),3,[.026,.026,.026],null,Math.min(idx.length,budget*3),.04)
  const remap=new Map()
  for(const corner of faces){
    if(!remap.has(corner)){
      remap.set(corner,g.p.length/3)
      g.color.push(...colors[name],255)
      for(let i=0;i<3;i++){
        g.p.push((vertices[corner*3+i]-g.pivot[i])*.01)
        g.n.push(dirs[corner*3+i])
      }
    }
    g.index.push(remap.get(corner))
  }
  before+=idx.length/3
  after+=faces.length/3
  total++
}
for await(const line of createInterface({input:createReadStream(obj),crlfDelay:Infinity})){
  if(line.startsWith('o ')){
    addBody()
    name=line.substring(2).trim();vertices=[];dirs=[];idx=[];lookup=new Map()
    startPoint+=points.length;startNorm+=normals.length;points=[];normals=[]
  }else if(line.startsWith('v ')||line.startsWith('vn ')){
    const [,x,y,z]=line.split(/\s+/)
    ;(line[1]==='n'?normals:points).push([+x,+z,-y])
  }else if(line.startsWith('f ')){
    for(const token of line.trim().split(/\s+/).slice(1)){
      if(!lookup.has(token)){
        const [v,,n]=token.split('/').map(Number)
        lookup.set(token,vertices.length/3)
        vertices.push(...points[v-startPoint]);dirs.push(...normals[n-startNorm])
      }
      idx.push(lookup.get(token))
    }
  }
}
addBody()
const gltf={
  asset:{version:'2.0',generator:'SolidCraft / Summit Quest'},scene:0,scenes:[{nodes:[0]}],
  materials:[{name:'Enamel',pbrMetallicRoughness:{roughnessFactor:.47,metallicFactor:.15}}],
  meshes:[],accessors:[],bufferViews:[],nodes:[],buffers:[]
}
const blocks=[]
let offset=0
function append(data,type,componentType,fields={}){
  const count=data.length/({VEC3:3,VEC4:4,SCALAR:1}[type])
  gltf.bufferViews.push({buffer:0,byteOffset:offset,byteLength:data.byteLength,target:type==='SCALAR'?34963:34962})
  gltf.accessors.push({bufferView:gltf.bufferViews.length-1,componentType,count,type,...fields})
  blocks.push(Buffer.from(data.buffer))
  const pad=(-data.byteLength)&3
  if(pad)blocks.push(Buffer.alloc(pad))
  offset+=data.byteLength+pad
  return gltf.accessors.length-1
}
for(const [id,parent] of joints){
  const g=groups[id],p=new Float32Array(g.p)
  const min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
  p.forEach((x,i)=>{min[i%3]=Math.min(min[i%3],x);max[i%3]=Math.max(max[i%3],x)})
  const attributes={
    POSITION:append(p,'VEC3',5126,{min,max}),
    NORMAL:append(new Float32Array(g.n),'VEC3',5126),
    COLOR_0:append(new Uint8Array(g.color),'VEC4',5121,{normalized:true})
  }
  if(p.length>3*65535)throw Error('Too many vertices on '+id)
  const indices=append(new Uint16Array(g.index),'SCALAR',5123)
  const translation=g.pivot.map((v,i)=>(v-(groups[parent]?.pivot[i]||0))*.01)
  const node={name:id,mesh:gltf.meshes.length,translation}
  const children=joints.flatMap(([,p],i)=>p===id?[i]:[])
  if(children.length)node.children=children
  gltf.nodes.push(node)
  gltf.meshes.push({name:id,primitives:[{attributes,indices,material:0}]})
}
gltf.buffers.push({byteLength:offset})
const json=Buffer.from(JSON.stringify(gltf))
const padded=Buffer.concat([json,Buffer.alloc((-json.length)&3,32)])
const u32=(...vals)=>Buffer.from(new Uint32Array(vals).buffer)
const bytes=Buffer.concat([u32(0x46546c67,2,28+padded.length+offset,padded.length,0x4e4f534a),padded,u32(offset,0x004e4942),...blocks])
writeFileSync(new URL('../assets/trail-bot.glb',import.meta.url),bytes)
console.log({total,before,after,bytes:bytes.length})
