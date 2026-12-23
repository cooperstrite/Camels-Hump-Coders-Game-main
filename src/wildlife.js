import {Shapes,group,tau,pi,rgb,ink,buildGeo,clamp,paint} from './paint.js'

const sides=[-1,1],milk=0xffedc8,dark=0x432923,rose=0xfba373

// Cubic cross sections for soft character silhouettes. Each row gives
// height, width radius, depth radius, forward displacement and lateral bend.
// Joining the last column to the first keeps the normals smooth at the seam.
function sculpt(shape,profile,color,at=[0,0,0],angle=[0,0,0],n=32,slices=24){
  const p=[],index=[],start=shape.colors.length
  const get=i=>profile[clamp(i,0,profile.length-1)]
  for(let i=0;i<=slices;i++){
    const u=i/slices,k=u*(profile.length-1),q=Math.floor(k),t=k-q
    const [y,rx,rz,z,x]=[0,1,2,3,4].map(j=>{
      const a=get(q-1)[j]||0,b=get(q)[j]||0,c=get(q+1)[j]||0,d=get(q+2)[j]||0
      return b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(3*b-3*c+d-a)))
    })
    for(let j=0;j<n;j++){
      const az=j*tau/n,s=Math.sin(az),v=Math.cos(az)
      const px=x+s*Math.max(.0001,rx),pz=z+v*Math.max(.0001,rz)
      p.push(px,y,pz)
      if(i){
        const a=(i-1)*n+j,b=(i-1)*n+(j+1)%n
        index.push(a,b,a+n,b,b+n,a+n)
      }
    }
  }
  const geo=buildGeo(p,null,null,null,index)
  shape.add(geo,0,...at,1,1,1,...angle)
  for(let i=0;i<p.length;i+=3){
    const col=typeof color==='function'?color(p[i],p[i+1],p[i+2],Math.floor(i/(n*3))/slices,(i/3%n)*tau/n):color
    const cc=rgb(col)
    for(let j=0;j<3;j++)shape.colors[start+i+j]=cc[j]
  }
}
function coat(s,parent,outline=true){
  const m=s.draw(parent,false,'PAINT FUR')
  if(outline){
    const edge=m.clone()
    edge.material=inkMaterial
    m.add(edge)
  }
}
const inkMaterial=paint('OUTLINE FINE')
export function animal(parent,kind){
  const root=group(parent),body=group(root),head=group(body),tail=group(body),feet=[],ears=[]
  const deer=kind==='deer',bunny=kind==='rabbit',fox=kind==='fox',hog=kind==='hedgehog'
  const fur=fox?0xe36822:deer?0xb97439:bunny?0xead3b7:0xd69b69
  const level=deer?.801:hog?.357:fox?.580:.409
  root.scale.setScalar(deer?1.28:bunny?.87:hog?.831:.96)
  const shape=new Shapes()
  if(hog){
    shape.ball(0x704332,0,.1,-.067,.469,.471,.568)
    for(let j=0;j<5;j++)for(let i=-3;i<=3;i++){
      const ang=i*.451+.07*(j%2)
      const z=-.493+j*.19
      const len=1-z*z*1.25
      sculpt(shape,[[-.16,.026,.034],[0,.15,.177],[.096,.096,.108,-.046],[.209,0,0,-.159]],(x,y)=>y>.129?0xb67b47:0x864b32,
        [Math.sin(ang)*.381*len,Math.cos(ang)*.392*len+.118,z],[-.18,0,-ang],12,8)
    }
  }else{
    const height=deer?.742:bunny?.386:.563
    sculpt(shape,[[-.286,.021,.04],[-.245,.183,.296],[-.116,.321,.501],
      [.11,.34,.544],[.262,.301,.426,.049],[.402,.241,.259,.207],
      [height,.205,.21,.319],[height+.122,.001,.001,.36]],
      (x,y,z,u,az)=>{
        if(z>.344+Math.abs(x)*.58-.053*Math.sin(az*12)*Math.sin(az*6)||y<-.228)return milk
        if(y>.08&&z<.18&&deer&&Math.pow(Math.sin(az*12),2)+Math.pow(Math.cos(y*21+az*2),2)<.79)return 0xffdf9c
        return fur
      },[0,0,0],[0,0,0],deer?84:38,deer?54:29)
    if(fox)for(let i=0;i<5;i++){
      const q=i-2
      sculpt(shape,[[-.185,0,0,.015],[-.098,.065,.077],[.094,.104,.113],[.194,0,0,-.07]],milk,
        [q*.067,.105+Math.abs(q)*.016,.486-.012*q*q],[-.31,0,q*.187],14,10)
    }
  }
  coat(shape,body)
  for(const i of sides)for(const j of sides){
    const f=group(body,.172*i,-.043,j*(hog?.198:.262));feet.push(f)
    const s=new Shapes(),l=level-.043,w=deer?.083:hog?.091:.103
    sculpt(s,[[-l+.03,.012,.014,.048],[-l*.838,w*.847,w*.911,.027],[-l*.55,w*.866,w*.941,-.021*j],
        [-l*.28,w*1.16,w*1.21],[-.012,w*1.39,w*1.33],[.172,0,0]],(x,y)=>y<-l*.623&&fox?dark:fur,
        [0,0,0],[0,0,0],18,14)
    s.ball(fox||deer?dark:milk,0,-l+.073,.073,w*1.17,.079,w*1.53)
    if(bunny&&j===-1)s.ball(fur,.019*i,-.068,-.023,.168,.223,.211)
    coat(s,f)
  }
  tail.position.set(0,.093,-.349)
  const brush=new Shapes()
  if(fox){
    sculpt(brush,[[0,.098,.11],[.16,.186,.152,-.038,.014],[.451,.232,.242,-.014,.056],
      [.747,.227,.202,.089,.071],[.929,.161,.144,.175,.052],[1.07,.081,.074,.28,.024],[1.154,0,0,.393,.003]],
      (x,y,z,u,a)=>y>.76+.063*Math.cos(7*a)?milk:fur,[0,0,0],[-pi/2,0,0],28,28)
  }else brush.ball(milk,0,.101,-.152,.137,deer?.196:.146,.139,-.62)
  coat(brush,tail)
  head.position.set(0,deer?.769:hog?.141:bunny?.399:.532,fox?.413:.421)
  const face=new Shapes(),muzzle=fox?.17:deer?.105:hog?.118:.021
  // Ears and cheeks are part of the silhouette even when looking down.
  sculpt(face,[[-.282,0,0,.056],[-.242,.195,.216,.071],[-.157,.323,.287,.064+muzzle*.32],
    [-.061,.384,.337,.033+muzzle*.23],[.071,.358,.337,.001],[.192,.31,.303,-.028],
    [.276,.218,.223,-.019],[.339,0,0]],(x,y,z,u,a)=>{
      if(y<-.165||y<-.075+Math.abs(x)*.255+.032*Math.cos(a*10)&&z>.131)return milk
      return fur
    },[0,0,0],[0,0,0],44,28)
  const snout=.316+muzzle
  face.ball(milk,0,-.093,.307,.168,.111,.07+muzzle)
  face.ball(ink,0,-.055,snout+.054,bunny?.04:.061,bunny?.031:.047,.043)
  face.ball(0xfff0c3,-.014,-.032,snout+.088,.008)
  const eyes=group(head,0,.047,0)
  for(const i of sides){
    const eye=new Shapes()
    eye.ball(0x201b19,.183*i,0,.301,.052,.069,.033,0,.406*i)
    eye.ball(0xffffed,.177*i,.022,.333,.016)
    eye.ball(0xe99238,.194*i,-.033,.325,.011,.006,.009)
    coat(eye,eyes,false)
    face.ball(0xffae80,.262*i,-.038,.278,.051,.019,.021,0,.489*i)
    if(fox){
      // Tufts break up the cheek outline and soften the transition to the bib.
      for(const k of [0,1,2]){
        sculpt(face,[[0,.013,.014],[.119,.095,.11],[.202,.052,.083],[.299,0,0,-.064]],
          k===0?fur:milk,[.136*i,-.042-.053*k,.19],[0,0,-i*(1.342+k*.212)],16,12)
      }
    }
    const ear=group(head,.19*i,.185,-.047)
    ears.push(ear)
    const f=new Shapes()
    if(fox){
      sculpt(f,[[-.108,0,0],[0,.175,.129],[.136,.147,.11,-.002,.035*i],[.279,.085,.07,.002,.076*i],[.428,0,0,.012,.132*i]],
        (x,y,z,u,a)=>Math.cos(a)>.58&&y>.045&&y<.369?(Math.cos(a)>.808?0xffb983:milk):y>.26?dark:fur)
    }else if(hog){
      f.ball(fur,.064*i,.044,.013,.098,.099,.059)
      f.ball(rose,.064*i,.045,.058,.057,.061,.026)
    }else{
      const h=bunny?.784:.46,w=bunny?.122:.152
      sculpt(f,[[-.125,.024,.011],[0,w*.79,.079],[h*.33,w,.093],[h*.7,w*.94,.081],[h*.935,w*.5,.043],[h,0,0]],
        (x,y,z,u,a)=>Math.cos(a)>.61&&y>.025&&y<h*.907?rose:fur,
        [0,0,0],[0,0,0],22,17)
    }
    coat(f,ear)
  }
  coat(face,head)
  function pose(time,run,excited=0,sitting=false){
    const phase=time*(bunny?9:10.2),breath=Math.sin(time*2.82)
    body.position.y=level+breath*.014+Math.abs(Math.sin(phase))*(bunny?.21:.058)*run+excited*.217
    body.rotation.z=Math.cos(time*3.17)*.023
    head.rotation.y=.145*Math.sin(time*1.716)
    head.rotation.x=(.08+.127*breath)*(1-run)-excited*.33
    head.rotation.z=excited*.194+.035*breath
    eyes.scale.y=clamp(Math.abs((time+2.04)%5.61-2.12)*16,.089,1)
    ears.forEach((e,i)=>e.rotation.set(.052+.061*breath,0,(i?-1:1)*((deer?.911:bunny?.214:.044)+.094*Math.pow(Math.max(0,Math.sin(time*4.55+i)),7))))
    tail.rotation.y=Math.sin(time*4.38)*.388
    tail.rotation.x=.141+Math.cos(time*2.79)*.141
    feet.forEach((f,i)=>f.rotation.x=Math.sin(phase+(i===1||i===2?pi:0))*run*.58)
    if(sitting&&fox){
      body.position.y-=.185;body.rotation.x=-.326
      head.rotation.x=-.239+breath*.063
      tail.rotation.x=-.036;tail.rotation.y=-2.23+.102*breath
      for(let i=0;i<4;i++)feet[i].rotation.x=i%2===0?-1.29:.265
    }
  }
  return {root,body,pose}
}
