export function makeProps(T,scene){
 const half=Math.PI/2
 const cube=new T.BoxGeometry(),can=new T.CylinderGeometry(.5,.5,1,16)
 const ring=new T.TorusGeometry(.365,.038,7,28)
 const steel=0x616056,iron=0x262c2e,wood=0x78492b
 function group(x,y,z){
   const g=new T.Group();scene.add(g);g.position.set(x,y,z);return g
 }
 function fill(g){
   const rows=new Map(),o=new T.Object3D()
   function add(x,y,z,w,h,d,col,shape=cube,rz=0,ry=0){
     o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz)
     o.updateMatrix()
     if(!rows.has(shape))rows.set(shape,[])
     rows.get(shape).push([o.matrix.clone(),new T.Color(col)])
   }
   add.end=()=>{
     for(const [shape,items] of rows){
       const m=new T.InstancedMesh(shape,new T.MeshPhongMaterial({specular:0x555555}),items.length)
       items.forEach(([a,c],i)=>{m.setMatrixAt(i,a);m.setColorAt(i,c)})
       g.add(m)
     }
   }
   return add
 }
 const cart=group(7,0,-12),b=fill(cart)
 for(const side of [-1,1]){
   const z=side*1.09
   b(0,.39,z,1,1,1,iron,ring)
   b(0,.39,z,.89,.89,.89,steel,ring)
   for(let a=0;a<8;a++)b(0,.39,z,.018,.68,.018,steel,cube,a*Math.PI/8)
   b(0,.39,z,.144,.143,.132,iron)
   b(0,.79,z*.82,.89,.13,.095,iron)
   b(.08,.62,z*.82,.112,.49,.092,steel,cube,-.33)
   b(-.3,.55,z*.82,.057,.63,.06,iron,cube,.26)
   b(side*.45,.874,0,.06,.15,2.14,wood)
   for(let i=-3;i<4;i++)b(side*.485,.86,i*.29,.025,.033,.044,steel)
 }
 b(0,.39,0,.099,.082,2.17,steel)
 for(let i=-3;i<=3;i++)b(i*.122,.91,0,.119,.103,2.055,0x985932+i*0x030201)
 for(const z of [-.82,.82])b(.01,.960,z,.92,.017,.049,steel)
 b.end()
 const rack=group(13,0,-17.78),R=fill(rack)
 for(const x of [-1.17,1.17])for(const z of [-.44,0]){
   R(x,1.1,z,.068,2.2,.06,0x675945)
   for(let i=0;i<8;i++)R(x,.18+i*.27,z+.03,.023,.022,.012,iron)
 }
 for(const h of [.16,.72,1.28,1.84]){
   R(0,h,-.22,2.39,.085,.5,0x8d7558)
   R(0,h,.04,2.42,.062,.026,0x5d5143)
   R(0,h+.19,-.45,2.42,.036,.034,steel)
 }
 for(const a of [-.86,.86])R(0,1.08,-.49,.052,3,.042,iron,cube,a)
 R.end()
 const tins=[]
 for(let i=0;i<17;i++){
   const z=-(.09+i%3*.064),y=.325+i%4*.56,x=-.97+Math.floor(i/4)*.45+.075*Math.sin(i)
   const item=group(13+x,y,-17.78+z),a=fill(item)
   a(0,0,0,.184,.235,.184,[0xb44529,0x457571,0xa88d50,0x805339][i%4],can)
   a(0,0,0,.186,.058,.186,0xd9cda2,can)
   for(const s of [-1,1])a(0,s*.118,0,.192,.018,.192,steel,can)
   a.end();tins.push({item,x,y,z})
 }
 const key=group(-1.45,1.4,-8.7)
 const gold=new T.MeshPhongMaterial({color:0xffca56,emissive:0xb26902,specular:0xffeca7})
 function piece(shape,x,y){
   const m=new T.Mesh(shape,gold);m.position.set(x,y,0);key.add(m)
 }
 piece(new T.TorusGeometry(.064,.014,8,26),0,.1)
 piece(new T.BoxGeometry(.029,.205,.021),0,-.055)
 piece(new T.BoxGeometry(.073,.024,.021),.024,-.146)
 piece(new T.BoxGeometry(.053,.022,.021),.018,-.103)
 const shutter=group(20,0,-42.76),D=fill(shutter)
 for(let i=0;i<25;i++){
   D(0,.065+i*.12,0,3.23,.107,.083,0x5d7879)
   D(0,.012+i*.12,0,3.23,.018,.06,iron)
 }
 D(0,.052,.06,3.25,.097,.086,iron)
 D(0,.946,.079,.49,.118,.06,iron)
 D(0,.945,.121,.331,.041,.045,steel)
 D.end()
 const way=group(20,0,-42.76),L=fill(way)
 for(const x of [-1,1]){
   L(x*1.73,3,-5.08,.317,6.3,10.5,0x787265)
   L(x*1.56,1.5,.06,.172,3,.21,steel)
   L(x*1.51,1.06,-1.68,.064,.098,3.23,0xac5235)
   for(let j=0;j<14;j++)L(x*1.53,1.13+.15*j,-3.39-j*.291,.062,.097,.34,0xb25534)
 }
 L(0,4.39,0,3.76,3.13,.68,0x444949)
 L(0,6,-5,3.8,.3,10.66,iron)
 L(0,-.045,-1.63,3.54,.106,3.37,0x746e61)
 for(let j=0;j<21;j++){
   L(0,-.033+j*.15,-3.39-j*.291,3.32,.35,.293,0x9c9d9c)
   L(0,.136+j*.15,-3.26-j*.291,3.33,.048,.035,0xbebdaf)
 }
 L.end()
 const end=new T.Mesh(cube,new T.MeshBasicMaterial({color:0xe1faff,fog:false}))
 end.position.set(20,3,-52.2);end.scale.set(3.5,6,.2);scene.add(end)
 const exit=new T.PointLight(0xc9eaff,0,7,1.2)
 exit.position.set(20,3.2,-46.98);scene.add(exit)
 const rim=new T.PointLight(0xa8d9e8,2.05,4.5)
 rim.position.set(20,2.67,-41.72);scene.add(rim)
 return function tick(t,dt,p){
   const f=Math.max(0,Math.min(p.fall||0,1)),a=f*half
   rack.rotation.x=a
   for(let i=0;i<tins.length;i++){
     const {item,x,y,z}=tins[i]
     const u=Math.max(0,(f-.24)/.76)
     item.rotation.x=a+u*u*(1+i%4)*Math.PI
     item.position.set(13+x+u*u*.49*Math.cos(i*23),Math.max(.105,y*Math.cos(a)-z*Math.sin(a)+u*(1-u)*.92-u*u*.41),-17.78+y*Math.sin(a)+z*Math.cos(a)+u*u*(.71+.06*i))
   }
   key.visible=!p.hasKey
   key.rotation.y=1+.21*Math.sin(2*t)
   key.rotation.z=.12*Math.sin(t*2.4)
   gold.emissiveIntensity=.92+.42*Math.sin(t*4)
   shutter.position.y=(p.lift||0)*2.86
   exit.intensity=27*(p.lift||0)
 }
}
