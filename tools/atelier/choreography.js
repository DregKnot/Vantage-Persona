export const duration=5550;
const clamp=x=>Math.max(0,Math.min(1,x));
export const ramp=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x);};
const mix=(a,b,t)=>a+(b-a)*t;
const turnSegment=(t,start,end)=>{const x=clamp((t-start)/(end-start));return .6*(x*x*(3-2*x))+.4*(x*x*x*(10+x*(-15+6*x)));};
// Exact local transforms at rest; separate each shard from its own cut before yaw starts.
export function choreography(index,p,t){
 const original=p.original,slots=p.slots;
 const explode=ramp(t,.045,.238), join=ramp(t,.69,.856), fold=ramp(t,.863,.988);
 const fly=ramp(t,.64,.975), turn=turnSegment(t,.252,.695), main=[];
 for(let j=0;j<5;j++){
  const pick=j===index,s=original[j][0],d=Math.hypot(s[0],s[1])||1;
  const angle=pick?2*Math.PI*turn:0;
  const size=1-explode*(pick?.10:.135);
  const pos=s.map((v,k)=>k===2?(pick?.97:.05+j*.040)*explode:v+v/d*(pick?.57:.78)*explode);
  const f=pick?fly:join;
  // Keep the fabric shard fully inside the stage, off to the right of the copy.
  const target=pick?[1.37,.10,1.05]:slots[j][0];
  main.push({
   pos:pos.map((v,k)=>mix(v,target[k],f)),
   rot:pick?[-.09*explode*(1-f),angle,-.075*fly]:[0,0,0],
   scale:mix(size,pick?1.24:1,f),
   visible:pick||t<.863,
   photo:pick?1:1-ramp(t,.675,.82),
   fabric:pick?ramp(turn,.225,.275):0,
   glow:pick?ramp(t,.63,.75)*(.98-.36*fly):0,
   angle
  });
 }
 const socket=slots[6][0];
 main.push({pos:[0,-7.8*fold,-1.26*fold],rot:[0,-.065*fold,0],scale:1-.035*fold,visible:t>=.863,photo:0,fabric:0,glow:0});
 main.push({pos:[socket[0],socket[1]-.26*(1-join),socket[2]-.44*(1-join)],rot:[0,0,0],scale:1,visible:t>=.746&&t<.863,photo:0,fabric:0,glow:0});
 return main;
}
