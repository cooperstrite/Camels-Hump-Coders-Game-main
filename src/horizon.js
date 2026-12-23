import {T,put,buildGeo,world,lerp,clamp,smooth} from './paint.js'

// A moving, east-facing view across the actual Huntington height field.
// The regional grid has ~110 m spacing, the summit inset ~27 m.
export async function horizon(){
  const terrain=new T.Scene()
  const heights=new Int16Array(await (await fetch(new URL('../assets/huntington.bin',import.meta.url))).arrayBuffer())
  const cam=new T.PerspectiveCamera(48,1,.1,1600)
  const uniforms={...world}
  const sky=new T.Mesh(new T.SphereGeometry(1200,28,20),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms,
    vertexShader:`varying vec3 dir;
      void main(){dir=position;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);}`,
    fragmentShader:`
    varying vec3 dir;
    uniform float time,night,sunset,storm;
    float hash(vec2 v){vec3 a=fract(vec3(v.xyx)*vec3(.103,.099,.119));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float noise(vec2 p){
      vec2 q=fract(p);q=q*q*(3.-2.*q);p=floor(p);
      return mix(mix(hash(p),hash(p+vec2(1,0)),q.x),mix(hash(p+vec2(0,1)),hash(p+vec2(1)),q.x),q.y);
    }
    void main(){
      vec3 v=normalize(dir);
      float paper=hash(floor(gl_FragCoord.xy));
      vec3 col=mix(vec3(1.,.915,.715),vec3(.27,.71,.819),smoothstep(.08,.67,v.y));
      vec2 p=v.xz/max(.03,v.y)*vec2(1.3,3.)+vec2(.015*time,0.);
      float a=.60*noise(p)+.26*noise(p*2.6)+.1*noise(p*7.)+.039*noise(p*21.)+.016*paper;
      col=mix(col,vec3(1.,.945,.813),smoothstep(.57,.65,a)*smoothstep(.035,.19,v.y)*.94);
      col+=vec3(.076,.05,.011)*smoothstep(.65,.68,a)*smoothstep(.055,.18,v.y);
      // Painted atmospheric bands beyond the surveyed terrain.
      for(int layer=0;layer<4;layer++){
        float i=float(layer),k=3.5+i*1.87;
        float edge=-.064-i*.037+.056*noise(v.xz*k+i)+.019*noise(v.xz*18.+i)+.007*noise(v.xz*40.);
        col=mix(col,mix(vec3(.71,.801,.72),vec3(.399,.651,.636),i/3.),1.-smoothstep(edge-.005,edge+.001,v.y));
      }
      float sun=length(v-normalize(vec3(.017,.262,-1.)));
      col+=vec3(.32,.147,.029)*exp(-sun*6.);
      col=mix(vec3(1.,.819,.222),col,smoothstep(.091,.094,sun));
      col=mix(col,col*vec3(1.1,.921,.79)+vec3(.106,.052,.031),sunset);
      col=mix(col,col*vec3(.43,.54,.66)+vec3(.069,.091,.123),storm);
      gl_FragColor=vec4(mix(col,vec3(.046,.081,.16),night)+(paper-.5)*.045,1.);
    }`
  }))
  sky.renderOrder=-2
  sky.frustumCulled=false
  terrain.add(sky)
  const material=new T.ShaderMaterial({
    uniforms,side:T.DoubleSide,
    vertexShader:`
      varying vec3 pt,N;
      void main(){pt=position;N=normal;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec3 pt,N;uniform float night,sunset,storm;
      float hash(vec2 v){vec3 a=fract(vec3(v.xyx)*vec3(.103,.099,.119));a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
      void main(){
        float dist=length(cameraPosition-pt);
        float grain=hash(floor(gl_FragCoord.xy));
        float scruff=hash(floor(vec2(pt.x+pt.z,pt.z-pt.x)*1.84));
        float flecks=hash(floor(vec2(pt.x+pt.z,pt.y*3.)*.81));
        vec3 n=normalize(N);if(n.y<0.)n=-n;
        float slope=dot(n,normalize(vec3(-.76,.66,.067)))+.103*(scruff+grain+flecks-1.5);
        float wash=clamp(.37+pt.y*.0045,0.,1.);
        vec3 dark=mix(vec3(.1,.32,.25),vec3(.09,.255,.225),wash);
        vec3 light=mix(vec3(.73,.764,.32),vec3(.419,.568,.342),wash);
        float lightness=.26*smoothstep(-.28,.19,slope)+.43*smoothstep(.33,.41,slope)+.3*smoothstep(.67,.76,slope);
        vec3 col=mix(dark,light,lightness)+.044*(scruff+flecks-1.);
        col=mix(col,vec3(.78,.749,.516),smoothstep(52.,78.,pt.y)*(1.-smoothstep(.6,.95,n.y))*(.37+.57*flecks));
        float hatch=smoothstep(.77,.96,cos(gl_FragCoord.y*1.19+gl_FragCoord.x*.44));
      col-=vec3(.074,.08,.035)*hatch*(1.-lightness);
      float mist=smoothstep(22.,487.,dist);
        col=mix(col,vec3(.42,.69,.688),mist*.85);
        col=mix(col,vec3(.91,.908,.733),smoothstep(290.,685.,dist)*.8);
        col=mix(col,vec3(.046,.081,.16),night);
        col=mix(col,col*vec3(1.1,.921,.79)+vec3(.106,.052,.031),sunset);
      col=mix(col,col*vec3(.43,.54,.66)+vec3(.069,.091,.123),storm);
      gl_FragColor=vec4(col+(grain-.5)*.066,1.);
      }`
  })
  function grid(w,h,start,dx,dy,scale){
    const pos=[],idx=[]
    for(let y=0;y<h;y++){
      for(let x=0;x<w;x++){
        const i=y*w+x, east=dx+x*scale,south=dy+y*scale
        pos.push((south-96.25)*3.84,(heights[start+i]-220)*.078,(129.75-east)*3.84)
        if(x&&y){
          if(!start&&east>=101&&east<=144&&south>=78&&south<=106)continue
          idx.push(i-1-w,i-1,i,i-1-w,i,i-w)
        }
      }
    }
    put(terrain,new T.Mesh(buildGeo(pos,null,null,null,idx),material))
  }
  grid(209,177,0,0,0,1)
  grid(183,128,209*177,99,76,.25)
  return (renderer,camera,progress)=>{
    if(world.night.value>.995){
      renderer.setClearColor(0x0c1529)
      renderer.clear()
      return
    }
    const t=smooth(0,2110,progress)
    cam.fov=camera.fov;cam.aspect=camera.aspect;cam.updateProjectionMatrix()
    cam.quaternion.copy(camera.quaternion)
    // Raise the viewpoint over the west slope and onto the exposed peak.
    cam.position.set(lerp(-15,0,t),lerp(18,83,t)+Math.sin(Math.PI*t)*8,lerp(229,1,t))
    renderer.render(terrain,cam)
    renderer.clearDepth()
  }
}
