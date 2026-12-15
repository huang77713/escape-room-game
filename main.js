import * as T from 'three'
const $=id=>document.getElementById(id), scene=new T.Scene(),cam=new T.PerspectiveCamera(69,1,.035,90),r=new T.WebGLRenderer({antialias:true})
document.body.append(r.domElement)
onresize=()=>{cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(innerWidth,innerHeight)}
onresize()
cam.position.set(0,1.62,3.4);cam.rotation.order='YXZ';cam.rotation.x=-.11;scene.add(cam)
scene.background=new T.Color(0x06405b);scene.fog=new T.FogExp2(0x075676,.071)
const steel=0x436074,dark=0x132636,white=0xa2b7c0,cyan='#71edff',gold='#ff9142',cube=new T.BoxGeometry(),walls=[]
function box(x,y,z,w,h,d,c=steel,parent=scene){
 const m=new T.Mesh(cube,typeof c=='string'?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,metalness:.32,roughness:.41}))
 m.scale.set(w,h,d);m.position.set(x,y,z);parent.add(m);return m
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
scene.add(new T.HemisphereLight(0xc6f0ff,0x467494,1.05))
lamp(0,2.3,-3.8,0x25caff,21);lamp(-3,2,0,0xff8741,6)
const power=lamp(1,3.2,1,0xb5efff,0),torch=new T.SpotLight(0xfff7e0,0,12,.46,.65)
cam.add(torch,torch.target);torch.target.position.z=-1
for(let i=-5;i<5;i++)for(let j=-5;j<5;j++)box(i+.5,-.06,j+.5,.986,.12,.986,(i+j)%2?0x294052:0x2e4554)
for(let s of [-1,1]){
 box(s*5.1,2,0,.2,4,10,dark);box(s*4.1,2,-5,2,4,.35)
 for(let i=-4;i<=4;i+=2){
 box(s*4.94,2,i,.15,3.9,1.94,steel);box(s*4.75,2,i-.95,.45,4,.16,dark)
 box(s*4.72,3.42,i,.7,.28,1.94,white).rotation.z=s*.68
 box(s*4.57,.24,i,.14,.045,1.85,cyan)
 box(s*2.25,3.84,i,1.8,.22,1.92,dark);box(s*2.25,3.71,i,.16,.04,1.53,cyan)
 box(s*1.35,.005,i,.046,.01,1.7,0xd6a057)
 }
 for(let i=0;i<4;i++)box(s*(3.7+i*.22),3.68,0,.16,.17,10,i==1?0xab5520:steel)
 box(s*3.03,2,-4.73,.24,4,.45,dark)
 box(s*2.89,2,-4.6,.04,3,.04,cyan)
}
box(0,4,0,10,.15,10);box(0,2,5,10,4,.2)
for(let y of [.32,3.68]){box(0,y,-5,6,.68,.4,dark);box(0,y<1?.68:3.32,-4.79,6,.05,.1,steel)}
for(let x of [-2.85,2.85])for(let y of [.67,3.33])box(x,y,-4.8,.85,.4,.3,dark).rotation.z=Math.sign(x*(y-2))*.77
label(0,3.63,-4.78,2.7,.42,['07   /   MEDICAL BAY'])
// Offshore pressure towers
for(let [x,z,h] of [[-5,-15,3],[3,-20,6],[8,-16,1],[-12,-24,8]]){
 const tower=new T.Mesh(new T.CylinderGeometry(1.6,2,22,32),new T.MeshStandardMaterial({color:dark}));tower.position.set(x,h-11,z);scene.add(tower)
 for(let j=0;j<6;j++){let ring=new T.Mesh(new T.TorusGeometry(1.76,.1,8,48),new T.MeshBasicMaterial({color:j%3?dark:cyan}));ring.position.set(x,h-j*1.7,z);ring.rotation.x=1.57;scene.add(ring)}
 box(x,h+1,z,.09,2,.09);box(x,h+2,z,.2,.18,.2,gold)
}
box(0,-.6,-17,21,.55,1,dark).rotation.y=.25
let pts=new T.BufferGeometry(),arr=[]
for(let i=0;i<4200;i++)arr.push(Math.random()*26-13,Math.random()*17-9,-6-Math.random()*16)
pts.setAttribute('position',new T.Float32BufferAttribute(arr,3))
let dust=new T.Points(pts,new T.PointsMaterial({size:.029,color:0x9afaff,transparent:true,opacity:.55}));scene.add(dust)
// Bed
wall(-2.35,.57,.25,1.6,.33,3.25,dark);box(-2.35,.85,.25,1.46,.26,3.12,white);box(-2.35,1,-.92,1.17,.17,.62,0xd6dfe3)
box(-2.35,1,.75,1.5,.12,1.82,0x246078)
for(let x of [-3.08,-1.62])for(let z of [-1,1.55])box(x,.3,z,.13,.6,.15)
for(let x of [-3.08,-1.62])box(x,1.07,.33,.065,.12,1.28,white)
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
 ray.setFromCamera(center,cam)
 let hit=ray.intersectObjects(scene.children,true).find(h=>h.object.isMesh)
 if(!hit||hit.distance>2.65)return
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
 drawer.position.z=-3.23+opened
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
 if(on)power.intensity=Math.min(32,power.intensity+dt*27)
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
