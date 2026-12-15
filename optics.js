import * as T from 'three'
// Single depth prepass shared by contact occlusion and ray-marched mist.
export function optics(r,scene,camera){
 const size=new T.Vector2()
 const buffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1),type:r.extensions.has("EXT_color_buffer_float")?T.HalfFloatType:T.UnsignedByteType,samples:0})
 const quad=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={beauty:{value:buffer.texture},depthMap:{value:buffer.depthTexture},invP:{value:camera.projectionMatrixInverse},viewWorld:{value:camera.matrixWorld},clock:{value:0},bay:{value:1},px:{value:new T.Vector2()}}
 quad.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms,
 vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;
 uniform sampler2D beauty,depthMap;
 uniform mat4 invP,viewWorld;
 uniform vec2 px;
 uniform float clock,bay;
 vec3 pointAt(vec2 uv){
 vec4 p=invP*vec4(uv*2.-1.,texture2D(depthMap,uv).x*2.-1.,1.);
 return p.xyz/p.w;
 }
 float scatter(vec3 p){
 vec3 q=p-vec3(-1.64,3.57,-.33);
 float f=clamp(-q.y,0.,3.6);
 float beam=1.-smoothstep(.15+f*.13,.44+f*.36,length(q.xz-vec2(-.16,.28)*f));
 float gate=1.-smoothstep(2.5,3.,abs(p.x));
 float stripes=.62+.18*sin(6.4*p.x+3.*p.y+clock*.37)+.14*sin(14.*p.x+7.*p.y-clock*.24);
 float windowLight=gate*stripes*exp(-abs(p.z+4.45)*.95)*smoothstep(.5,1.2,p.y)* (1.-smoothstep(2.8,3.6,p.y));
 if(bay>.5)return windowLight*.081+beam*.035;
 return .09*(1.-smoothstep(.13+f*.1,.35+f*.31,length(p.xz-vec2(.23*f,-1.5+f*.27))));
 }
 void main(){
 vec3 p=pointAt(v),n=normalize(cross(dFdx(p),dFdy(p)));
 vec3 c=texture2D(beauty,v).rgb;
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
 float occ=0.;
 for(int i=0;i<12;i++){
 float a=float(i)*2.39996+noise*1.8;
 float scale=min(.14,.185/max(.3,-p.z))*(.09+float(i)*.079);
 vec3 d=pointAt(clamp(v+vec2(cos(a)*px.x/px.y,sin(a))*scale,vec2(0.),vec2(1.)))-p;
 float l=length(d);
 occ+=max(0.,dot(n,d)/max(.0001,l)-.09)*(1.-smoothstep(.025,.39,l));
 }
 c*=1.-min(.62,occ*.175);
 // Short edge-aware filter for subpixel railings and panel seams.
 vec3 ax=texture2D(beauty,v+vec2(px.x,0.)).rgb+texture2D(beauty,v-vec2(px.x,0.)).rgb;
 vec3 ay=texture2D(beauty,v+vec2(0.,px.y)).rgb+texture2D(beauty,v-vec2(0.,px.y)).rgb;
 vec3 avg=(ax+ay)*.25;
 c=mix(c,avg,.21*smoothstep(.06,.33,length(c-avg)));
 vec3 dir=mat3(viewWorld)*normalize(p);
 float stepLength=min(11.,length(p))/16.;
 float fog=0.;
 for(int i=0;i<16;i++)fog+=scatter(viewWorld[3].xyz+dir*((float(i)+noise)*stepLength))*stepLength;
 c+=vec3(.16,.62,.79)*fog;
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
 }` })))
 return (time,second,enabled)=>{
 if(!enabled){r.render(scene,camera);return}
 r.getDrawingBufferSize(size);buffer.setSize(size.x,size.y)
 uniforms.clock.value=time*.001;uniforms.bay.value=second?0:1;uniforms.px.value.set(1/size.x,1/size.y)
 r.setRenderTarget(buffer);r.render(scene,camera);r.setRenderTarget(null);r.render(quad,ortho)
 }
}
