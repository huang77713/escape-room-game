import * as T from 'three'
const $=id=>document.getElementById(id), scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.035,90),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(3200000/(innerWidth*innerHeight))));r.setSize(innerWidth,innerHeight)}
onresize()
cam.position.set(0,1.62,3.4);cam.rotation.order='YXZ';cam.rotation.x=-.083;scene.add(cam)
scene.background=new T.Color(0x06405b);scene.fog=new T.FogExp2(0x075676,.071)
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const steel=0x637b8b,dark=0x172632,white=0xc1d0d1,black=0x080f17,alloy=0x91a4b0,orange=0xe17530,cyan='#a6f6ff',gold='#ff9947',walls=[]
const V=(...p)=>new T.Vector3(...p)
let seed=677
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function texture(w,h,draw){
 let canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;draw(canvas.getContext('2d'),w,h)
 let t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const grain=texture(512,512,c=>{
 c.fillStyle='#808080';c.fillRect(0,0,512,512)
 for(let i=0;i<36000;i++){c.fillStyle=rand()<.5?'#ffffff15':'#00000018';c.fillRect(rand()*512,rand()*512,rand()*9,1)}
})
grain.colorSpace=T.NoColorSpace
const materials=new Map(),geos=new Map()
function mat(c){
 if(c.isMaterial)return c
 if(!materials.has(c))materials.set(c,typeof c==='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:c===alloy?.25:c===white?.35:.49,metalness:c===alloy?.84:c===white?.21:.48,bumpMap:grain,bumpScale:.0013}))
 return materials.get(c)
}
function mesh(g,c,x,y,z,parent=scene){
 const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);parent.add(m)
 m.receiveShadow=m.castShadow=m.material.isMeshStandardMaterial===true;return m
}
function box(x,y,z,w,h,d,c=steel,parent=scene,radius=.035){
 let rad=Math.min(radius,Math.min(w,h,d)*.43),key=[w,h,d,rad].join()
 if(!geos.has(key))geos.set(key,rad<.009?new T.BoxGeometry(w,h,d):new RoundedBoxGeometry(w,h,d,rad>.06?3:1,rad))
 return mesh(geos.get(key),c,x,y,z,parent)
}
function pipe(p,q,rad,c=alloy,parent=scene){
 let a=V(...p),b=V(...q),mid=a.clone().lerp(b,.5)
 let m=mesh(new T.CylinderGeometry(rad,rad,a.distanceTo(b),rad>.12?36:12),c,...mid.toArray(),parent)
 m.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());return m
}
function hose(points,rad,c=black){
 let curve=new T.CatmullRomCurve3(points.map(p=>V(...p)))
 return mesh(new T.TubeGeometry(curve,points.length*7,rad,10,false),c,0,0,0)
}
function rim(x,y,z,w,h,radius,thickness,c){
 let path=new T.Path(),a=w/2-radius,b=h/2-radius
 for(let i=0;i<4;i++)path.absarc(i===0||i===3?a:-a,i<2?b:-b,radius,i*Math.PI/2,(i+1)*Math.PI/2,false)
 let points=path.getPoints(12);points.push(points[0])
 let curve=new T.CurvePath()
 for(let i=1;i<points.length;i++)curve.add(new T.LineCurve3(V(points[i-1].x,points[i-1].y,0),V(points[i].x,points[i].y,0)))
 return mesh(new T.TubeGeometry(curve,180,thickness,12,true),c,x,y,z)
}
const soft=texture(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[1,.52,.16,.035,0].forEach((a,i)=>g.addColorStop(i/4,'rgba(255,255,255,'+a+')'));c.fillStyle=g;c.fillRect(0,0,128,128)})
function glow(x,y,z,w,h,color=cyan,opacity=.35){
 let s=new T.Sprite(new T.SpriteMaterial({map:soft,color,opacity,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}))
 s.position.set(x,y,z);s.scale.set(w,h,1);s.raycast=()=>{};scene.add(s);return s
}
function contact(x,y,z,w,d,opacity=.94){
 let s=mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:soft,color:0x010407,transparent:true,opacity,depthWrite:false}),x,y,z)
 s.rotation.x=-Math.PI/2;s.raycast=()=>{}
}
function wall(x,y,z,w,h,d,c){walls.push([x,z,w/2+.29,d/2+.29]);return box(x,y,z,w,h,d,c)}
function label(x,y,z,w,h,lines,color=cyan,angle=0){
 const a=document.createElement('canvas');a.width=900;a.height=900*h/w
 const ctx=a.getContext('2d');ctx.fillStyle='#051720';ctx.fillRect(0,0,900,a.height);ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle'
 ctx.font='bold '+Math.min(95,a.height/lines.length*.6)+'px monospace'
 lines.forEach((s,i)=>ctx.fillText(s,450,a.height*(i+.5)/lines.length,860))
 const tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace
 const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));m.position.set(x,y,z);m.rotation.y=angle;scene.add(m);return m
}
function lamp(x,y,z,c,p){let l=new T.PointLight(c,p,9);l.position.set(x,y,z);scene.add(l);return l}
const pm=new T.PMREMGenerator(r),studio=new RoomEnvironment()
scene.environment=pm.fromScene(studio,.04).texture;scene.environmentIntensity=.12;pm.dispose();studio.dispose()
scene.fog=new T.FogExp2(0x052337,.046)
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
const key=new T.SpotLight(0xc8f6ff,16,10,.98,.67)
key.position.set(-1.6,3.55,-.38);key.target.position.set(-2.22,0,.42)
key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.012;key.shadow.bias=-.00035
scene.add(key,key.target)
scene.add(new T.HemisphereLight(0x9bdafa,0x374964,.29))
lamp(0,2.36,-4.28,0x24cfff,14);lamp(-3.51,1.77,-2.99,0xff732b,4.6)
lamp(3.55,2.43,-2.89,0x70dfff,4.4);lamp(2.45,2.63,2.74,0x6edaff,6)
const power=lamp(1,3.2,1,0xb5efff,0),torch=new T.SpotLight(0xfff7e0,0,12,.46,.65)
cam.add(torch,torch.target);torch.target.position.z=-1
// Wet painted floor, recessed fasteners and service grooves
const deckMap=texture(512,512,(c,w,h)=>{
 c.fillStyle='#46545f';c.fillRect(0,0,w,h)
 for(let i=0;i<24000;i++){c.fillStyle=rand()<.5?'#ddeeff09':'#0000000f';c.fillRect(rand()*w,rand()*h,rand()*8,1)}
 for(let i=0;i<16;i++){c.strokeStyle='rgba(0,7,15,'+(.25/(1+i*.28))+')';c.strokeRect(i,i,w-i*2,h-i*2)}
 for(let x of [24,488])for(let y of [24,488]){c.fillStyle='#131e26';c.beginPath();c.arc(x,y,6,0,7);c.fill();c.fillStyle='#879197';c.fillRect(x-3,y,6,1)}
 c.strokeStyle='#87959e55';c.strokeRect(6,6,500,500)
})
const scuff=texture(512,512,c=>{
 c.fillStyle='#bbbbbb';c.fillRect(0,0,512,512)
 for(let i=0;i<1600;i++){
 let x=rand()*512,y=rand()*512,r=rand()*44,g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,rand()>.5?'#11111155':'#ffffff88');g.addColorStop(1,'#88888800')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
})
scuff.colorSpace=T.NoColorSpace
const deck=new T.MeshStandardMaterial({map:deckMap,metalness:.52,roughness:.52,roughnessMap:scuff,bumpMap:deckMap,bumpScale:.003})
box(0,-.105,0,10,.1,10,black)
for(let i=-4;i<4;i++)for(let j=-4;j<4;j++)box((i+.5)*1.25,-.034,(j+.5)*1.25,1.242,.068,1.242,deck,scene,.012)
for(let s of [-1,1]){
 for(let j=-4;j<=4;j++){
 box(s*1.245,.003,j,.097,.005,.995,black)
 for(let k=-5;k<5;k++)box(s*1.245,.008,j+k*.1,.083,.008,.028,steel)
 box(s*1.114,.003,j,.025,.004,.95,0xb09962)
 }
 box(s*5.02,2,0,.18,4,10,black)
 for(let z=-4;z<=4;z+=2){
 box(4.89*s,1.89,z,.19,3.7,1.935,steel,scene,.08)
 if(z>-4){
 box(4.75*s,1.94,z,.2,2.15,1.74,dark,scene,.09)
 box(4.66*s,1.95,z,.13,1.97,1.6,white,scene,.06)
 for(let i=-1;i<=1;i++)box(4.58*s,1.97,z+i*.5,.09,1.85,.478,steel)
 for(let i=0;i<7;i++)box(s*4.525,2.6-i*.053,z,.033,.022,1.27,black)
 box(4.514*s,1.62,z,.065,.16,1.54,dark)
 for(let i=-1;i<=1;i++)box(s*4.47,1.62,z+i*.5,.036,.033,.2,i===0?gold:cyan)
 box(4.62*s,.39,z,.37,.66,1.89,dark)
 box(4.42*s,.28,z,.03,.041,1.38,cyan)
 glow(s*4.36,.28,z,.7,.41,cyan,.24)
 box(4.71*s,1.83,z-.96,.6,3.65,.145,dark)
 box(4.47*s,3.36,z,.85,.23,1.92,steel).rotation.z=s*.8
 box(4.19*s,3.28,z,.21,.06,1.29,cyan).rotation.z=s*.79
 box(s*2.1,3.98,z,3.74,.18,1.97,steel)
 for(let i=0;i<3;i++){
 let x=s*(3.44+i*.23)
 if(z===0)pipe([x,3.64,-5],[x,3.64,5],.09,i===1?alloy:dark)
 pipe([x,3.64,z-.08],[x,3.64,z+.08],.115,steel)
 }
 }else{
 box(4.65*s,2,-3.005,.17,3.93,.12,dark)
 for(let j=0;j<3;j++)pipe([4.735*s,.05,-3.21-j*.12],[4.735*s,3.69,-3.21-j*.12],.053,alloy)
 }
 box(s*1.76,3.8,z-.96,3.25,.25,.17,dark)
 box(s*.59,3.79,z,.62,.27,1.86,dark)
 box(s*.59,3.645,z,.43,.04,1.56,steel)
 box(s*.59,3.61,z,.33,.045,1.4,z===2?dark:'#dbfcff')
 if(z!==2)glow(s*.59,3.56,z,1.7,.65,cyan,.27)
 }
}
box(0,4.14,0,10,.3,10,dark)
box(0,2,5.03,10,4,.24,dark)
for(let i=-3;i<=3;i++){
 box(i*1.35,1.93,4.87,1.31,3.61,.19,steel)
 box(i*1.35,2.16,4.76,1.17,2.58,.09,dark)
 for(let j=0;j<3;j++)box(i*1.35,1.38+j*.78,4.68,1.05,.72,.13,steel)
 box(i*1.35,3.54,4.6,.85,.05,.03,cyan)
}
label(0,2.17,4.596,1.01,.57,['SECTOR 07','QUARANTINE'],cyan,Math.PI)
// Pressure window
for(let s of [-1,1]){
 box(s*4.12,2,-5,2.22,4,.42,steel)
 box(s*3.08,2,-4.73,.39,4,.32,dark)
 for(let y of [.61,3.39])box(s*2.85,y,-4.85,1.06,.52,.25,dark).rotation.z=s*Math.sign(y-2)*.79
}
for(let y of [.34,3.66])box(0,y,-4.93,6.12,.72,.38,dark)
rim(0,2,-4.68,6.05,2.85,.73,.219,steel)
rim(0,2,-4.49,6.07,2.84,.73,.071,alloy)
rim(0,2,-4.65,5.72,2.51,.58,.121,black)
rim(0,2,-4.62,5.58,2.37,.52,.041,alloy)
for(let s of [-1,1]){
 for(let x=-2;x<=2;x+=.4)pipe([x,2+s*1.535,-4.62],[x,2+s*1.535,-4.47],.034,dark)
 for(let y of [1.38,2.62])box(3.12*s,y,-4.45,.105,.59,.06,cyan)
 pipe([s*1.93,.79,-4.44],[s*1.93,3.21,-4.44],.047,dark)
}
label(0,3.5,-4.39,2.19,.26,['07    /    MEDICAL BAY'])
// Suspended ocean sediment and shafts of surface light
let ocean=new T.Mesh(new T.PlaneGeometry(150,95),new T.ShaderMaterial({
 uniforms:{time:{value:0}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 p;uniform float time;
 void main(){float u=p.x+p.y*.53+time*.27;float k=.5+.21*sin(u*1.45)+.12*sin(4.31*u)+.1*sin(.65*u+time)+.07*sin(u*9.);float l=smoothstep(-9.,13.,p.y+2.*sin(p.x*.24));vec3 col=mix(vec3(.001,.009,.023),vec3(.012,.52,.69),l*(.48+k*.66));gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`}))
ocean.position.set(0,1,-32);scene.add(ocean)
for(let [x,z,h,rad] of [[-3.87,-14,3.13,1.14],[4.19,-17,4.62,1.52],[9,-23,2,2],[-11,-24,6,2]]){
 pipe([x,-12,z],[x,h,z],rad,dark)
 for(let j=0;j<5;j++){
 const y=h-j*1.29
 pipe([x,y-.12,z],[x,y,z],rad*1.14,black)
 for(let i=0;i<16;i++){
 const a=i*.196
 box(x+rad*Math.cos(a),y-.4,z+rad*Math.sin(a),.036,.105,.125*rad,rand()>.35?'#62b6bf':dark).rotation.y=-a
 }}
 for(let i=-1;i<2;i++){
 const X=x+.54*i
 pipe([X,h,z],[X,h+1.1+i*.31,z],.028,steel)
 glow(X,h+1.1+i*.31,z,.8,.8,gold,.69)
 box(X,h+1.1+i*.31,z,.07,.08,.07,gold)
 }
}
for(let y of [.18,.53])pipe([-5,y,-14],[5,y,-17],.09,black)
for(let i=-5;i<5;i++)pipe([i,.18,-15.5-i*.3],[i+.5,.53,-15.65-i*.3],.044,dark)
let pts=new T.BufferGeometry(),arr=[]
for(let i=0;i<4200;i++)arr.push(Math.random()*26-13,Math.random()*17-9,-6-Math.random()*16)
pts.setAttribute('position',new T.Float32BufferAttribute(arr,3))
let dust=new T.Points(pts,new T.PointsMaterial({size:.029,color:0x9afaff,transparent:true,opacity:.55}));scene.add(dust)
// Isolation bed
walls.push([-2.35,.25,1.11,1.92])
contact(-2.35,.014,.25,3.9,6.6)
for(let x of [-2.94,-1.76])for(let z of [-.89,1.37]){
 contact(x,.015,z,.77,.91)
 pipe([x-.08,.144,z],[x+.08,.144,z],.143,black)
 pipe([x-.09,.144,z],[x+.09,.144,z],.082,steel)
 pipe([x,.18,z],[x,.4,z],.061,alloy)
}
box(-2.35,.36,.25,1.43,.18,2.71,steel,scene,.084)
box(-2.35,.475,.25,.74,.25,1.67,dark)
box(-2.35,.634,.25,1.61,.21,3.17,white,scene,.097)
box(-2.35,.745,.25,1.53,.11,3.05,dark)
const fabric=new T.MeshStandardMaterial({color:0x587683,roughness:.89,bumpMap:grain,bumpScale:.004})
box(-2.35,.9,.25,1.43,.26,3.04,fabric,scene,.123)
box(-2.35,1.12,-.843,1.13,.28,.68,white,scene,.14).rotation.x=.19
const blanket=new T.PlaneGeometry(1.72,1.75,66,64),pos=blanket.attributes.position
for(let i=0;i<pos.count;i++){
 let u=pos.getX(i),v=pos.getY(i),k=Math.max(0,Math.abs(u)-.63)
 pos.setXYZ(i,u-Math.sign(u)*k*k*2.1,.026*Math.sin(u*15+v*4)+.015*Math.sin(u*27-v*6)+.008*Math.cos(v*22-u*5)-k*k*5.3,v+.027*Math.cos(12*u))
}
blanket.computeVertexNormals()
mesh(blanket,new T.MeshStandardMaterial({color:0x1f7277,side:T.DoubleSide,roughness:.84,bumpMap:grain,bumpScale:.006}),-2.35,1.091,.86)
for(let x of [-3.14,-1.56]){
 for(let z of [-.42,1.11]){
 hose([[x,.63,z-.55],[x,1.11,z-.55],[x,1.23,z-.46],[x,1.23,z+.46],[x,1.11,z+.55],[x,.63,z+.55]],.032,alloy)
 box(x,.925,z,.105,.32,1.185,white,scene,.05)
 box(x+.05,.947,z,.024,.121,.72,dark)
 box(x+.064,.947,z,.01,.035,.41,cyan)
 for(let a of [-.46,.46])pipe([x-.066,.91,z+a],[x+.066,.91,z+a],.06,steel)
 }
}
box(-2.35,.845,1.847,1.48,.61,.104,white,scene,.05)
rim(-2.35,1.075,1.84,1.41,.49,.18,.034,alloy)
label(-2.35,.91,1.905,.79,.25,['ICU  /  07'],cyan,Math.PI)
pipe([-3.31,.1,-.77],[-3.31,2.51,-.77],.026,alloy)
pipe([-3.54,2.5,-.77],[-3.08,2.5,-.77],.018,alloy)
box(-3.43,2.19,-.77,.19,.46,.1,white)
box(-3.43,2.24,-.71,.15,.115,.015,orange)
hose([[-3.43,2,-.77],[-3.42,1.56,-.74],[-3.36,.86,-.48],[-3.08,1.05,-.4]],.009,white)
function monitor(x,y,z){
 box(x,y,z,.936,.638,.16,white,scene,.078)
 box(x,y,z+.08,.895,.597,.06,black)
 const map=texture(768,480,c=>{
 c.fillStyle='#031118';c.fillRect(0,0,768,480)
 for(let j=0;j<3;j++){
 c.fillStyle=c.strokeStyle=['#52ffbd','#7cddff','#ffae52'][j]
 c.font='bold 78px monospace';c.fillText(['72','98','16'][j],594,114+j*152)
 c.font='22px monospace';c.fillText(['ECG    II','SpO2','RESP'][j],16,36+j*152)
 c.lineWidth=4;c.beginPath()
 for(let i=0;i<548;i++){let f=i%146;c.lineTo(i+14,97+j*152+(j===0?(f>56&&f<84?Math.sin((f-56)*.29)*45:3*Math.sin(f*.15)):26*Math.sin(i*(j===1?.043:.023))))}c.stroke()
 }})
 mesh(new T.PlaneGeometry(.84,.536),new T.MeshBasicMaterial({map}),x,y,z+.112)
 glow(x,y,z+.142,1.36,.8,cyan,.094)
}
monitor(-1.59,1.78,-1.51)
pipe([-1.59,.55,-1.55],[-1.59,1.61,-1.55],.053,alloy)
hose([[-1.94,1.57,-1.52],[-2.08,1.13,-1.58],[-1.87,.83,-1.41],[-1.87,1,-.83]],.017,black)
wall(-3.91,1.2,-3.9,1.25,2.4,1,dark)
label(-3.91,1.97,-3.38,1.18,.45,['01 / POWER'],gold)
const lever=box(-3.91,1.2,-3.27,.83,.18,.23,gold)
for(let x of [-4.18,-3.64])box(x,1.38,-3.37,.11,.68,.13,steel)
wall(0,.51,-3.76,2.54,1.02,1,dark)
box(0,1.07,-3.76,2.62,.1,1.04,white)
const drawer=new T.Group();scene.add(drawer);drawer.position.set(0,.8,-3.23)
box(0,0,0,1.85,.39,.08,steel,drawer);box(0,0,.07,.64,.055,.1,cyan,drawer)
box(0,-.18,-.45,1.84,.04,.88,dark,drawer)
for(let x of [-.91,.91])box(x,0,-.45,.04,.36,.9,steel,drawer)
const strap=box(0,.015,-.47,.55,.15,.2,gold,drawer)
label(0,.36,-3.245,1.75,.29,['02   /   ID STORAGE'])
wall(4.09,1.62,-4.05,1.62,3.24,.76,dark)
const door=box(4.09,1.43,-3.63,1.41,2.86,.11,steel)
label(4.09,3.03,-3.65,1.49,.28,['03  /  AIRLOCK'])
const panel=label(4.09,1.56,-3.56,.84,.6,['ACCESS','••••'],gold)
let screen=label(0,1.52,-3.8,1.63,.72,['STANDBY','−3872 M'],gold)
box(0,1.49,-3.86,1.73,.86,.1,dark)
for(let [x,z] of [[-3.91,-3.58],[4.09,-3.49],[0,-3.38]])contact(x,.013,z,x?3.4:5.4,2.9)
for(let s of [-1,1]){
 box(s*1.101,.55,-3.222,.28,.9,.132,white)
 for(let i=0;i<7;i++)box(s*1.1,.23+i*.055,-3.15,.19,.029,.02,black)
 box(s*1.09,.88,-3.149,.14,.039,.014,gold)
 box(s*.597,.152,-3.23,.95,.024,.06,cyan)
 glow(s*.59,.142,-3.12,1.68,.42,cyan,.35)
 for(let j=0;j<4;j++)box(s*(.91+.083*j),1.145,-3.64,.059,.05,.159,j===0?orange:steel)
 box(-3.91+s*.565,1.24,-3.37,.125,2.24,.16,steel)
 box(-3.91+s*.52,2.24,-3.24,.059,.17,.049,gold)
 box(4.09+s*.68,1.52,-3.56,.126,2.69,.17,alloy)
 box(4.09+s*.68,1.78,-3.46,.042,1.42,.036,cyan)
 glow(4.09+s*.68,1.77,-3.414,.39,2.6,cyan,.24)
}
rim(4.09,1.45,-3.564,1.17,2.59,.28,.055,black)
rim(4.09,1.45,-3.545,1.07,2.49,.245,.025,alloy)
rim(4.09,1.56,-3.53,.88,.644,.072,.025,black)
for(let i=0;i<6;i++)box(4.09,.48+i*.066,-3.551,.73,.037,.037,dark)
for(let i=0;i<4;i++)box(-3.91,.42+i*.112,-3.355,.78,.06,.1,steel)
for(let i=-1;i<=1;i++)hose([[-3.91+.17*i,2.29,-3.7],[-3.91+.175*i,2.81,-3.72],[-3.74+.185*i,3.29,-4.11],[-3.69+.21*i,3.7,-4.61]],.055,i===0?orange:black)
glow(-3.91,1.97,-3.26,2,.81,gold,.19)
glow(0,1.52,-3.75,2,.92,gold,.12)
rim(0,1.52,-3.803,1.68,.77,.074,.028,alloy)
// Oxygen regulators and supply lines in the starboard service bay
for(let i=0;i<2;i++){
 let x=3.97+i*.38,z=-1.47
 pipe([x,.15,z],[x,1.49,z],.168,white)
 for(let y of [.28,.96,1.44])pipe([x,y,z],[x,y+.075,z],.18,y===1.44?orange:steel)
 let cap=mesh(new T.SphereGeometry(.167,20,12),steel,x,1.49,z)
 pipe([x,1.58,z],[x,1.76,z],.047,alloy)
 pipe([x,1.76,z],[x,1.79,z],.091,orange)
 hose([[x,1.71,z],[x-.17,1.86,z+.08],[x-.24,1.49,z+.17],[x-.23,.53,z+.11],[x,.33,z-.21]],.017,black)
 contact(x,.011,z,1.05,1.16)
}
wall(4.14,.104,-1.47,.89,.18,.58,dark)
for(let y of [.52,1.21])box(4.15,y,-1.26,.84,.06,.04,alloy)
for(let i=0;i<2;i++){
 let z=1.12+i*.94
 box(4.21,1.32,z,.43,.13,.83,white)
 for(let j=0;j<4;j++){
 let Z=z-.3+j*.19,h=.21+.12*rand()
 pipe([4.13,1.39,Z],[4.13,1.39+h,Z],.072,j%2?white:steel)
 pipe([4.13,1.39+h,Z],[4.13,1.43+h,Z],.059,j%2?orange:dark)
 pipe([4.13,1.47,Z],[4.13,1.53,Z],.073,white)
 }
}
walls.push([4.3,1.61,.61,1.18])
// Batch static meshes while retaining interactive objects for picking.
for(let s of [-1,1]){
 glow(s*1.38,3.04,-4.32,3.7,1.4,'#32deff',.22)
 glow(s*3.09,2.61,-4.31,.72,1.16,'#46dcff',.46)
 for(let z of [-2,0,2,4])glow(s*4.09,3.15,z,1.28,.76,'#80ecff',.35)
}
glow(-3.9,1.2,-3.08,1.72,.48,gold,.32)
glow(-2.33,1.33,-.88,2.7,1.4,'#b5e8ff',.14)
const groups=new Map(),occluders=[]
for(const m of [...scene.children]){
 if(!m.isMesh||!m.material.isMeshStandardMaterial||[door,lever].includes(m))continue
 let g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
 m.updateMatrixWorld();g.applyMatrix4(m.matrix)
 if(m.position.z>-5&&m.position.y<3.3)occluders.push(m)
 if(!groups.has(m.material))groups.set(m.material,[])
 groups.get(m.material).push(g);scene.remove(m)
}
for(let [c,list] of groups){
 let batch=mesh(mergeGeometries(list),c,0,0,0)
 batch.raycast=()=>{}
}
groups.clear()
key.shadow.autoUpdate=false;key.shadow.needsUpdate=true
let active=false,on=false,opened=0,drag='',keys={},audio,angle=0,pin='',end=false,notice='',until=0,seen=false
const ray=new T.Raycaster(),center=new T.Vector2()
function sound(f=90,d=.25,v=.1){
 if(!audio)return
 let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.connect(g);g.connect(audio.destination);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);o.start();o.stop(audio.currentTime+d)
}
function tell(s){notice=s;until=performance.now()+2900}
function play(){
 if(end){location.reload();return}
 if(!audio){audio=new AudioContext();setInterval(()=>{if(active){sound(54,.25,.19);setTimeout(()=>sound(47,.24),180);if(on)setTimeout(()=>sound(66,.25),650)}},1450)}
 audio.resume();$('menu').hidden=$('inspect').hidden=$('pad').hidden=true
 active=true;keys={};r.domElement.requestPointerLock()?.catch(()=>tell('按住右键环顾四周'))
}
$('start').onclick=$('back').onclick=play
function stop(id){active=false;drag='';keys={};document.exitPointerLock();$(id).hidden=false;$('start').textContent='继续探索'}
document.onpointerlockchange=()=>{if(!document.pointerLockElement&&active)stop('menu')}
onblur=()=>{if(active)stop('menu')}
oncontextmenu=e=>e.preventDefault()
function objective(){return !on?'启动左侧橙色电闸':!seen?'拉开中央抽屉，检查身份腕带':'使用右侧隔离门的键盘'}
onkeydown=e=>{
 if(!active){if(e.code==='Escape'&&$('menu').hidden)play();return}
 keys[e.code]=true
 if(e.code==='KeyF'&&!e.repeat)torch.intensity=torch.intensity?0:19
 if(e.code==='KeyH')tell(!on?'靠近 01，按住橙色横杆向上拖动':!seen?'靠近 02，向下拖动蓝色拉手，再低头查看':'腕带背面有四位通行码，点击 03 门上的屏幕')
 if(e.code==='Escape'&&!document.pointerLockElement)stop('menu')
}
onkeyup=e=>keys[e.code]=false
function aim(){
 ray.far=2.65;ray.setFromCamera(center,cam)
 let hit=ray.intersectObjects(scene.children,true).find(h=>h.object.isMesh)
 if(!hit||hit.distance>2.65)return
 ray.far=hit.distance-.001
 if(ray.intersectObjects(occluders,false).length)return
 let m=hit.object
 if(m===lever&&!on)return ['power','按住左键 ↑ 推上电闸']
 if(m===strap&&opened>.49)return ['band','左键 · 检查身份腕带']
 if(m.parent===drawer)return ['drawer',on?'按住左键 ↕ 拉动抽屉':'电子锁断电']
 if(m===screen)return ['screen','左键 · 查看生命监测']
 if(m===panel||m===door)return ['door','左键 · 隔离门']
}
r.domElement.onmousedown=e=>{
 if(!active||e.button)return
 let a=aim()?.[0]
 if(a==='power'||a==='drawer'&&on)drag=a
 if(a==='band'){seen=true;stop('inspect');sound(440)}
 if(a==='screen')tell(on?'登记 1 人　/　检测到 2 个心跳信号':'备用电源已耗尽')
 if(a==='door'){if(!on)tell('请先恢复电力');else stop('pad')}
}
onmouseup=()=>{drag='';if(!on)lever.position.y=1.2}
onmousemove=e=>{
 if(!$('inspect').hidden&&e.buttons===1){angle+=e.movementX*.8;$('band').style.transform='rotateY('+angle+'deg)'}
 if(!active)return
 if(drag==='power'){
 lever.position.y=T.MathUtils.clamp(lever.position.y-e.movementY*.005,1.2,1.63)
 if(lever.position.y>=1.6){
 on=true;drag='';sound(72,1.7,.32);scene.remove(screen);screen=label(0,1.52,-3.8,1.63,.72,['REGISTERED  01','PULSE       02']);tell('广播　/　登记一人。检测到两个心跳。')
 }
 }else if(drag==='drawer'){
 let old=opened;opened=T.MathUtils.clamp(opened+e.movementY*.006,0,.84)
 if(old!==opened&&(!opened||opened===.84))sound()
 drawer.position.z=-3.23+opened;key.shadow.needsUpdate=true
 }else if(document.pointerLockElement||e.buttons===2){
 cam.rotation.y-=e.movementX*.002;cam.rotation.x=T.MathUtils.clamp(cam.rotation.x-e.movementY*.002,-1.48,1.48)
 }
}
$('band').ondblclick=()=>{angle=Math.round(angle/180)*180+180;$('band').style.transform='rotateY('+angle+'deg)'}
for(let n of [...'123456789','退出','0','删除']){
 let b=document.createElement('button');b.textContent=n;b.style.padding='12px 3px';$('keys').append(b)
 b.onclick=()=>{
 sound(440,.1);$('error').textContent=''
 if(n==='退出'){play();return}
 pin=n==='删除'?pin.slice(0,-1):pin+n
 if(pin==='0617'){
 end=true;$('pad').hidden=true;$('menu').hidden=false;$('start').textContent='重新体验';document.querySelector('h1').textContent='第二个心跳'
 $('story').innerHTML='身份验证通过。林深，欢迎回来。<br>门外传来你自己的声音。<br>「别开门。我已经在外面等了七年。」<br><br>序章结束　 /　 01'
 sound(48,3,.38)
 }else if(pin.length===4){pin='';$('error').textContent='代码错误，请翻看腕带背面'}
 $('code').textContent=pin.padEnd(4,'_').split('').join(' ')
 }
}
let last=0
function frame(t){
 const dt=Math.min(.05,(t-last)/1000);last=t
 dust.position.y=Math.sin(t*.00028)*.8;dust.position.x=Math.cos(t*.00018)
 ocean.material.uniforms.time.value=t*.001
 if(on)power.intensity=Math.min(17,power.intensity+dt*27)
 if(active){
 const p=cam.position,a=cam.rotation.y,x=(+!!keys.KeyD)-(+!!keys.KeyA),z=(+!!keys.KeyS)-(+!!keys.KeyW),speed=dt*2.6/Math.max(1,Math.hypot(x,z))
 function ok(X,Z){return Math.abs(X)<4.38&&Z<4.55&&Z> -4.38&&!(Math.abs(X)<1.23&&Z< -2.89+opened)&&!walls.some(([i,j,w,d])=>Math.abs(X-i)<w&&Math.abs(Z-j)<d)}
 let X=p.x+(Math.cos(a)*x+Math.sin(a)*z)*speed,Z=p.z+(Math.cos(a)*z-Math.sin(a)*x)*speed
 if(ok(X,p.z))p.x=X;if(ok(p.x,Z))p.z=Z
 if(drag==='drawer')p.z=Math.max(p.z,-2.88+opened)
 p.y=1.62+(x||z?.022*Math.sin(t*.012):0)
 scene.updateMatrixWorld()
 $('tip').textContent=t<until?notice:aim()?.[1]||'';$('goal').textContent=objective()
 }
 r.render(scene,cam);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
