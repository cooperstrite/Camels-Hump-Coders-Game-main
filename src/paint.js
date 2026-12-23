import * as T from '../vendor/three.module.min.js'
import {RoundedBoxGeometry} from '../vendor/RoundedBoxGeometry.js'

export {T}
export const pi=Math.PI, tau=2*pi
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
export const lerp=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,x){let t=clamp((x-a)/(b-a));return t*t*(3-2*t)}
export function rng(seed){
  return ()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
}
const random=rng(73826)
export const rand=(min=0,max=1)=>lerp(min,max,random())
export const pick=list=>list[Math.floor(random()*list.length)]
export const rgb=color=>[(color>>16&255)/255,(color>>8&255)/255,(color&255)/255]
export const ink=0x17352b, cream=0xffedb4, gold=0xffbd21
export const world={
  time:{value:0}, night:{value:0}, lamp:{value:0}, eye:{value:new T.Vector3()}, beam:{value:new T.Vector3()},
  sunset:{value:0}, storm:{value:0}, line:{value:1}, farFog:{value:75}, washMap:{value:null}
}

// Inked silhouettes, three bands of warm light, cross-hatched shade and paper tooth.
// Colors here are artist-selected display values, including vertex paint and ink.
const vertex=`
  uniform float time,line;
  uniform vec3 eye;
  varying vec3 p,n,c;
  varying vec2 st;
  void main(){
    st=uv;
    #ifdef PAINT
      c=color;
    #else
      c=vec3(1.);
    #endif
    mat4 model=modelMatrix;
    #ifdef USE_INSTANCING
      model*=instanceMatrix;
      #ifdef USE_INSTANCING_COLOR
        c*=instanceColor;
      #endif
    #endif
    p=(model*vec4(position,1.)).xyz;
    #ifdef VEG
      vec3 origin=model[3].xyz;
      vec2 lineToRobot=eye.xz-cameraPosition.xz;
      vec2 fromCamera=origin.xz-cameraPosition.xz;
      float dist=length(fromCamera);
      bool skip=dist>90.;
      #ifdef TREE
        float along=dot(fromCamera,lineToRobot)/max(.001,dot(lineToRobot,lineToRobot));
        float clearance=length(fromCamera-lineToRobot*clamp(along,0.,1.));
        skip=skip||dist<2.||along<1.06&&clearance<length(model[0].xyz)*.48+.77;
      #else
        skip=dist>40.;
      #endif
      if(skip){gl_Position=vec4(2.,2.,2.,1.);return;}
    #endif
    n=normalize(mat3(model)*normal);
    #ifdef WIND
      p.x+=st.y*st.y*(sin(time*1.6+p.x*.65+p.z*.6)*.045+.013);
    #endif
    #ifdef OUTLINE
      #ifdef FINE
        p+=n*(.005+min(.026,.00125*distance(p,cameraPosition)))*line;
      #else
        p+=n*(.009+min(.033,.00165*distance(p,cameraPosition)))*line;
      #endif
    #endif
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`
const fragment=`
  varying vec3 p,n,c;
  varying vec2 st;
  uniform float time,night,lamp,farFog,sunset,storm;
  uniform vec3 eye,beam;
  uniform sampler2D art,washMap;
  float noise(vec2 coord){
    vec3 a=fract(vec3(coord.xyx)*vec3(.1071,.103,.0973));
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  void main(){
    vec3 col=c;
    float alpha=1.;
    #ifdef DRAWING
      vec4 texel=texture2D(art,st);
      if(texel.a<.38) discard;
      col*=texel.rgb;
    #endif
    float d=distance(p,cameraPosition);
    #ifdef WALL
      if(distance(eye,cameraPosition)>3.1&&distance(eye,p)<distance(eye,cameraPosition)&&distance(cameraPosition,p)<distance(eye,cameraPosition)&&length(cross(p-eye,normalize(cameraPosition-eye)))<2.4)discard;
    #endif
    vec3 N=normalize(n);
    float light=dot(N,normalize(vec3(-.5,.82,.36)));
    float dust=noise(floor(gl_FragCoord.xy));
    float shade=light+(dust-.5)*.045;
    float lit=smoothstep(-.18,-.12,shade)*.38+smoothstep(.21,.26,shade)*.40+smoothstep(.66,.71,shade)*.22;
    #ifdef OUTLINE
      col=vec3(.046,.145,.118);
    #elif defined(ENAMEL) || defined(FUR)
      vec3 V=normalize(cameraPosition-p);
      vec3 L=normalize(vec3(-.52,.72,.52));
      float u=dot(N,L);
      float bounce=smoothstep(-.95,.86,u)*.65+smoothstep(-.04,.19,u)*.24+smoothstep(.44,.69,u)*.11;
      float fresnel=pow(1.-max(0.,dot(N,V)),2.);
      float rim=max(0.,-.72*N.x+.69*N.y);
      float hatch=1.-smoothstep(.02,.22,abs(fract((gl_FragCoord.x*.67+gl_FragCoord.y)*.22)-.5));
      col*=mix(vec3(.619,.656,.57),vec3(1.096,1.025,.965),bounce);
      col+=vec3(.058,.037,.008)*max(0.,-N.y);
      col-=hatch*vec3(.141,.149,.091)*(1.-smoothstep(-.36,.2,u));
      col+=vec3(.59,.46,.216)*fresnel*rim;
      #ifdef ENAMEL
        float spec=pow(max(0.,dot(N,normalize(L+V))),48.);
        col+=vec3(1.,.963,.75)*(.24*spec+.21*smoothstep(.54,.71,spec));
        col+=vec3(.106,.101,.066)*smoothstep(.35,.95,reflect(-V,N).y);
      #endif
    #elif !defined(FLAT)
      float hatch=smoothstep(.38,.48,fract((gl_FragCoord.x+gl_FragCoord.y*.78)*.19))*(1.-smoothstep(.48,.62,fract((gl_FragCoord.x+gl_FragCoord.y*.78)*.19)));
      col*=mix(vec3(.55,.66,.63),vec3(1.075,1.02,.94),lit);
      col-=vec3(hatch*(1.-lit)*.08);
      float rim=smoothstep(.68,.96,1.-dot(N,normalize(cameraPosition-p)))*max(0.,-N.x+.3*N.y);
      col+=vec3(.22,.16,.059)*rim;
    #endif
    #ifdef WATER
      float a=sin(p.x*2.+p.z*22.+time*3.)+.45*sin(p.x*4.4-p.z*9.+time*2.);
      col+=smoothstep(1.23,1.34,a)*.29+sin(p.z*10.+p.x*.5+time)*.045;
    #endif
    #ifdef GROUND
      vec3 wash=texture2D(washMap,vec2((p.x+48.)/96.,(2158.+p.z)/2206.)).rgb;
      col*=wash;
    #endif
    #ifdef FLOOR
      float lines=smoothstep(.74,.98,cos(gl_FragCoord.y*1.43+gl_FragCoord.x*.65));
      col-=vec3(.136,.123,.082)*lines*(1.-smoothstep(.1,.77,light));
      float stroke=noise(floor(vec2(p.x*3.+p.z*3.,p.z*12.)));
      col+=(stroke-.5)*.052;
    #endif
    float fog=smoothstep(12.,farFog,d);
    vec3 haze=mix(vec3(.56,.751,.701),vec3(.806,.838,.693),smoothstep(42.,70.,d));
    float depth=(1.-smoothstep(32.,60.,d))*smoothstep(836.,848.,-p.z)*(1.-smoothstep(1060.,1072.,-p.z));
    if(depth>0.&&night<1.){
      #ifndef GLOW
        col=mix(col,col*vec3(.21,.28,.39),depth*(1.-night));
      #endif
      haze=mix(haze,vec3(.15,.254,.36),depth*(1.-night));
    }
    #ifndef GLOW
      col*=mix(vec3(1.),vec3(1.12,.889,.768),sunset);
      col*=mix(vec3(1.),vec3(.64,.77,.91),storm);
    #endif
    haze=mix(haze,vec3(1.,.744,.553),sunset*.83);
    haze=mix(haze,vec3(.461,.58,.67),storm);
    if(night>.001){
      vec3 dir=p-eye;
      float r=length(dir);
      float glow=clamp(lamp*(smoothstep(.81,.93,dot(normalize(dir),beam))*(1.-smoothstep(6.,16.,r))+.6*(1.-smoothstep(1.,4.9,r))),0.,1.);
      #ifdef ENAMEL
        glow=min(glow,.52);
      #endif
      #ifdef GLOW
        glow=1.;
      #endif
      vec3 dark=col*vec3(.17,.24,.38)+vec3(.025,.03,.076);
      dark+=vec3(.15,.16,.17)*clamp(1.-r*.21,0.,1.);
      col=mix(col,mix(dark,col*vec3(1.18,1.07,.76)+vec3(.09,.058,.022),glow),night);
      fog=mix(fog,smoothstep(6.,20.,d),night);
      haze=mix(haze,vec3(.046,.081,.16),night);
    }
    #ifdef SHADOW
      alpha=.44*(1.-smoothstep(.13,.5,distance(st,vec2(.5))))*(1.-fog);
      col=vec3(.025,.094,.08);
    #endif
    col=mix(col,haze,fog);
    gl_FragColor=vec4(col+(dust-.5)*.042,alpha);
  }`
