// Pose/limb validation for code-drawn Thanotto-series characters.
// Mirrors the FK in character.tsx / mara.tsx / neighbour.tsx (same joint
// offsets and segment lengths) and checks, WITHOUT rendering:
//  - joint angle limits (elbow/knee/shoulder/hip/head)
//  - limb capsules vs torso / head / hips volumes
//  - limb capsules vs other (non-adjacent) limbs
//  - limb capsules vs declared furniture/prop AABBs
//  - foot sole height vs declared ground/support height
//  - hand/foot distance to declared contact targets
// This is an approximation gate, NOT true IK: it catches interpenetration
// and floating/missing contacts before a render, it does not solve poses.
export type V3 = [number, number, number];
export interface ArmP {shoulder?: V3; elbow?: number; wrist?: V3; curl?: number}
export interface LegP {hip?: V3; knee?: number; ankle?: number}
export interface PoseLike {
  pos?: V3; rotY?: number; rootPitch?: number; torsoPitch?: number;
  headPitch?: number; headYaw?: number; headRoll?: number;
  armL?: ArmP; armR?: ArmP; legL?: LegP; legR?: LegP;
}
export interface AABB {name: string; min: V3; max: V3; seatTop?: number} // seatTop: declared sitting surface (soft blanket/chair seat)
export interface Contact {limb: 'handL'|'handR'|'footL'|'footR'; target: V3; tol?: number; label: string}
export interface PoseCase {
  scene: string; character: string; scale?: number; pose: PoseLike;
  furniture?: AABB[]; contacts?: Contact[];
  groundY?: number;            // declared support height under feet (default 0)
  airborne?: boolean;          // skip ground check (jumping/sitting feet dangling declared)
  expectFail?: string;         // regression case: must produce a failure containing this text
}
export interface Issue {scene: string; character: string; limb: string; object: string; detail: string; severity: 'fail'|'warn'}

