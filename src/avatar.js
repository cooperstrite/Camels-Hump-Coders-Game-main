import {T,group,paint,put} from './paint.js'

// The SolidCraft conversion produces one tightly packed primitive per joint.
// Keep this reader limited to that small, checked GLB subset.
export async function loadAvatar(parent) {
  const response=await fetch(new URL('../assets/trail-bot.glb',import.meta.url))
  const buffer=await response.arrayBuffer()
  const data=new DataView(buffer)
  if(data.getUint32(0,true)!==0x46546c67)throw new Error('Invalid TrailBot mesh')
  const size=data.getUint32(12,true)
  const gltf=JSON.parse(new TextDecoder().decode(new Uint8Array(buffer,20,size)))
  const array=(id,type)=>{
    const block=gltf.bufferViews[gltf.accessors[id].bufferView]
    return new type(buffer,28+size+block.byteOffset,block.byteLength/type.BYTES_PER_ELEMENT)
  }
  const root=group(parent),rig={root}
  const nodes=gltf.nodes.map(({name,mesh,translation})=>{
    const pivot=rig[name]=new T.Group()
    pivot.position.fromArray(translation)
    const {attributes,indices}=gltf.meshes[mesh].primitives[0]
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.BufferAttribute(array(attributes.POSITION,Float32Array),3))
    geo.setAttribute('normal',new T.BufferAttribute(array(attributes.NORMAL,Float32Array),3))
    const linear=array(attributes.COLOR_0,Uint8Array),colors=new Float32Array(linear.length/4*3)
    const srgb=new T.Color()
    for(let i=0;i<linear.length;i+=4){
      srgb.setRGB(linear[i]/255,linear[i+1]/255,linear[i+2]/255)
      srgb.convertLinearToSRGB().toArray(colors,i/4*3)
    }
    geo.setAttribute('color',new T.BufferAttribute(colors,3))
    geo.setIndex(new T.BufferAttribute(array(indices,Uint16Array),1))
    const eyes=name==='Eyes'
    put(pivot,new T.Mesh(geo,paint(eyes?'PAINT FLAT GLOW':name==='Mark'?'PAINT FLAT':'PAINT ENAMEL')))
    if(!eyes&&name!=='Mark')put(pivot,new T.Mesh(geo,paint('OUTLINE FINE')))
    return pivot
  })
  gltf.nodes.forEach(({children=[]},i)=>children.forEach(j=>nodes[i].add(nodes[j])))
  root.add(nodes[0])
  return rig
}