const materials=new Map()
export function paint(flags='PAINT',texture=null){
  const key=flags+(texture?.uuid||'')
  if(!materials.has(key)){
    const defines={}
    for(const flag of flags.split(' '))defines[flag]=1
    const mat=new T.ShaderMaterial({
      uniforms:{...world,art:{value:texture}},defines,vertexShader:vertex,fragmentShader:fragment,
      vertexColors:!!defines.PAINT,side:defines.OUTLINE?T.BackSide:defines.BOTH?T.DoubleSide:T.FrontSide,
      transparent:!!defines.SHADOW, depthWrite:!defines.SHADOW
    })
    materials.set(key,mat)
  }
  return materials.get(key)
}
export function canvasTexture(w,h,draw){
  let cv=document.createElement('canvas')
  cv.width=w;cv.height=h
  draw(cv.getContext('2d'),w,h)
  const t=new T.CanvasTexture(cv);t.anisotropy=4
  return t
}
export function put(parent,obj,x=0,y=0,z=0){
  obj.position.set(x,y,z);parent.add(obj);return obj
}
export function group(p,...args){return put(p,new T.Group(),...args)}
const geoCache=new Map()
export function geom(k,make){
  if(!geoCache.has(k))geoCache.set(k,make())
  return geoCache.get(k)
}
export const plane=()=>geom('card',()=>new T.PlaneGeometry())
export function card(p,mat,x,y,z,w,h){
  const mesh=put(p,new T.Mesh(plane(),mat),x,y,z)
  mesh.scale.set(w,h,1);return mesh
}
export function shade(p,r){
  const o=card(p,paint('SHADOW'),0,.032,0,r*2,r*1.6)
  o.rotation.x=-pi/2
  return o
}
export function buildGeo(pos,norm,colors,uv,indices){
  const geo=new T.BufferGeometry()
  const attr=(name,data,count=3)=>geo.setAttribute(name,new T.Float32BufferAttribute(data,count))
  attr('position',pos)
  if(uv)attr('uv',uv,2)
  if(indices)geo.setIndex(indices)
  if(norm)attr('normal',norm)
  else geo.computeVertexNormals()
  if(colors)attr('color',colors)
  return geo
}

