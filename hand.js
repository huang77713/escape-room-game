import * as T from 'three'
// Equipment layer in a fixed camera, independent of world FOV and collision.
export function equipment(r,env){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-8,8,5,-5,.1,40)
 camera.position.z=14
 scene.environment=env;scene.environmentIntensity=.27
 const rig=new T.Group(),barrel=new T.Group()
 scene.add(rig);rig.add(barrel)
 barrel.rotation.order='ZXY';barrel.rotation.set(-.89,0,.84)
 const mat=(color,metalness=.08,roughness=.62)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const rubber=mat(0x111921),shell=mat(0x344052,.76,.32),rim=mat(0x90aabe,.9,.22),amber=mat(0xde6e23,.47,.39),leather=mat(0x283849,.1,.48),seam=mat(0x516375),cloth=mat(0x155269)
 function part(group,g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);group.add(o);return o}
 function cyl(y,top,base,h,m){
 return part(barrel,new T.CylinderGeometry(top,base,h,64),m,0,y,0)
 }
 function band(y,r,h,m){return cyl(y,r,r,h,m)}
 function ball(group,x,y,z,w,h,d,m){
 let a=part(group,new T.SphereGeometry(1,28,20),m,x,y,z);a.scale.set(w,h,d);return a
 }
 function tube(group,points,radius,m){
 let path=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)))
 return part(group,new T.TubeGeometry(path,26,radius,12),m,0,0,0)
 }
 band(.07,.456,3.76,rubber)
 for(let j=0;j<36;j++)band(-1.72+j*.097,.47,.027,shell)
 band(-1.76,.51,.21,shell);band(-1.79,.52,.045,rim)
 band(1.54,.51,1.02,shell)
 band(1.14,.523,.067,amber);band(1.23,.518,.026,rim)
 cyl(2.2,.74,.51,.52,shell)
 for(let j=0;j<6;j++)band(2.08+j*.085,.655+j*.021,.048,rubber)
 band(2.71,.76,.5,shell);band(2.77,.775,.113,amber)
 band(2.91,.78,.046,rim);band(3,.806,.132,rubber)
 for(let j=0;j<42;j++){
 let a=j*Math.PI/21
 ball(barrel,Math.sin(a)*.8,2.995,Math.cos(a)*.8,.022,.068,.022,shell)
 }
 ball(barrel,.56,-.04,.28,.56,.81,.396,leather)
 const led=new T.MeshBasicMaterial({color:0x2b828c})
 ball(barrel,-.29,1.63,.39,.229,.301,.075,rubber)
 ball(barrel,-.29,1.63,.438,.164,.226,.044,led)
 ball(barrel,-.29,1.63,.463,.118,.176,.04,shell)
 // Waterproof sleeve, locking cuff and palm
 const arm=new T.Group();rig.add(arm);arm.rotation.z=.89;arm.position.set(.55,-.46,.3)
 for(let [y,u,v,h,m] of [[-1.84,.82,1.09,2.46,cloth],[-.92,.91,.95,.39,rubber],[-.8,.935,.935,.09,amber],[-.64,.875,.94,.12,shell],[-.536,.85,.85,.06,rim]]){
 part(arm,new T.CylinderGeometry(u,v,h,40),m,0,y,0)
 }
 ball(arm,0,.25,.08,.85,1.27,.74,leather)
 for(let j=0;j<4;j++){
 let y=.73-j*.434,k=.207-j*.009
 const path=[[-.39,y,-.32],[-.57,y,.03],[-.48,y,.42],[-.14,y,.63],[.34,y,.63],[.67,y,.32]]
 tube(barrel,path,k,leather)
 ball(barrel,-.51,y,.32,k*1.14,k,k*1.25,rubber)
 tube(barrel,[[-.51,y+.11,.54],[-.27,y+.12,.747],[.07,y+.12,.81],[.38,y+.12,.759]],.017,seam)
 }
 tube(barrel,[[.53,-.34,.02],[.73,.12,.29],[.6,.53,.54],[.35,.79,.73],[-.12,.91,.74]],.268,leather)
 ball(barrel,-.12,.91,.74,.28,.264,.268,rubber)
 tube(barrel,[[.74,.18,.5],[.62,.52,.79],[.4,.76,.99],[.07,.86,1.014]],.019,seam)
 const key=new T.DirectionalLight(0xb8eaff,2.62),edge=new T.DirectionalLight(0x72ddff,3.4)
 key.position.set(-4,5,3);edge.position.set(1,4,-4)
 scene.add(key,edge,new T.HemisphereLight(0xebffff,0x2a3644,.37))
 return (lit,aspect)=>{
 let w=5*aspect
 camera.left=-w;camera.right=w;camera.updateProjectionMatrix()
 rig.position.set(w*.69,-3.61,0);rig.scale.setScalar(Math.min(.85,w*.132))
 led.color.set(lit?0xaaffff:0x27656e)
 r.autoClear=false;r.clearDepth();r.render(scene,camera);r.autoClear=true
 }
}
