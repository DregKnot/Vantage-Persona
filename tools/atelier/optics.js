import * as T from 'three';
import {choreography} from './choreography';
const vec=(a)=>new T.Vector3(...a),v2=(a)=>new T.Vector2(...a);
const vert=`
attribute float edge;
varying vec3 loc,nl,w,n;
varying float isEdge;
void main(){
 loc=position;nl=normal;w=(modelMatrix*vec4(position,1.)).xyz;
 n=normalize(mat3(modelMatrix)*normal);isEdge=edge;
 gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}
`;
const frag=`
uniform sampler2D studio,plate,cloth;
uniform vec3 eye;
uniform vec4 uvA,uvB;

uniform float strength,change,glow;
uniform vec3 Lp[7],La[7],Lb[7],Lc[7];
uniform vec2 Ls[7];
varying vec3 loc,nl,w,n;
varying float isEdge;
vec3 lum(vec3 t){return pow(max(t,0.),vec3(2.2));}
vec3 srgb(vec3 x){return pow(max(x,.0),vec3(1./2.2));}
vec3 softcard(vec3 p,vec3 d){
 vec3 light=vec3(.0025,.0027,.003);
 for(int i=0;i<7;i++){
  vec3 norm=cross(La[i],Lb[i]);float den=dot(d,norm);
  if(abs(den)<.049)continue;
  float k=dot(Lp[i]-p,norm)/den;if(k<=.0||k>16.)continue;
  vec3 q=p+d*k-Lp[i];
  vec2 h=abs(vec2(dot(q,La[i]),dot(q,Lb[i])))/Ls[i];
  float sf=(.22+min(k,7.)*.053)*(1.+2.2*isEdge);
  float a=(1.-smoothstep(.90,1.+sf,h.x))*(1.-smoothstep(.89,1.+sf,h.y));
  light+=Lc[i]*a;
 }
 return light;
}
vec3 photo(vec3 bg,vec2 q,bool useB){
 vec4 a=useB?uvB:uvA;
 vec2 st=q*a.xy+a.zw;
 vec4 pix=useB?texture2D(cloth,st):texture2D(plate,st);
 // Display-referred plates, matched to the Blender reference using its neutral view response.
 vec3 c=srgb(lum(pix.rgb/max(.01,pix.a))*vec3(.86,.86,.86)+vec3(.0014,.0015,.0017));
 return mix(bg,c,pix.a);
}
void main(){
 vec2 win=(gl_FragCoord.xy-.5)/vec2(RESOLUTION);
 vec3 bg=texture2D(studio,win).rgb;
 vec3 N=normalize(n),NL=normalize(nl);
 float NoV=clamp(dot(N,eye),0.,1.);
 vec3 reflectDir=reflect(-eye,N);
 vec3 ref=softcard(w,reflectDir);
 vec3 E=normalize(vec3(dot(eye,normalize(MX)),dot(eye,normalize(MY)),dot(eye,normalize(MZ))));
 vec3 bend=refract(-E,NL,1./1.5);
 // Trace the transmitted ray to a separate photographic plane behind the pane.
 float k=max(0.,(-.081-loc.z)/min(-.001,bend.z));
 vec2 q=loc.xy+bend.xy*k;
 vec3 transmitted=bg*mix(.94,.63,isEdge);
 if(bend.z<-.025&&k<.75&&strength>.001){
  vec3 through=change>.999?photo(transmitted,q,true):photo(transmitted,q,false);
  if(change>.001&&change<.999)through=mix(through,photo(transmitted,q,true),change);
  transmitted=mix(transmitted,through,strength);
 }
 float r=.04+.96*pow(1.-NoV,5.);
 vec3 light=lum(transmitted)*(1.-r)+ref*r;
 light+=vec3(.08,.039,.016)*glow*(r*.18+.32*isEdge)*(.28+.72*NoV);
 gl_FragColor=vec4(srgb(light),1.);
}
`.replace('vec2(RESOLUTION)','viewport').replace('uniform vec3 eye;','uniform vec3 eye; uniform vec2 viewport;').replace('normalize(MX)','X').replace('normalize(MY)','Y').replace('normalize(MZ)','Z').replace('vec3 E=normalize','vec3 X=normalize(localX),Y=normalize(localY),Z=normalize(localZ);vec3 E=normalize').replace('uniform vec3 eye;','uniform vec3 eye,localX,localY,localZ;');
const texture=(im,studio=false)=>{
 const tx=new T.Texture(im);tx.premultiplyAlpha=!studio;tx.needsUpdate=true;tx.generateMipmaps=!studio;tx.anisotropy=4;
 tx.minFilter=studio?T.LinearFilter:T.LinearMipmapLinearFilter;return tx;
};
function geometry(rows){
 const g=new T.BufferGeometry();
 for(const [key,idx,size] of [['position',0,3],['normal',1,3],['edge',2,1]]){
  g.setAttribute(key,new T.Float32BufferAttribute(rows.flatMap(r=>[r[idx]]).flat(),size));
 }return g;
}
function params(rows,zoom,i,fab=false){
 if(!rows)return {mask:Array.from({length:18},()=>new T.Vector2()),count:0,uv:new T.Vector4()};
 // Reconstruct the exact affine texture crop. Plate geometry was inset by .965.
 const a=rows.map(r=>r[0]);
 const ctr=[0,1].map(k=>(Math.min(...a.map(p=>p[k]))+Math.max(...a.map(p=>p[k])))/2);
 const dim=Math.max(...[0,1].map(k=>Math.max(...a.map(p=>p[k]))-Math.min(...a.map(p=>p[k]))))/.965*1.02;
 let [x,y,z]=fab?[.515,.515,.85]:[[.505,.675,.70],[.49,.660,.70],[.52,.645,.70],[.505,.658,.70],[.495,.663,.70]][i];
 const m=z/dim;const uv=new T.Vector4(m,m,x-m*ctr[0]/.965,y-m*ctr[1]/.965);
 return {mask:Array.from({length:18},(_,j)=>v2(a[j]||[0,0])),count:a.length,uv};
}
export function build(canvas,data,images){
 const gl=new T.WebGLRenderer({canvas,alpha:false,antialias:true,powerPreference:'low-power'});
 gl.debug.onShaderError=()=>{throw new Error('Could not initialize optical shader');};
 const cx=gl.getContext(),ext=cx.getExtension('WEBGL_debug_renderer_info');
 const software=ext&&/swiftshader|llvmpipe|software rasterizer/i.test(cx.getParameter(ext.UNMASKED_RENDERER_WEBGL));
 gl.outputColorSpace=T.LinearSRGBColorSpace;gl.setClearColor(0x050404);
 const root=new T.Scene(), world=new T.Group(), deck=new T.Group();
 world.matrix.fromArray(data.rig);world.matrixAutoUpdate=false;root.add(world);world.add(deck);root.updateMatrixWorld(true);
 const a=data.ortho/2,cam=new T.OrthographicCamera(-a,a,a,-a,.1,100);
 cam.matrix.fromArray(data.camera);cam.matrixAutoUpdate=false;cam.updateMatrixWorld(true);
 const eye=new T.Vector3();cam.getWorldDirection(eye).negate();
 const studio=texture(images.studio,true);root.background=studio;
 const art=images.arrive.map(im=>texture(im)), fabric=images.cloth.map(im=>texture(im));
 const g=data.geometry.map(geometry);
 const vp=new T.Vector2(), dirs=data.lights;
 const u={
  studio:{value:studio},eye:{value:eye},viewport:{value:vp},
  Lp:{value:dirs.map(l=>vec(l.p))},La:{value:dirs.map(l=>vec(l.x))},
  Lb:{value:dirs.map(l=>vec(l.y))},Ls:{value:dirs.map((l,i)=>v2(l.size.map((v,j)=>Math.max(.075,v*.5)*(i===4?1.08:1))))},
  Lc:{value:dirs.map((l,i)=>vec(l.color).multiplyScalar([.41,.55,.31,.71,.285,.45,.25][i]))}
 };
 const vertex=vert,fragNow=software?frag.replace('if(abs(den)<.049)','if((i==4||i==6)||abs(den)<.049)'):frag;
 function piece(id,geo){
  const b=params(data.uv[id],0,id);
  const uniform={...u,plate:{value:art[id]||art[0]},cloth:{value:fabric[id]||fabric[0]},uvA:{value:b.uv},uvB:{value:b.uv},maskA:{value:b.mask},maskB:{value:b.mask},
   countA:{value:b.count},countB:{value:b.count},strength:{value:id<5?1:0},change:{value:0},glow:{value:0},
   localX:{value:new T.Vector3()},localY:{value:new T.Vector3()},localZ:{value:new T.Vector3()}};
  const m=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragNow,uniforms:uniform});
  const mesh=new T.Mesh(geo,m);mesh.onBeforeRender=()=>{
   for(const [i,k] of ['localX','localY','localZ'].entries())uniform[k].value.setFromMatrixColumn(mesh.matrixWorld,i);
  };deck.add(mesh);return mesh;
 }
 const parts=g.map((geo,i)=>piece(i,geo));const fill=piece(6,g[0]);parts.push(fill);
 const reverse=parts.slice(0,5).map((mesh,idx)=>{
  const shape=data.uv[idx].map(([p])=>v2(p));
  const order=T.ShapeUtils.triangulateShape(shape,[]).flat();
  const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(order.flatMap(i=>[shape[i].x,shape[i].y,-.081]),3));
  const a=params(data.uv[idx],0,idx),b=params(data.uv[idx],0,idx,true);
  const m=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,depthWrite:false,
   uniforms:{photo:{value:art[idx]},cloth:{value:fabric[idx]},a:{value:a.uv},b:{value:b.uv},mixing:{value:0},opacity:{value:1}},
   vertexShader:'varying vec2 xy;void main(){xy=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D photo,cloth; uniform vec4 a,b;uniform float mixing,opacity;varying vec2 xy;void main(){vec4 p=mixing>.999?texture2D(cloth,xy*b.xy+b.zw):texture2D(photo,xy*a.xy+a.zw);if(mixing>.001&&mixing<.999)p=mix(p,texture2D(cloth,xy*b.xy+b.zw),mixing);if(p.a<.008)discard;gl_FragColor=vec4(p.rgb/max(.008,p.a)*.94,p.a*opacity);}'
  });
  const pane=new T.Mesh(geom,m);pane.renderOrder=5;mesh.add(pane);return pane;
 });
 const basis=new T.Vector3();
 const halo=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{power:{value:0}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float power;varying vec2 v;void main(){float f=1.-smoothstep(.01,.49,length(v-.5));gl_FragColor=vec4(.48,.251,.111,f*f*power);}'
 }));
 deck.add(halo);
 let size=0;const uvFabric=data.uv.map((r,i)=>params(r,0,i,true));
 function resize(){
  const goal=Math.max(300,Math.min(software?416:920,Math.round(canvas.getBoundingClientRect().width*Math.min(1.5,devicePixelRatio||1))));
  if(goal!==size){size=goal;gl.setSize(size,size,false);vp.set(size,size);}
 }
 function pose(index,p,t){
  const q=choreography(index,p,t);
  for(let j=0;j<parts.length;j++){
   const o=parts[j],a=q[j],vs=o.material.uniforms;
   if(j===6)o.geometry=g[index];
   o.visible=a.visible;if(!o.visible)continue;
   o.position.set(...a.pos);o.rotation.set(...a.rot,'XYZ');o.scale.setScalar(a.scale);
   vs.strength.value=a.photo;vs.change.value=a.fabric;vs.glow.value=a.glow;
   if(j<5){
    const r=reverse[j];r.visible=false;
    if(j!==index)continue;
    o.updateMatrixWorld(true);
    const away=-basis.setFromMatrixColumn(o.matrixWorld,2).normalize().dot(eye);
    r.visible=away>.0&&a.photo>.001;
    r.material.uniforms.mixing.value=a.fabric;
    r.material.uniforms.opacity.value=a.photo*T.MathUtils.smoothstep(away,.02,.20);
   }
   if(j===index){const b=uvFabric[index];vs.uvB.value=b.uv;vs.maskB.value=b.mask;vs.countB.value=b.count;}
  }
  const active=parts[index];halo.visible=q[index].glow>.001;
  if(halo.visible){halo.position.copy(active.position);halo.position.z-=.105;halo.scale.setScalar(1.85);halo.material.uniforms.power.value=.105*q[index].glow;}
  resize();gl.render(root,cam);
 }
 function prepare(){
  for(const t of [studio,...art,...fabric])gl.initTexture(t);
  for(const m of reverse)m.visible=true;
  gl.compile(root,cam);for(const m of reverse)m.visible=false;
 }
 return {pose,gl,prepare};
}