// Bake the solids of each rigid limb into one indexed, vertex-painted mesh.
const transform=new T.Matrix4(), normalMatrix=new T.Matrix3(), turn=new T.Quaternion()
const v=new T.Vector3(), sc=new T.Vector3(), rot=new T.Euler()
export class Shapes{
  constructor(){this.pos=[];this.norm=[];this.colors=[];this.idx=[]}
  add(geo,col,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
    const {position,normal}=geo.attributes, start=this.pos.length/3
    transform.compose(v.set(x,y,z),turn.setFromEuler(rot.set(rx,ry,rz)),sc.set(w,h,d))
    normalMatrix.getNormalMatrix(transform)
    const [r,g,b]=rgb(col)
    for(let i=0;i<position.count;i++){
      v.fromBufferAttribute(position,i).applyMatrix4(transform)
      this.pos.push(v.x,v.y,v.z)
      v.fromBufferAttribute(normal,i).applyMatrix3(normalMatrix).normalize()
      this.norm.push(v.x,v.y,v.z)
      this.colors.push(r,g,b)
    }
    if(geo.index){for(const i of geo.index.array)this.idx.push(i+start)}
    else for(let i=0;i<position.count;i++)this.idx.push(i+start)
    return this
  }
  box(col,x,y,z,w,h,d,r=0,...rotate){
    if(!r)return this.add(geom('cube',()=>new T.BoxGeometry()),col,x,y,z,w,h,d,...rotate)
    return this.add(geom([w,h,d,r].join(),()=>new RoundedBoxGeometry(w,h,d,r>.09?3:1,r)),col,x,y,z,1,1,1,...rotate)
  }
  ball(col,x,y,z,a,b=a,c=a,rx=0,ry=0,rz=0){
    return this.add(geom('ball',()=>new T.SphereGeometry(1,24,16)),col,x,y,z,a,b,c,rx,ry,rz)
  }
  tube(col,x,y,z,r,h,rx=0,rz=0,rTop=r){
    const k=+(rTop/r).toFixed(3)
    return this.add(geom('tube'+k,()=>new T.CylinderGeometry(k,1,1,32)),col,x,y,z,r,h,r,rx,0,rz)
  }
  rock(col,x,y,z,w,h,d,ry=0,rx=0,rz=0){
    return this.add(geom('rock',()=>new T.DodecahedronGeometry(1,0)),col,x,y,z,w,h,d,rx,ry,rz)
  }
  cone(col,x,y,z,r,h,rx=0,rz=0){
    return this.add(geom('point',()=>new T.ConeGeometry(1,1,24)),col,x,y,z,r,h,r,rx,0,rz)
  }
  draw(parent,outline=true,flags='PAINT'){
    const geo=buildGeo(this.pos,this.norm,this.colors,null,this.idx)
    const o=put(parent,new T.Mesh(geo,paint(flags)))
    if(outline) o.add(new T.Mesh(geo,paint('OUTLINE')))
    return o
  }
}
