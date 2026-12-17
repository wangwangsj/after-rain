// Kowloon back lane. Geometry and texture paint are seeded, shared and local.
export function makeStreet(T, scene) {
  let seed=30441
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const pi=Math.PI, V=T.Vector3, v=(x,y,z)=>new V(x,y,z)
  const group=new T.Group(); group.name='雨巷'; scene.add(group)
  function paint(w,h,draw) {
    const c=document.createElement('canvas'); c.width=w;c.height=h
    const g=c.getContext('2d'); draw(g,w,h)
    const m=new T.CanvasTexture(c)
    m.colorSpace=T.SRGBColorSpace; m.anisotropy=4
    m.wrapS=m.wrapT=T.RepeatWrapping
    return m
  }
  function dirt(g,w,h,k) {
    for(let i=0;i<2200;i++){
      g.fillStyle=rand()<.3?'#c8c19d17':'#100f0e13'
      g.fillRect(w*rand(),h*rand(),rand()*7,1+rand()*k)
    }
    const a=g.getImageData(0,0,w,h)
    for(let i=0;i<a.data.length;i+=4){
      const r=rand()*26-13
      for(let j=i;j<i+3;j++) a.data[j]+=r
    }
    g.putImageData(a,0,0)
  }
  function texture(kind){
    return paint(512,512,(g,w,h)=>{
      g.fillStyle='#343c3b';g.fillRect(0,0,w,h)
      const dx=kind===0?32:kind===1?512:64,dy=[16,10,32][kind]
      for(let y=0;y<h;y+=dy)for(let x=0;x<w;x+=dx){
        const l=[68,43,35][kind]+rand()*15
        g.fillStyle='hsl(187,5%,'+l+'%)';g.fillRect(x+1,y+1,dx-1,dy-1)
        g.fillStyle='#dde6d95c';g.fillRect(x+1,y+1,dx-2,1)
        g.fillStyle='#060a1170';g.fillRect(x,y+dy-2,dx,2)
      }
      if(kind!==2){
        const gr=g.createLinearGradient(0,0,0,512)
        gr.addColorStop(0,'#11171492');gr.addColorStop(.25,'#17171103')
        gr.addColorStop(.68,'#17171111');gr.addColorStop(1,'#171713c9')
        g.fillStyle=gr;g.fillRect(0,0,512,512)
      }
      dirt(g,w,h,kind===2?8:65)
    })
  }
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),pipe=new T.CylinderGeometry(.5,.5,1,8)
  const metal=new T.MeshPhongMaterial({specular:0x364449,shininess:24})
  const lit=new T.MeshBasicMaterial()
  const tiles=new T.MeshPhongMaterial({map:texture(0),specular:0x323634,shininess:14})
  const steel=new T.MeshPhongMaterial({map:texture(1),specular:0x505355,shininess:38})
  const batches=new Map(),obj=new T.Object3D()
  function put(shape,mat,p,w,h,d,yaw,col,tilt=0){
    if(!batches.has(mat))batches.set(mat,new Map())
    const b=batches.get(mat); if(!b.has(shape)) b.set(shape,[])
    obj.position.copy(p);obj.scale.set(w,h,d);obj.rotation.set(0,yaw,tilt,'YXZ')
    obj.updateMatrix();b.get(shape).push([obj.matrix.clone(),new T.Color(col)])
  }
  const pavement=texture(2);pavement.repeat.set(8,15)
  const wet=new T.MeshPhongMaterial({color:0x80979d,map:pavement,bumpMap:pavement,bumpScale:.045,specular:0x91a7ac,shininess:53})
  const ground=new T.Mesh(plane,wet)
  ground.rotation.x=-pi/2;ground.position.set(10,-.009,-16)
  ground.scale.set(32,60,1);group.add(ground)
  const halo=paint(128,128,g=>{
    const r=g.createRadialGradient(64,64,0,64,64,64)
    for(const [t,a] of [[0,1],[.08,.73],[.27,.24],[.55,.07],[1,0]])r.addColorStop(t,'rgba(255,255,255,'+a+')')
    g.fillStyle=r;g.fillRect(0,0,128,128)
  })
  const haze=new T.SpriteMaterial({map:halo,depthWrite:false,transparent:true,blending:T.AdditiveBlending})
  function glow(p,col,w,h,opacity){
    const a=new T.Sprite(haze.clone());a.material.color.set(col)
    a.material.opacity=opacity;a.position.copy(p);a.scale.set(w,h,1);group.add(a);return a
  }
  const ripple=paint(256,512,(g,w,h)=>{
    for(let i=0;i<3200;i++){
      const y=rand(),x=.5+(rand()+rand()-1)*.49
      const opacity=(1-Math.abs(x-.5)*2)**3*Math.sin(y*pi)**2*rand()*.8
      g.fillStyle='rgba(255,255,255,'+opacity+')'
      g.fillRect(x*w-16,y*h,rand()*64,rand()*5)
    }
  })
  function reflection(p,col,dir){
    const m=new T.MeshBasicMaterial({map:ripple,color:col,transparent:true,depthWrite:false,opacity:.54,blending:T.AdditiveBlending})
    const a=new T.Mesh(plane,m);a.rotation.order='YXZ';a.rotation.x=-pi/2;a.rotation.y=dir
    a.position.set(p.x,.001,p.z);a.scale.set(1.7,5.6,1);group.add(a)
  }
  const dark=0x202322, trim=0x515950, rusty=0x74503c
  const cable=[],lamps=[],signs=[]
  function wire(a,b,sag){
    let prev=a
    for(let i=1;i<=12;i++){
      const pos=a.clone().lerp(b,i/12)
      pos.y-=sag*Math.sin(pi*i/12)
      cable.push(...prev.toArray(),...pos.toArray());prev=pos
    }
  }
  function board(p,angle,i){
    const red=i%3!==1, tone=red?0xff5943:0x67dcff
    const text=['大排檔','平安大廈','永順押','南記五金','華美旅館','永安藥房','新興電器','富華大廈','金利押','永利茶室','利記冰室'][i%11]
    const map=paint(160,640,g=>{
      g.fillStyle=red?'#6e221d':'#194351';g.fillRect(0,0,160,640)
      dirt(g,160,640,13)
      g.strokeStyle=red?'#ff8b6b':'#8ee6ee';g.lineWidth=3
      g.strokeRect(6,7,148,626)
      g.shadowColor=red?'#ff5231':'#61caff';g.shadowBlur=18
      g.fillStyle=red?'#ffc1a6':'#d1ffff';g.textAlign='center';g.textBaseline='middle'
      g.font='900 119px "Microsoft JhengHei","Microsoft YaHei",sans-serif'
      Array.from(text).forEach((c,j)=>g.fillText(c,80,32+(j+.5)*562/text.length))
      g.font='bold 16px monospace';g.fillText('KOWLOON  九龍',80,602)
    })
    const a=new T.Mesh(plane,new T.MeshBasicMaterial({map,side:T.DoubleSide}))
    a.position.copy(p);a.rotation.y=angle;a.translateZ(.068);a.scale.set(.69,2.64,1)
    const reverse=a.clone();reverse.rotation.y+=pi;reverse.position.copy(p);reverse.translateZ(.068)
    group.add(a,reverse);signs.push(a)
    glow(a.position,tone,2.35,4.2,.31)
    glow(reverse.position,tone,2.35,4.2,.24)
    reflection(p,tone,angle)
    lamps.push([v(p.x,2.2,p.z),tone,4])
  }
  let signCount=0
  function side(x,z,nx,nz,len,seg,wall){
    const angle=Math.atan2(nx,nz)
    const N=Math.max(1,Math.round(len/3.45)),span=len/N
    for(let j=0;j<N;j++){
      const offset=span*(j+.5)-len/2
      const P=(u,y,d)=>v(x+nz*(offset+u)+nx*d,y,z-nx*(offset+u)+nz*d)
      const B=(u,y,d,w,h,th,col,mat=metal)=>put(cube,mat,P(u,y,d),w,h,th,angle,col)
      const C=(u,y,d,r,h,col)=>put(pipe,metal,P(u,y,d),r,h,r,angle,col)
      const W=span*.5
      const key=seg===0 && nx>0 && Math.abs(P(0,0,0).z+8.7)<=W
      const end=seg===4 && P(0,0,0).z<-37.6
      const tileColor=[0xbcb49d,0xa1ada2,0x94a5a0,0x997e73][Math.floor(rand()*4)]
      for(let fl=0;fl<4;fl++){
        B(0,1.7+3.4*fl,-.105,span+.003,3.4,.21,tileColor,tiles)
        if(fl===0) continue
        const y=1.64+fl*3.4
        B(0,y,.05,span*.67,1.58,.12,0x192422)
        for(let s=-1;s<2;s++){
          const warm=rand()
          B(s*span*.21,y,.113,span*.19,1.43,.01,warm>.82?0xaa7651:warm>.63?0x4f7276:0x142025,lit)
        }
        B(0,y+.26,.128,span*.67,.052,.03,trim)
        B(0,y-.88,.1,span*.76,.14,.36,trim)
        if(rand()<.6){
          const u=span*(rand()-.5)*.58
          B(u,y-1.21,.19,.87,.52,.37,0x958e7e)
          B(u-.13,y-1.21,.38,.46,.42,.02,dark)
          for(let i=-4;i<=4;i++)B(u-.13,y-1.21+i*.047,.397,.47,.014,.018,trim)
        }
      }
      B(0,.062,.127,span,.134,.255,0x585b54)
      B(0,.023,.283,span,.055,.044,dark)
      B(0,3.31,.16,span,.175,.34,0x4b5049)
      const shutter=!key && rand()>.38
      const color=[0x86968c,0x997065,0x598384,0x77818d][Math.floor(rand()*4)]
      const A=span*.39
      B(0,1.393,.024,A*2,2.58,.04,shutter?color:0x091111,shutter?steel:metal)
      for(const s of [-1,1])B(s*A,1.36,.078,.091,2.68,.158,trim)
      if(!shutter){
        for(let u=-A+.08;u<A;u+=.117)B(u,1.39,.08,.028,2.55,.033,0x52625e)
        for(const y of [.4,1.23,2.3,2.51])B(0,y,.09,A*2,.04,.041,trim)
        B(0,1.39,.117,.076,2.54,.047,0x725d4d)
        B(.1,1.15,.161,.36,.068,.052,rusty)
      }else B(0,.22,.072,A*2,.105,.057,trim)
      B(0,2.85,.11,A*2+.22,.35,.22,color)
      C(-W+.115,4.66,.1,.098,9.3,rusty)
      C(-W+.228,4.65,.106,.056,9.3,trim)
      for(let i=.33;i<9;i+=1.45)C(-W+.115,i,.1,.134,.086,dark)
      if(end||seg<0)continue
      if((j+seg+(wall>0?1:0))%3===0&&!key){
        const u=(W-.34)*(wall>0?1:-1)
        B(u,3.66,.49,.123,2.79,.78,trim)
        board(P(u,3.66,.49),angle-wall*pi*.5,signCount++)
      }else if((j+seg)%2===0&&!key){
        B(0,2.63,.25,1.64,.087,.18,dark)
        B(0,2.589,.315,1.55,.055,.083,0xc9f8ff,lit)
        glow(P(0,2.57,.37),0x96eaff,2.55,1.17,.59)
        lamps.push([P(0,2.39,.56),0xa6e3ff,4])
        reflection(P(0,.01,.82),0xa8eeff,angle+pi/2)
      }
      for(let k=0;k<3;k++){
        const y=3.27+.15*k
        wire(P(-W,y,.22),P(W,y,.22),rand()*.49)
        if(rand()<.24)wire(P(-W,y+.54,.13),P(.27,y+1.35,3.4),.6+rand()*.6)
      }
    }
  }
  const route=[[0,11],[0,-12],[13,-12],[13,-27],[20,-27],[20,-42.76]]
  const dirs=route.slice(1).map(([x,z],i)=>v(x-route[i][0],0,z-route[i][1]).normalize())
  for(let i=0;i<dirs.length;i++){
    const [x,z]=route[i],[x1,z1]=route[i+1],d=dirs[i]
    for(const wall of [-1,1]){
      const n=v(-d.z*wall,0,d.x*wall)
      const start=i?-1.75*n.dot(dirs[i-1]):0
      const stop=Math.hypot(x1-x,z1-z)-(dirs[i+1]?1.75*n.dot(dirs[i+1]):0)
      const mid=(start+stop)/2
      side(x+d.x*mid-n.x*1.75,z+d.z*mid-n.z*1.75,n.x,n.z,stop-start,i,wall)
    }
  }
  side(0,11,0,-1,3.5,-1,0)
  put(cube,metal,v(-1.38,3.12,-8.7),.7,.045,.045,0,dark)
  put(pipe,metal,v(-1.13,2.84,-8.7),.028,.57,.028,0,dark)
  put(pipe,metal,v(-1.13,2.55,-8.7),.41,.105,.41,0,0x812118)
  put(pipe,lit,v(-1.13,2.39,-8.7),.286,.25,.286,0,0xff6d46)
  const beacon=glow(v(-1.13,2.36,-8.7),0xff341e,3.2,3.2,.85)
  const redLamp=new T.PointLight(0xff311a,7,5.8,1.65)
  redLamp.position.set(-.91,2.18,-8.63);group.add(redLamp)
  reflection(v(-1,.01,-8.5),0xff4839,0)
  const cables=new T.BufferGeometry()
  cables.setAttribute('position',new T.Float32BufferAttribute(cable,3))
  group.add(new T.LineSegments(cables,new T.LineBasicMaterial({color:0x121514})))
  for(const [mat,meshes] of batches)for(const [geo,rows] of meshes){
    const a=new T.InstancedMesh(geo,mat,rows.length)
    rows.forEach(([m,c],i)=>{a.setMatrixAt(i,m);a.setColorAt(i,c)})
    group.add(a)
  }
  const bulbs=Array.from({length:3},()=>{
    const a=new T.PointLight(0xffffff,1,5.5,1.8);group.add(a);return a
  })
  return function tick(t,dt,player){
    const p=player?.position||player||{x:0,z:8}
    const x=p.x||0,z=p.z||0
    for(const a of lamps)a[3]=(x-a[0].x)**2+(z-a[0].z)**2
    lamps.sort((a,b)=>a[3]-b[3])
    bulbs.forEach((a,i)=>{
      const [pos,tint,intensity,d]=lamps[i]
      a.position.copy(pos);a.color.set(tint);a.intensity=intensity*Math.min(1,Math.max(0,(49-d)/24))
    })
    const pulse=.96+.035*Math.sin(31*t)+.016*Math.cos(7*t)
    redLamp.intensity=7*pulse;beacon.material.opacity=.84*pulse
    ripple.offset.y=.0012*Math.sin(t*21)
  }
}
