import * as T from 'three';
import {choreography} from './choreography';
const colors=[[.505,.675,.70],[.49,.660,.70],[.52,.645,.70],[.505,.658,.70],[.495,.663,.70]];
export function canvasPreview(canvas,data,images){
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)throw new Error('Canvas unavailable');
 const rig=new T.Matrix4().fromArray(data.rig),look=new T.Matrix4().fromArray(data.camera).invert();
 const world=new T.Matrix4().multiplyMatrices(look,rig);
 const coord=data.uv.map(r=>r.map(([p])=>p));
 const full=[[-2.793,-2.793],[2.793,-2.793],[2.793,2.793],[-2.793,2.793]];
 const model=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),rot=new T.Euler(),scale=new T.Vector3(),pos=new T.Vector3();
 const silver='rgba(158,174,177,.47)';
 const bound=coord.map(ps=>[0,1].map(axis=>[Math.min(...ps.map(v=>v[axis])),Math.max(...ps.map(v=>v[axis]))]));
 let size=0;
 const projection=(x,y,z)=>{v.set(x,y,z).applyMatrix4(model);return [(.5+v.x/data.ortho)*size,(.5-v.y/data.ortho)*size,v.z];};
 function path(points){ctx.beginPath();points.forEach(([x,y],j)=>j?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();}
 function imageAt(photo,j,fabric,z,opacity){
  const [a,b]=bound[j];const [ox,oy,s]=fabric?[.515,.515,.85]:colors[j];
  const k=s/(Math.max(a[1]-a[0],b[1]-b[0])/.965*1.02);
  const [x,y]=[ox-(a[0]+a[1])*k/(2*.965),oy-(b[0]+b[1])*k/(2*.965)];
  const base=projection(-x/k,(1-y)/k,z),right=projection((1-x)/k,(1-y)/k,z),down=projection(-x/k,-y/k,z);
  ctx.save();ctx.globalAlpha=opacity;ctx.transform((right[0]-base[0])/photo.width,(right[1]-base[1])/photo.width,(down[0]-base[0])/photo.height,(down[1]-base[1])/photo.height,base[0],base[1]);ctx.drawImage(photo,0,0);ctx.restore();
 }
 function pose(index,p,t){
  const frames=choreography(index,p,t);
  const width=Math.max(280,Math.min(750,Math.round(canvas.getBoundingClientRect().width*Math.min(1.35,devicePixelRatio||1))));
  if(size!==width){size=canvas.width=canvas.height=width;}
  ctx.setTransform(1,0,0,1,0,0);ctx.globalAlpha=1;ctx.drawImage(images.studio,0,0,size,size);
  const set=a=>{model.compose(pos.set(...a.pos),q.setFromEuler(rot.set(...a.rot,'XYZ')),scale.setScalar(a.scale)).premultiply(world);};
  const sorted=frames.map((a,j)=>{set(a);return [a,j,projection(0,0,0)[2]]}).filter(([a])=>a.visible).sort((a,b)=>a[2]-b[2]);
  for(const [a,j] of sorted){
   set(a);
   const k=j<5?j:index, points=j===5?full:coord[k];
   const nz=model.elements[10],isFront=nz>=0,top=isFront?.056:-.056,bottom=-top;
   const project=z=>points.map(p=>projection(p[0]/.965,p[1]/.965,z));
   const A=project(top),B=project(bottom);
   if(a.glow>.005){const [cx,cy]=projection(0,0,-.12),r=size*.23,gradient=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
    gradient.addColorStop(0,'rgba(154,85,39,'+(.24*a.glow)+')');gradient.addColorStop(1,'rgba(154,85,39,0)');ctx.fillStyle=gradient;ctx.fillRect(cx-r,cy-r,r*2,r*2);
   }
   for(let h=0;h<A.length;h++){
    const h2=(h+1)%A.length;path([B[h],B[h2],A[h2],A[h]]);
    ctx.fillStyle=(h%3===0)?'rgba(90,108,106,.34)':'rgba(25,31,32,.59)';ctx.fill();
   }
   ctx.save();path(A);ctx.clip();
   ctx.fillStyle='rgba(10,14,15,.20)';ctx.fillRect(0,0,size,size);
   if(a.photo>.002&&j<5){
    const z=isFront?-.081:top-.027;
    if(a.fabric<.998)imageAt(images.arrive[j],j,false,z,a.photo);
    if(a.fabric>.002)imageAt(images.cloth[j],j,true,z,a.photo*a.fabric);
   }
   const flicker=Math.pow(Math.max(0,1-Math.abs(nz)/a.scale),1.5);
   const reflection=ctx.createLinearGradient(0,size*.70+Math.sin(a.rot[1])*size*.35,size*.58,size*.04);
   reflection.addColorStop(0,'rgba(184,159,121,.02)');reflection.addColorStop(.43,'rgba(196,209,217,0)');
   reflection.addColorStop(.50,'rgba(206,222,228,'+(.025+.145*flicker)+')');reflection.addColorStop(.56,'rgba(206,225,226,0)');reflection.addColorStop(1,'rgba(245,205,144,.012)');
   ctx.fillStyle=reflection;ctx.fillRect(0,0,size,size);ctx.restore();
   path(A);ctx.strokeStyle='rgba(3,5,6,.70)';ctx.lineWidth=Math.max(1,size*.0028);ctx.stroke();
   const edge=ctx.createLinearGradient(0,size, size,0);
   edge.addColorStop(0,'rgba(161,132,93,.06)');edge.addColorStop(.34,a.glow>.07?'rgba(234,184,114,.75)':silver);
   edge.addColorStop(.70,'rgba(88,105,113,.10)');edge.addColorStop(1,'rgba(192,218,230,.44)');
   ctx.strokeStyle=edge;ctx.lineWidth=Math.max(.75,size*.0014);ctx.stroke();
  }
 }
 return {pose,prepare(){}};
}