// ---- tiny vec/mat (THREE Euler XYZ order) ----
const add=(a:V3,b:V3):V3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a:V3,b:V3):V3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a:V3,s:number):V3=>[a[0]*s,a[1]*s,a[2]*s];
const dot=(a:V3,b:V3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=(a:V3)=>Math.hypot(a[0],a[1],a[2]);
type M=[V3,V3,V3]; // rows
const mMul=(m:M,v:V3):V3=>[dot(m[0],v),dot(m[1],v),dot(m[2],v)];
const mComp=(a:M,b:M):M=>[0,1,2].map(i=>[dot(a[i],[b[0][0],b[1][0],b[2][0]]),
  dot(a[i],[b[0][1],b[1][1],b[2][1]]),dot(a[i],[b[0][2],b[1][2],b[2][2]])]) as M;
const rotX=(t:number):M=>[[1,0,0],[0,Math.cos(t),-Math.sin(t)],[0,Math.sin(t),Math.cos(t)]];
const rotY=(t:number):M=>[[Math.cos(t),0,Math.sin(t)],[0,1,0],[-Math.sin(t),0,Math.cos(t)]];
const rotZ=(t:number):M=>[[Math.cos(t),-Math.sin(t),0],[Math.sin(t),Math.cos(t),0],[0,0,1]];
const euler=(e:V3):M=>mComp(rotX(e[0]),mComp(rotY(e[1]),rotZ(e[2]))); // THREE 'XYZ'
interface Frame {p: V3; m: M}
const IDENT: M=[[1,0,0],[0,1,0],[0,0,1]];
const child=(f:Frame,off:V3,e:V3=[0,0,0]):Frame=>({p:add(f.p,mMul(f.m,off)),m:mComp(f.m,euler(e))});
const at=(f:Frame,off:V3):V3=>add(f.p,mMul(f.m,off));

// ---- skeleton FK (offsets copied from character.tsx) ----
export interface Skeleton {
  shoulderL:V3; elbowL:V3; wristL:V3; palmL:V3; fingerL:V3;
  shoulderR:V3; elbowR:V3; wristR:V3; palmR:V3; fingerR:V3;
  hipL:V3; kneeL:V3; ankleL:V3; soleL:number; toeL:V3;
  hipR:V3; kneeR:V3; ankleR:V3; soleR:number; toeR:V3;
  torsoC:V3; torsoHalf:V3; headC:V3; headHalf:V3; hipsC:V3; hipsHalf:V3;
  torsoM:M; headM:M;
}
export function skeleton(pose:PoseLike, scale=1):Skeleton{
  const root:Frame={p:pose.pos??[0,0,0],m:euler([pose.rootPitch??0,pose.rotY??0,0])};
  const S=(v:V3):V3=>mul(v,scale);
  const arm=(side:1|-1,p:ArmP)=>{
    // torso group at y .50 pitch, arm group offset y -.50 inside it
    const torso=child(root,S([0,0.50,0]),[pose.torsoPitch??0.03,0,0]);
    const base=child(torso,S([0,-0.50,0]));
    const sh=child(base,S([side*0.32,0.945,0]),p.shoulder??[0,0,side*0.10]);
    const el=child(sh,S([0,-0.345,0]),[p.elbow??-0.12,0,0]);
    const wr=child(el,S([0,-0.25,0]),p.wrist??[0,0,0]);
    return {shoulder:sh.p,elbow:el.p,wrist:wr.p,
      palm:at(wr,S([0,-0.075,0])),finger:at(wr,S([0,-0.30,0.02]))};
  };
  const leg=(side:1|-1,p:LegP)=>{
    const hip=child(root,S([side*0.165,0.50,0]),p.hip??[0,0,side*0.02]);
    const knee=child(hip,S([0,-0.26,0]),[p.knee??0,0,0]);
    const ank=child(knee,S([0,-0.215,0]),[p.ankle??0,0,0]);
    const solePts=[at(ank,S([0,-0.1125,0.23])),at(ank,S([0,-0.1125,-0.13]))];
    return {hip:hip.p,knee:knee.p,ankle:ank.p,
      sole:Math.min(solePts[0][1],solePts[1][1]),toe:at(ank,S([0,-0.06,0.24]))};
  };
  const torso=child(root,S([0,0.50,0]),[pose.torsoPitch??0.03,0,0]);
  const headBase=child(torso,S([0,0.60,0]),
    [pose.headPitch??0.06,pose.headYaw??0,pose.headRoll??0]);
  const aL=arm(1,pose.armL??{}),aR=arm(-1,pose.armR??{});
  const lL=leg(1,pose.legL??{}),lR=leg(-1,pose.legR??{});
  return {
    shoulderL:aL.shoulder,elbowL:aL.elbow,wristL:aL.wrist,palmL:aL.palm,fingerL:aL.finger,
    shoulderR:aR.shoulder,elbowR:aR.elbow,wristR:aR.wrist,palmR:aR.palm,fingerR:aR.finger,
    hipL:lL.hip,kneeL:lL.knee,ankleL:lL.ankle,soleL:lL.sole,toeL:lL.toe,
    hipR:lR.hip,kneeR:lR.knee,ankleR:lR.ankle,soleR:lR.sole,toeR:lR.toe,
    torsoC:at(torso,S([0,0.28,0])),torsoHalf:S([0.28,0.26,0.19]),
    headC:at(headBase,S([0,0.34,0])),headHalf:S([0.36,0.36,0.30]),
    hipsC:at(torso,S([0,0.02,0])),hipsHalf:S([0.26,0.10,0.19]),torsoM:torso.m,headM:headBase.m,
  };
}

// ---- distance helpers ----
function segSegDist(p1:V3,p2:V3,p3:V3,p4:V3):number{
  const d1=sub(p2,p1),d2=sub(p4,p3),r=sub(p1,p3);
  const a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,r);
  let s=0,t=0;
  if(a>1e-9&&e>1e-9){const b=dot(d1,d2),c=dot(d1,r),den=a*e-b*b;
    s=den>1e-9?Math.min(1,Math.max(0,(b*f-c*e)/den)):0;
    t=(b*s+f)/e; if(t<0){t=0;s=Math.min(1,Math.max(0,-c/a));}
    else if(t>1){t=1;s=Math.min(1,Math.max(0,(b-c)/a));}}
  return len(sub(add(p1,mul(d1,s)),add(p3,mul(d2,t))));
}
function pointBoxDist(p:V3,c:V3,half:V3):number{
  const d=[Math.abs(p[0]-c[0])-half[0],Math.abs(p[1]-c[1])-half[1],Math.abs(p[2]-c[2])-half[2]];
  return Math.hypot(Math.max(d[0],0),Math.max(d[1],0),Math.max(d[2],0));
}
// capsule (segment+r) vs axis-aligned box: sampled along segment (approx)
function capsuleBoxPen(a:V3,b:V3,r:number,c:V3,half:V3,skipStart=0):number{
  let worst=-Infinity;
  for(let i=0;i<=24;i++){const t=skipStart+(1-skipStart)*i/24;
    const p=add(a,mul(sub(b,a),t));
    const inside=Math.abs(p[0]-c[0])<half[0]&&Math.abs(p[1]-c[1])<half[1]&&Math.abs(p[2]-c[2])<half[2];
    const pen=inside?r+Math.min(half[0]-Math.abs(p[0]-c[0]),half[1]-Math.abs(p[1]-c[1]),half[2]-Math.abs(p[2]-c[2]))
      :r-pointBoxDist(p,c,half);
    worst=Math.max(worst,pen);}
  return worst; // >0 means penetration depth
}

