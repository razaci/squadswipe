import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
const tau=Math.PI*2
function kit(group){
 const paint=(color,metalness=.45,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness,flatShading:true,side:T.DoubleSide})
 const light=color=>new T.MeshBasicMaterial({color,side:T.DoubleSide})
 function part(geo,material,x=0,y=0,z=0){
 const m=new T.Mesh(geo,material)
 m.position.set(x,y,z);group.add(m);return m
 }
 function box(x,y,z,w,h,l,mat){return part(new T.BoxGeometry(w,h,l),mat,x,y,z)}
 function body(stations,mat,x=0,y=0,z=0){
 const points=[],faces=[]
 for(const [f,w,h,offset=0] of stations){
 for(const [a,b] of [[.74,1],[1,.35],[1,-.5],[.65,-1],[-.65,-1],[-1,-.5],[-1,.35],[-.74,1]])points.push(a*w,b*h+offset,f)
 }
 for(let j=0;j<stations.length-1;j++)for(let i=0;i<8;i++){
 const a=j*8+i,b=j*8+(i+1)%8
 faces.push(a,a+8,b,b,a+8,b+8)
 }
 const l=(stations.length-1)*8
 for(let i=1;i<7;i++)faces.push(0,i,i+1,l,l+i+1,l+i)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(faces);geo.computeVertexNormals()
 return part(geo,mat,x,y,z)
 }
 return {paint,light,part,box,body}
}
function craft(group,n){
 const {paint,light,part,box,body}=kit(group)
 const pearl=paint(0xbacbda),dark=paint(0x243749),accent=paint([0xff703e,0x76e0bd,0xfaba4d,0x7392ff,0xdb7063][n%5]),glass=paint(0x194268,.72,.16),glow=light(0x7bfaff),stripe=light(0xffc990)
 const w=.52+(n%4)*.094,span=1.35+((n*7)%11)*.088,sweep=.35+(n%6)*.21
 body([[-3.12,.12,.09],[-2.38,w*.55,.22],[-.64,w,.48],[1.55,w,.46],[2.26,w*.74,.31]],dark)
 body([[-3.18,.095,.04,.06],[-2.25,w*.58,.12,.16],[-.65,w*1.03,.18,.35],[.24,w*1.07,.14,.42],[1.63,w*.96,.09,.4]],pearl)
 body([[-1.8,.11,.04,.32],[-.95,.32,.25,.48],[-.42,.31,.26,.51],[.02,.23,.06,.54]],glass)
 body([[-2.95,.04,.03,.14],[-1.89,.07,.035,.36]],accent)
 for(const s of [-1,1]){
 const arm=body([[-1.25,.12,.08],[.14,.67,.16],[1.33,.67,.13],[1.77,.28,.06]],pearl,s*(span*.51),-.035,.08)
 arm.rotation.y=s*.29;arm.scale.x=span*.86
 const nacelle=new T.Group();group.add(nacelle);nacelle.position.set(span*s,0,sweep-.41)
 const k=kit(nacelle)
 k.body([[-1.49,.09,.08],[-.56,.34,.31],[1.19,.36,.35],[1.54,.30,.27]],dark)
 k.body([[-1.57,.05,.03,.08],[-.55,.34,.13,.23],[.88,.35,.11,.28],[1.31,.31,.05,.27]],accent)
 k.box(0,.36,-.11,.26,.05,.65,pearl)
 k.box(0,.10,-1.55,.095,.045,.065,glow)
 for(let j=0;j<4;j++)k.box(0,.397,.4+j*.13,.38,.042,.072,dark)
 const fin=k.box(s*.15,.48,1.05,.085,.84,.52,pearl)
 fin.rotation.x=.48;fin.rotation.z=-s*(.21+(n%3)*.16)
 k.box(.33*s,.01,.28,.045,.075,1.41,glow)
 for(const [r,z,mat] of [[.302,1.53,pearl],[.25,1.61,dark],[.19,1.65,glow]])k.part(new T.CylinderGeometry(r,r,.11,12),mat,0,0,z).rotation.x=Math.PI/2
 box(s*w*.82,.415,.8,.078,.12,1.38,accent)
 for(let j=0;j<5;j++)box(s*.19,.576-j*.011,.31+j*.225,.27,.065,.11,dark)
 box(s*w,.05,-.38,.06,.075,.68,stripe)
 if(n%3!==0)box(s*.38,-.4,.45,.27,.27,1.97,pearl)
 }
 if(n%4===0){
 for(const s of [-1,1])for(let j=0;j<3;j++){
 const z=-.58+j*.93
 box(s*.78,-.51,z,.74,.66,.83,accent)
 box(s*.78,-.52,z,.78,.68,.53,dark)
 box(s*.78,-.53,z,.81,.7,.08,pearl)
 }
 group.scale.set(1.13,1.1,.78)
 }else if(n%4===1){
 for(const s of [-1,1]){
 const wing=box(s*1.27,.15,.4,2.46,.09,.46,accent)
 wing.rotation.y=-s*.51;wing.rotation.z=s*.22
 box(s*2.32,.39,1.03,.14,.17,1.9,pearl)
 box(s*2.32,.39,.12,.1,.19,.1,glow)
 }
 group.scale.set(.96,.83,.87)
 }else if(n%4===2){
 for(const z of [.72,1.35]){
 part(new T.TorusGeometry(1.19,.095,8,36),pearl,0,0,z)
 part(new T.TorusGeometry(1.21,.04,6,36),glow,0,0,z-.09)
 }
 group.scale.set(.86,1,1.01)
 }else{
 for(const s of [-1,1]){
 const panel=body([[-1.45,.08,.1],[.02,.47,.18],[1.83,.68,.16],[2.36,.17,.08]],pearl,s*.86,.02,.1)
 panel.rotation.y=s*.19
 }
 }
 for(let i=-1;i<=1;i++)box(i*.28,.02,2.26,.18,.22,.07,glow)
}
function orbit(group){
 const {part,paint,light}=kit(group)
 for(let j=0;j<3;j++){
 const axis=new T.Group();group.add(axis);axis.rotation.x=.3+j*.61;axis.rotation.y=j*.9
 const k=kit(axis)
 k.part(new T.TorusGeometry(2.35+j*.19,.022,6,120),light([0x73fbe1,0x7b96ff,0xd5ff9a][j]))
 for(let i=0;i<10;i++){const a=tau*i/10,r=2.35+j*.19;k.part(new T.OctahedronGeometry(i?.058:.15),paint(0xddffff),r*Math.cos(a),r*Math.sin(a),0)}
 }
}
export async function stage(canvas,{ship,index,file}){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(38,1,.1,100)
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1))
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.22
 const controls=new OrbitControls(camera,canvas)
 controls.minDistance=4;controls.maxDistance=23;controls.enablePan=false;controls.enableDamping=true;controls.autoRotate=true;controls.autoRotateSpeed=1.65
 const pivot=new T.Group();scene.add(pivot)
 scene.add(new T.HemisphereLight(0xe6f4ff,0x6484b0,1.55))
 for(const [x,y,z,c,p] of [[4,6,2,0xffeddb,3],[-4,2,-5,0x75dcff,3.4],[0,-3,2,0x8480fc,1.8]]){
 const l=new T.DirectionalLight(c,p);l.position.set(x,y,z);scene.add(l)
 }
 const deck=new T.Group();scene.add(deck);deck.position.y=-1.52
 const k=kit(deck)
 for(const r of [2.82,3.12,3.2])k.part(new T.RingGeometry(r,r+.018,100),k.light(0x376b89)).rotation.x=-Math.PI/2
 for(let j=0;j<48;j++){let a=j*tau/48;k.box(Math.sin(a)*3,0,Math.cos(a)*3,.02,.01,j%4?.075:.18,k.light(j%4?0x467789:0x8de4da)).rotation.y=a}
 let disposed=false
 function reset(){camera.position.set(6.1,4.8,-7.95);controls.target.set(0,0,0);controls.update()}
 function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)
 }
 const obs=new ResizeObserver(resize);obs.observe(canvas)
 function dispose(){
 if(disposed)return
 disposed=true;renderer.setAnimationLoop(null);obs.disconnect();controls.dispose()
 scene.traverse(m=>{m.geometry?.dispose();for(const mat of [].concat(m.material||[])){for(const t of Object.values(mat))if(t?.isTexture)t.dispose();mat.dispose()}})
 renderer.dispose()
 }
 try{
 if(file){
 if(file.size>24000000)throw Error('Choose a GLB under 24 MB.')
 const bytes=await file.arrayBuffer(),view=new DataView(bytes)
 if(view.getUint32(0,true)!==0x46546c67||view.getUint32(4,true)!==2)throw Error('Select a binary glTF 2.0 file.')
 const meta=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,view.getUint32(12,true))))
 if([...(meta.images||[]),...(meta.buffers||[])].some(o=>o.uri))throw Error('Use a self-contained GLB with embedded textures.')
 const manager=new T.LoadingManager()
 manager.setURLModifier(url=>{if(!url.startsWith('blob:'))throw Error('External files disabled');return url})
 const model=(await new GLTFLoader(manager).parseAsync(bytes,'')).scene
 pivot.add(model)
 const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),size=bounds.getSize(new T.Vector3())
 const scale=5/Math.max(size.x,size.y,size.z)
 if(!Number.isFinite(scale))throw Error('No visible geometry.')
 model.position.sub(center);pivot.scale.setScalar(scale);deck.position.y=-size.y*scale/2-.12
 }else if(ship)craft(pivot,index)
 else orbit(pivot)
 resize();reset()
 renderer.setAnimationLoop(()=>{if(!canvas.isConnected)return dispose();if(!document.hidden){controls.update();renderer.render(scene,camera)}})
 return {dispose,reset,spin(){return controls.autoRotate=!controls.autoRotate},zoom(f){camera.position.multiplyScalar(f);controls.update()}}
 }catch(e){dispose();throw e}
}