function capsuleObbPen(a:V3,b:V3,r:number,c:V3,half:V3,m:M,skipStart=0):number{
  // world->local: transpose rotation (m rows are basis images)
  const inv=(p:V3):V3=>{const d=sub(p,c);
    return [d[0]*m[0][0]+d[1]*m[1][0]+d[2]*m[2][0],
            d[0]*m[0][1]+d[1]*m[1][1]+d[2]*m[2][1],
            d[0]*m[0][2]+d[1]*m[1][2]+d[2]*m[2][2]];};
  return capsuleBoxPen(inv(a),inv(b),r,[0,0,0],half,skipStart);
}
const LIMITS:{[k:string]:[number,number]}={
  elbow:[-2.45,0.05], knee:[-0.05,2.30], ankle:[-0.9,0.9],
  shoulderPitch:[-3.1,1.2], shoulderRoll:[-2.9,2.9],
  hipPitch:[-2.6,1.4], headPitch:[-0.7,0.9], headYaw:[-1.2,1.2],
};
export function validatePose(c:PoseCase):Issue[]{
  const issues:Issue[]=[]; const sc=c.scale??1; const sk=skeleton(c.pose,sc);
  const push=(limb:string,object:string,detail:string,severity:'fail'|'warn'='fail')=>
    issues.push({scene:c.scene,character:c.character,limb,object,detail,severity});
  // joint limits
  const chk=(name:string,v:number|undefined,lim:[number,number])=>{
    if(v!==undefined&&(v<lim[0]||v>lim[1]))
      push(name,'joint-limit',`${name}=${v.toFixed(2)} outside [${lim[0]},${lim[1]}]`);};
  for(const s of ['L','R'] as const){
    const a=s==='L'?c.pose.armL:c.pose.armR, l=s==='L'?c.pose.legL:c.pose.legR;
    chk(`elbow${s}`,a?.elbow,LIMITS.elbow); chk(`knee${s}`,l?.knee,LIMITS.knee);
    chk(`ankle${s}`,l?.ankle,LIMITS.ankle);
    chk(`shoulder${s}.pitch`,a?.shoulder?.[0],LIMITS.shoulderPitch);
    chk(`shoulder${s}.roll`,a?.shoulder?.[2],LIMITS.shoulderRoll);
    chk(`hip${s}.pitch`,l?.hip?.[0],LIMITS.hipPitch);
  }
  chk('headPitch',c.pose.headPitch,LIMITS.headPitch);
  chk('headYaw',c.pose.headYaw,LIMITS.headYaw);
  // limb capsules: [name, a, b, radius, skipStartFrac]
  const caps:[string,V3,V3,number,number][]=[
    ['upperArmL',sk.shoulderL,sk.elbowL,0.105*sc,0.30],
    ['forearmL',sk.elbowL,sk.wristL,0.085*sc,0.12],
    ['handL',sk.wristL,sk.fingerL,0.075*sc,0],
    ['upperArmR',sk.shoulderR,sk.elbowR,0.105*sc,0.30],
    ['forearmR',sk.elbowR,sk.wristR,0.085*sc,0.12],
    ['handR',sk.wristR,sk.fingerR,0.075*sc,0],
    ['thighL',sk.hipL,sk.kneeL,0.14*sc,0.25],
    ['shinL',sk.kneeL,sk.ankleL,0.135*sc,0.10],
    ['thighR',sk.hipR,sk.kneeR,0.14*sc,0.25],
    ['shinR',sk.ankleR,sk.kneeR,0.135*sc,0.10],
  ];
  const body:[string,V3,V3,M][]=[['torso',sk.torsoC,sk.torsoHalf,sk.torsoM],
    ['head',sk.headC,sk.headHalf,sk.headM],['hips',sk.hipsC,sk.hipsHalf,sk.torsoM]];
  for(const [name,a,b,r,skip] of caps){
    for(const [bn,cen,half,bm] of body){
      // thighs legitimately meet hips; upper arms meet torso at shoulder
      if(bn==='hips'&&name.startsWith('thigh')) continue;
      if(bn==='torso'&&name.startsWith('thigh')) continue;
      if(bn==='hips'&&name.startsWith('shin')) continue; // knee sits in front of hips when seated
      const pen=capsuleObbPen(a,b,r*0.78,cen,half,bm,bn==='torso'&&name.startsWith('upperArm')?0.55:skip); // shoulder joint is embedded in torso
      if(pen>0.028) push(name,bn,`penetrates ${bn} by ~${(pen*100).toFixed(1)}cm`);
    }
    for(const f of c.furniture??[]){
      const cen=mul(add(f.min,f.max),0.5),half=mul(sub(f.max,f.min),0.5);
      const pen=capsuleBoxPen(a,b,r*0.9,cen,half,skip);
      if(f.seatTop!==undefined&&name.startsWith('thigh')){
        // thigh underside rests/compresses a soft seat; deep sink still fails
        if(pen>0.11) push(name,f.name,`thigh sinks ${(pen*100).toFixed(1)}cm into seat ${f.name}`);
        else if(pen>0.03) push(name,f.name,`thigh seat contact compression ~${(pen*100).toFixed(1)}cm`,'warn');
      }else if(pen>0.015) push(name,f.name,`penetrates ${f.name} by ~${(pen*100).toFixed(1)}cm`);
    }
  }
  // limb vs non-adjacent limb
  const adjacent=(x:string,y:string)=>{
    const chain=(n:string)=>n.endsWith('L')?'L':'R';
    if(chain(x)!==chain(y)) return false;
    const order=['upperArm','forearm','hand','thigh','shin'];
    const ix=order.findIndex(o=>x.startsWith(o)),iy=order.findIndex(o=>y.startsWith(o));
    return Math.abs(ix-iy)<=1;};
  for(let i=0;i<caps.length;i++)for(let j=i+1;j<caps.length;j++){
    const [n1,a1,b1,r1]=caps[i],[n2,a2,b2,r2]=caps[j];
    if(adjacent(n1,n2)) continue;
    // hands may meet (clasp/carry): warn only on deep overlap
    const d=segSegDist(a1,b1,a2,b2),pen=(r1+r2)*0.82-d;
    if(pen>0.03) push(n1,n2,`limbs overlap by ~${(pen*100).toFixed(1)}cm`,
      n1.startsWith('hand')&&n2.startsWith('hand')?'warn':'fail');
  }
  // body volumes (hips/torso/head) vs furniture: the seated-through-bed
  // defect (2026-12-20) passed because only limbs were checked. Hips
  // bottom must rest ON a declared seatTop, never sink through it.
  const hipsBottom = sk.hipsC[1] - sk.hipsHalf[1];
  for(const f of c.furniture??[]){
    if(f.seatTop!==undefined){
      const sink=f.seatTop-hipsBottom;
      if(sink>0.025) push('hips',f.name,`hips sink ${(sink*100).toFixed(1)}cm BELOW seat top ${f.seatTop}`);
      else if(sink<-0.06) push('hips',f.name,`hips float ${(-sink*100).toFixed(1)}cm above seat top`,'warn');
    }
    for(const [bn,cen,half,bm] of body){
      // sample body-box corners (world) inside furniture AABB
      let worst=0;
      for(const sx of [-1,1])for(const sy of [-1,1])for(const sz of [-1,1]){
        const corner=add(cen,mMul(bm,[sx*half[0],sy*half[1],sz*half[2]]));
        if(corner[0]>f.min[0]&&corner[0]<f.max[0]&&corner[1]>f.min[1]&&corner[1]<f.max[1]&&corner[2]>f.min[2]&&corner[2]<f.max[2]){
          const d=Math.min(corner[0]-f.min[0],f.max[0]-corner[0],corner[1]-f.min[1],f.max[1]-corner[1],corner[2]-f.min[2],f.max[2]-corner[2]);
          worst=Math.max(worst,d);
        }
      }
      // sitting contact: hips resting on seat surface is contact, not penetration,
      // as long as hips bottom is not below seatTop-2.5cm (checked above)
      if(bn==='hips'&&f.seatTop!==undefined&&hipsBottom>=f.seatTop-0.025) continue;
      if(worst>0.02) push(bn,f.name,`body penetrates ${f.name} by ~${(worst*100).toFixed(1)}cm`);
    }
  }
  // ground contact
  if(!c.airborne){
    const g=c.groundY??0;
    for(const [n,sole] of [['footL',sk.soleL],['footR',sk.soleR]] as const){
      if(sole<g-0.012) push(n,'ground',`sole ${((g-sole)*100).toFixed(1)}cm BELOW support`);
      else if(sole>g+0.035) push(n,'ground',`sole floats ${((sole-g)*100).toFixed(1)}cm above support`,'warn');
    }
  }
  // declared contacts
  const points:{[k:string]:V3}={handL:sk.palmL,handR:sk.palmR,footL:sk.toeL,footR:sk.toeR};
  for(const ct of c.contacts??[]){
    const d=len(sub(points[ct.limb],ct.target)),tol=ct.tol??0.09;
    if(d>tol) push(ct.limb,ct.label,
      `contact missed by ${(d*100).toFixed(0)}cm (tol ${(tol*100).toFixed(0)}cm)`);
  }
  return issues;
}
export function runCases(cases:PoseCase[]):{report:string;failures:number;regressionOk:boolean}{
  let failures=0,regressionOk=true; const lines:string[]=[];
  for(const c of cases){
    const issues=validatePose(c);
    const fails=issues.filter(i=>i.severity==='fail');
    if(c.expectFail){
      const hit=fails.some(i=>`${i.limb} ${i.object} ${i.detail}`.includes(c.expectFail!));
      lines.push(`${hit?'PASS(regression caught)':'FAIL(regression MISSED)'} ${c.scene}/${c.character}: ${fails.map(i=>`${i.limb}->${i.object}`).join(', ')||'no failure'}`);
      if(!hit){regressionOk=false;failures++;}
    }else if(fails.length){
      failures+=fails.length;
      lines.push(`FAIL ${c.scene}/${c.character}:`);
      for(const i of issues) lines.push(`  [${i.severity}] ${i.limb} vs ${i.object}: ${i.detail}`);
    }else{
      lines.push(`PASS ${c.scene}/${c.character}${issues.length?` (warn: ${issues.map(i=>`${i.limb} ${i.detail}`).join('; ')})`:''}`);
    }
  }
  return {report:lines.join('\n'),failures,regressionOk};
}
