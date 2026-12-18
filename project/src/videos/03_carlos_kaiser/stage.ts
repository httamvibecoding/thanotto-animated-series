// EP2 staging — Carlos Kaiser, the FULL voice-led timeline (2286 f @30fps).
// Every beat lands on a measured VO anchor (VO_TIMING_PLAN.md):
//   punch impact f34 (1.12 s) - pen on contract lf22 office (5.09 s) - smile
//   drop lf178 office (10.29 s) - kick f395 / scream lf91 training (14.72 s) -
//   hero sits on "bench" lf140 bench (25.87 s) - phone out lf58-112 locker,
//   Madrid shout lf175-258 (34.10-36.88 s), plastic reveal lf322+ (39.21 s) -
//   bigger contract rival lf82 (43.07 s) - owner rage tunnel lf55 (46.54 s) -
//   coach shout sideline lf71 (52.54 s) - fraud CU peak lf129 (58.69 s) -
//   leap lf63-93, crowd contact f1884 (62.8 s) - red card lf59 redcard (67.41 s)
//   - cut at 76.17 s mid-"single".
// Stadium shots use the stadium kit's coordinates (pitch z 6..16, fence 6.45,
// tiers behind); club shots use the room plan (cast line z ~7.4, wall z 3.8).
import {TOTAL, shotAt, S, type V3} from '../../engine/core/clock';
import {PersonP, seq} from '../../engine/chars/rig';
import type {ActName} from '../../engine/chars/rig';
import type {Who, ExprName} from '../../engine/chars/charparts';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {CROWD_Z, TIER_Y} from '../../engine/kits/stadium/stadium';
import {contractPose, bigContractPose, phoneGrip, phonePose, REF_STOP} from './props';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};

const empty = (people: PersonP[]): Stage => ({people, carts: [], extra: [], cars: [], meters: [], things: {} as Things, clock: 0, nStoryCars: 0});
const FAN_P: V3 = [1.25, TIER_Y(0), CROWD_Z(0)];
const FAN_FACE: V3 = [FAN_P[0], FAN_P[1] + 1.42, FAN_P[2]];

/* ---------------- stadium crowd (spec precomputed once) ---------------- */
const CROWD_WHO: Who[] = ['goldman', 'woman', 'man', 'grandma', 'youngman', 'youngwoman', 'shopper', 'shopper2', 'magee', 'preacher',
  'rancher', 'cop', 'nurse', 'teacher', 'banker', 'oldman', 'paperboy', 'mechanic', 'baker', 'kid'];
const CROWD_ACTS: ActName[] = ['cheer', 'bounce', 'clap', 'wave', 'idle'];
type CrowdSpec = {who: Who; p: V3; act: ActName; expr: ExprName; seed: number};
const CROWD: CrowdSpec[] = (() => {
  const out: CrowdSpec[] = []; let n = 0;
  const push = (tier: number, x: number) => {
    out.push({who: CROWD_WHO[n % CROWD_WHO.length], p: [x, TIER_Y(tier), CROWD_Z(tier)], act: CROWD_ACTS[n % CROWD_ACTS.length], expr: n % 3 === 0 ? 'happy' : 'grin', seed: 100 + n});
    n++;
  };
  for (const x of [-5.5, -4.6, -3.7, -2.8, -1.9, -1.0, 3.1, 4.0, 4.9, 5.8]) push(0, x);
  for (let t = 1; t <= 4; t++) for (let x = -5.85; x <= 5.86; x += 1.3) push(t, x + (t % 2 ? 0.2 : -0.1));
  return out;
})();
type CrowdMode = 'cheer' | 'shock' | 'calm';
const crowd = (mode: CrowdMode, shift?: (c: CrowdSpec) => V3): PersonP[] => CROWD.map((c): PersonP => {
  const p = shift ? shift(c) : c.p;
  return mode === 'cheer'
    ? {who: c.who, p, act: c.act, expr: c.expr, seed: c.seed, bg: true}
    : mode === 'shock'
      ? {who: c.who, p, act: 'idle', expr: 'shock', seed: c.seed, bg: true}
      : {who: c.who, p, act: 'idle', expr: 'happy', seed: c.seed, bg: true};
});
/** CLIPFIX v2 (leap shot): the tier-1 member at x 0.85 stands directly behind the
 *  brawl contact point — the impact burst + flailing arms crossed his face.
 *  Shift him right, behind the fan's head, where crowd layering hides the join. */
const LEAP_CROWD_SHIFT = (c: CrowdSpec): V3 =>
  (c.p[1] === TIER_Y(1) && Math.abs(c.p[0] - 0.85) < 0.05 ? [1.40, c.p[1], c.p[2]] : c.p);
/** CLIPFIX v2: brawl positions after the punch lands — the pair recoils apart
 *  (hero back-left, fan stumbled right-back) so the held slap/push cycles can
 *  no longer reach across a face (was hero [0.58,0.5,5.9] vs fan x 1.31 z 5.60:
 *  push fists rested ON the fan's cheek for seconds). */
const BRAWL_HERO_P: V3 = [0.40, 0.45, 5.95];
const BRAWL_FAN_P: V3 = [1.54, TIER_Y(0), CROWD_Z(0) - 0.20];

/* ---------------- shot 1: HOOK (stadium) ---------------- */
function hook(f: number): PersonP[] {
  const ft = Math.min(f, 34);                       // the stadium freezes on impact
  let hero: PersonP;
  if (ft < 2) hero = {who: 'kaiser', p: [-2.35, 0, 7.15], act: 'idle', expr: 'angry', view: 'side', dir: 1, gaze: FAN_FACE, seed: 11};
  else if (ft < 10) hero = {who: 'kaiser', p: [-2.35 + 2.05 * ((ft - 2) / 8), 0, 7.15], act: 'walk', expr: 'rage', pace: 3.2, view: 'side', dir: 1, gaze: FAN_FACE, seed: 11};
  else {
    const u = Math.min(1, (ft - 10) / 24);
    hero = {who: 'kaiser', p: [-0.30 + 0.88 * u, 0.68 * u + 3.8 * u * (1 - u), 7.15 - 1.25 * u], act: 'punch', lf: ft - 10, expr: 'rage', pace: 2.7, view: 'side', dir: 1, gaze: FAN_FACE, seed: 11};
    if (ft < 14) { hero.from = {act: 'walk'}; hero.k = Math.max(0, (ft - 10) / 4); }
  }
  const hit = ft >= 34;
  const fan: PersonP = hit
    ? {who: 'fanpunk', p: [FAN_P[0] + 0.08, FAN_P[1], FAN_P[2] - 0.07], act: 'idle', expr: 'shock', headPitch: -0.5, turn: -0.35, seed: 7}
    : {who: 'fanpunk', p: FAN_P, act: 'cheer', expr: 'grin', gaze: 'cam', seed: 7};
  const nb = (who: Who, x: number, seed: number): PersonP => ({
    who, p: [x + (hit ? (x < FAN_P[0] ? -0.04 : 0.04) : 0), TIER_Y(0), CROWD_Z(0) - (hit ? 0.07 : 0)],
    act: hit ? 'idle' : 'bounce', expr: hit ? 'shock' : 'happy', headPitch: hit ? -0.18 : 0, gaze: 'cam', seed, bg: true,
  });
  return [hero, fan, nb('shopper', 0.35, 21), nb('man', 2.15, 22), ...crowd('cheer')];
}

/* ---------------- shot 2: OFFICE (signing) ---------------- */
function office(f: number): PersonP[] {
  const lf = f - S('office');
  const owner: PersonP = {who: 'banker', p: [-0.4, 0, 6.7], view: 'front', gaze: [0.85, 1.42, 7.7], seed: 31,
    ...seq(lf, [[0, 'present', 'happy'], [40, 'clap', 'happy'], [120, 'idle', 'happy']])};
  const signing = lf >= 22 && lf < 36;
  const hero: PersonP = {who: 'kaiser', p: [0.85, 0, 7.7], view: 'front', seed: 11,
    gaze: lf < 120 ? [-0.4, 1.42, 6.7] : lf < 178 ? 'cam' : undefined,
    headPitch: signing ? 0.32 : 0,
    ...(signing ? {gripHand: {side: 'R' as const, target: contractPose(f).pen, k: 1}} : {}),
    ...seq(lf, [[0, 'proud', 'smug'], [22, 'pull', 'smug'], [36, 'proud', 'smug'], [120, 'proud', 'smirk'], [178, 'slump', 'sad']])};
  return [owner, hero];
}

/* ---------------- shot 3: TRAINING (the one kick) ---------------- */
function training(f: number): PersonP[] {
  const lf = f - S('training');
  const hero: PersonP = {who: 'kaiser', p: [lf >= 38 && lf < 45 ? 0.3 + 0.25 * ((lf - 38) / 7) : lf >= 45 ? 0.55 : 0.3, 0, 7.4], view: 'front', seed: 11,
    headPitch: lf >= 45 && lf < 91 ? 0.35 : lf >= 91 && lf < 125 ? -0.3 : 0,
    gaze: lf >= 45 ? [0.78, 0.2, 7.75] : undefined,
    ...seq(lf, [[0, 'idle', 'smug'], [20, 'flex', 'smug'], [38, 'walk', 'smug'], [45, 'pull', 'shock'], [125, 'slump', 'tired']])};
  if (hero.act === 'walk') hero.pace = 3;
  const mate = (who: Who, x: number, seed: number): PersonP => lf < 95
    ? {who, p: [x + Math.sin(lf / 22 + seed) * 0.3, 0, 8.8], act: 'walk', expr: 'happy', pace: 1.8, view: 'front', seed}
    : {who, p: [x, 0, 8.8], act: 'idle', expr: 'worried', gaze: [0.55, 1.2, 7.4], seed};
  return [hero, mate('mate1', -2.2, 41), mate('mate2', 2.6, 42)];
}

/* ---------------- shot 4: DOCTOR (same pitch) ---------------- */
function doctor(f: number): PersonP[] {
  const lf = f - S('doctor');
  const hero: PersonP = {who: 'kaiser', p: [0.55, -0.3, 7.5], view: 'front', sit: true, seed: 11,   // p.y sunk: sit() pins hips 0.5 above the origin, so -0.3 puts him on the ground
    gaze: lf >= 81 && lf < 110 ? 'cam' : [-0.95, 1.3, 7.3],
    ...seq(lf, [[0, 'tired', 'sad'], [81, 'tired', 'smirk'], [110, 'tired', 'sad']])};
  const doc: PersonP = lf < 45
    ? {who: 'warren', p: [-3.6 + 2.65 * (lf / 45), 0, 7.3], act: 'walk', expr: 'worried', pace: 2.2, view: 'side', dir: 1, seed: 32}
    : {who: 'warren', p: [-0.95, 0, 7.3], view: 'front', headPitch: lf < 100 ? 0.3 : 0, gaze: [0.55, 0.9, 7.5], seed: 32,
      ...seq(lf, [[45, 'think', 'worried'], [115, 'shrug', 'worried']])};
  const mate: PersonP = {who: 'mate1', p: [2.4, 0, 8.8], act: 'idle', expr: 'worried', gaze: [0.55, 1.0, 7.5], seed: 41};
  return [hero, doc, mate];
}

/* ---------------- shot 5: BENCH (rain) ---------------- */
function bench(f: number): PersonP[] {
  const lf = f - S('bench');
  const lap = (off: number, z: number, seed: number): PersonP => {
    const u = (lf + off) % 480, go = u < 240;
    const x = go ? -4.6 + 9.2 * (u / 240) : 4.6 - 9.2 * ((u - 240) / 240);
    const tired = lf >= 150;
    return {who: seed === 41 ? 'mate1' : 'mate2', p: [x, 0, z], act: tired ? 'tiredWalk' : 'walk', expr: tired ? 'tired' : 'happy', pace: tired ? 1.9 : 2.6, view: 'side', dir: go ? 1 : -1, seed};
  };
  // CLIPFIX v2: the hero's plane was z 7.3/7.25 — INSIDE the bench seat box
  // (z 7.025..7.475), so the seat board sliced across his thighs standing and
  // his hips seated. He now stays in FRONT of the bench (z 7.66/7.62, clear of
  // the seat front face 7.475): standing in front of it, sitting on its edge
  // (rig sit pins hips at y 0.5 = the seat top 0.505).
  let hero: PersonP;
  if (lf < 24) hero = {who: 'kaiser', p: [3.4 - 1.45 * (lf / 24), 0, 7.66], act: 'walk', expr: 'tired', pace: 1.8, view: 'side', dir: -1, seed: 11};
  else if (lf < 128) hero = {who: 'kaiser', p: [1.95, 0, 7.66], view: 'front', seed: 11, gaze: lf >= 90 ? 'cam' : undefined,
    ...seq(lf, [[24, 'cross', 'smug'], [70, 'idle', 'tired'], [80, 'cross', 'smug']])};
  else if (lf < 140) hero = {who: 'kaiser', p: [1.95 - 1.4 * ((lf - 128) / 12), 0, 7.66 - 0.12 * ((lf - 128) / 12)], act: 'walk', expr: 'smug', pace: 1.8, view: 'side', dir: -1, seed: 11};
  else hero = {who: 'kaiser', p: [0.55, -0.02, 7.54], view: 'front', sit: true, act: 'proud', expr: 'smug', gaze: 'cam', seed: 11};   // CLIPFIX v2b: plane 0.065 in front of the seat front face + sunk 0.02 so the hip line meets the seat top edge (contact read); z 7.62/p.y 0 read as standing in front of the bench
  return [hero, lap(0, 9.2, 41), lap(240, 8.55, 42)];
}

/* ---------------- shot 6: LOCKER (the brick phone) ---------------- */
function locker(f: number): PersonP[] {
  const lf = f - S('locker');
  const holding = lf >= 58 && lf < 336;
  const hero: PersonP = {who: 'kaiser', p: [-0.5, 0, 7.4], view: 'front', seed: 11,
    gaze: lf >= 322 ? 'cam' : undefined,
    headPitch: lf >= 175 && lf < 258 ? -0.08 : 0,
    ...(holding ? {gripHand: {side: 'L' as const, target: phoneGrip(f), k: 1}} : {}),
    ...seq(lf, [[0, 'idle', 'smug'], [37, 'lookSide', 'smug'], [58, 'pull', 'smug'], [84, 'idle', 'smug'], [112, 'talk', 'fake'], [175, 'talk', 'smug'], [258, 'idle', 'smug'], [322, 'think', 'smirk'], [336, 'idle', 'smirk']])};
  const mate1: PersonP = {who: 'mate1', p: [-1.28, 0, 7.2], view: 'front', seed: 41, turn: lf >= 37 ? 0.3 : 0,   // CLIPFIX v2: mates pulled in (-1.55/1.35 -> -1.28/0.92) so the MCU group framing can fill the frame (wide MS exposed the undrawn strip below the floor edge); mate1 stops at -1.28 so the raised brick phone (x -0.86) clears his face in the phone two-shot
    ...seq(lf, [[0, 'idle', 'happy'], [37, 'idle', 'worried'], [175, 'idle', 'surprised'], [258, 'lookSide', 'worried']])};
  const mate2: PersonP = {who: 'mate2', p: [0.92, 0, 7.2], view: 'front', seed: 42, turn: lf >= 175 ? -0.3 : lf >= 37 ? -0.2 : 0,
    ...seq(lf, [[0, 'idle', 'happy'], [37, 'idle', 'worried'], [175, 'idle', 'surprised'], [258, 'idle', 'worried']])};
  return [hero, mate1, mate2];
}

/* ---------------- shot 7: RIVAL office (the bigger contract) ---------------- */
function rival(f: number): PersonP[] {
  const lf = f - S('rival');
  const owner: PersonP = {who: 'magee', p: [-0.4, 0, 6.7], view: 'front', gaze: [0.85, 1.42, 7.7], seed: 33,
    ...seq(lf, [[0, 'present', 'happy'], [84, 'clap', 'happy']])};
  const signing = lf >= 84 && lf < 98;
  const hero: PersonP = {who: 'kaiser', p: [0.85, 0, 7.7], view: 'front', seed: 11,
    gaze: lf >= 112 ? 'cam' : [-0.4, 1.42, 6.7], headPitch: signing ? 0.32 : 0,
    ...(signing ? {gripHand: {side: 'R' as const, target: bigContractPose(f).pen, k: 1}} : {}),
    ...seq(lf, [[0, 'proud', 'smug'], [84, 'pull', 'smug'], [98, 'proud', 'smug'], [112, 'flex', 'proud']])};
  return [owner, hero];
}

/* ---------------- shot 8: TUNNEL (the furious owner) ---------------- */
function tunnel(f: number): PersonP[] {
  const lf = f - S('tunnel');
  const owner: PersonP = {who: 'banker', p: [-0.75, 0, 7.35], view: 'front', gaze: [0.75, 1.42, 7.45], seed: 31,
    ...seq(lf, [[0, 'idle', 'angry'], [55, 'point', 'rage'], [120, 'cross', 'angry']])};
  const coach: PersonP = lf < 140
    ? {who: 'gaffer', p: [0.75, 0, 7.45], view: 'front', gaze: [-0.75, 1.42, 7.35], seed: 34,
      ...seq(lf, [[0, 'slump', 'worried'], [100, 'think', 'sad']])}
    : {who: 'gaffer', p: [0.75 + 2.65 * ((lf - 140) / 24), 0, 7.45], act: 'walk', expr: 'worried', pace: 2.4, view: 'side', dir: 1, seed: 34};
  return [owner, coach];
}

/* ---------------- shot 9: SIDELINE (warm-up + the shout) ---------------- */
function sideline(f: number): PersonP[] {
  const lf = f - S('sideline');
  const hero: PersonP = {who: 'kaiser', p: [-0.6, 0, 7.15], view: 'side', dir: 1, seed: 11,
    gaze: lf >= 100 ? 'cam' : [1.35, 1.42, 7.3],
    ...seq(lf, [[0, 'bounce', 'smug'], [20, 'flex', 'smug'], [38, 'bounce', 'smug'], [71, 'idle', 'shock'], [100, 'idle', 'worried']])};
  const coach: PersonP = {who: 'gaffer', p: [1.35, 0, 7.3], view: 'side', dir: -1, seed: 34, gaze: [-0.6, 1.42, 7.15],
    ...seq(lf, [[0, 'cross', 'angry'], [71, 'point', 'angry'], [107, 'cross', 'angry']])};
  return [hero, coach, ...crowd('cheer')];
}

/* ---------------- shot 10: FRAUD (the dread CU) ---------------- */
function fraud(f: number): PersonP[] {
  const lf = f - S('fraud');
  const hero: PersonP = {who: 'kaiser', p: [-0.2, 0, 7.15], view: 'front', seed: 11, sweat: lf >= 30,
    gaze: lf >= 129 ? 'cam' : undefined,
    ...seq(lf, [[0, 'lookSide', 'worried'], [50, 'idle', 'worried'], [129, 'idle', 'shock']])};
  return [hero, ...crowd(lf >= 45 && lf < 75 ? 'cheer' : 'calm')];
}

/* ---------------- shot 11: LEAP (into the crowd, the brawl) ---------------- */
function leap(f: number): PersonP[] {
  const lf = f - S('leap');
  let hero: PersonP;
  if (lf < 20) hero = {who: 'kaiser', p: [-3.4, 0, 7.15], act: 'idle', expr: 'angry', view: 'side', dir: 1, gaze: FAN_FACE, seed: 11};
  else if (lf < 63) hero = {who: 'kaiser', p: [-3.4 + 3.1 * ((lf - 20) / 43), 0, 7.15], act: 'walk', expr: 'rage', pace: 2.9, view: 'side', dir: 1, gaze: FAN_FACE, seed: 11};
  else if (lf < 93) {
    const u = (lf - 63) / 30;
    hero = {who: 'kaiser', p: [-0.30 + 0.88 * u, 0.5 * u + 3.4 * u * (1 - u), 7.15 - 1.25 * u], act: 'punch', lf: lf - 63, expr: 'rage', pace: 2.7, view: 'side', dir: 1, gaze: FAN_FACE, seed: 11};
    if (lf < 67) { hero.from = {act: 'walk'}; hero.k = Math.max(0, (lf - 63) / 4); }
  } else hero = {who: 'kaiser', p: BRAWL_HERO_P, view: 'side', dir: 1, seed: 11,
    ...seq(lf, [[93, 'slap', 'rage'], [110, 'push', 'rage'], [128, 'slap', 'rage'], [146, 'push', 'angry']])};
  const fan: PersonP = lf < 93
    ? {who: 'fanpunk', p: FAN_P, act: 'cheer', expr: 'grin', gaze: 'cam', seed: 7}
    : {who: 'fanpunk', p: BRAWL_FAN_P, view: 'front', seed: 7,
      ...seq(lf, [[93, 'slap', 'angry'], [115, 'push', 'angry'], [140, 'slap', 'shock']])};
  const nb = (who: Who, x: number, seed: number): PersonP => lf < 93
    ? {who, p: [x, TIER_Y(0), CROWD_Z(0)], act: 'bounce', expr: 'happy', gaze: 'cam', seed, bg: true}
    : {who, p: [x, TIER_Y(0), CROWD_Z(0)], act: seed === 21 ? 'slap' : 'bounce', expr: 'shock', seed, bg: true};
  return [hero, fan, nb('shopper', 0.35, 21), nb('man', 2.15, 22), ...crowd(lf < 93 ? 'cheer' : lf < 125 ? 'shock' : 'cheer', LEAP_CROWD_SHIFT)];
}

/* ---------------- shot 12: RED CARD (the hold) ---------------- */
function redcard(f: number): PersonP[] {
  const lf = f - S('redcard');
  const frozen = lf >= 59;
  const hero: PersonP = frozen
    ? {who: 'kaiser', p: BRAWL_HERO_P, act: 'idle', expr: 'shock', view: 'side', dir: 1, gaze: [REF_STOP[0] + 0.3, 1.88, REF_STOP[2]], seed: 11}
    : {who: 'kaiser', p: BRAWL_HERO_P, view: 'side', dir: 1, seed: 11, ...seq(lf, [[0, 'push', 'angry'], [30, 'slap', 'angry']])};
  const fan: PersonP = frozen
    ? {who: 'fanpunk', p: BRAWL_FAN_P, act: 'idle', expr: 'shock', seed: 7}
    : {who: 'fanpunk', p: BRAWL_FAN_P, view: 'front', seed: 7, ...seq(lf, [[0, 'push', 'angry'], [35, 'idle', 'shock']])};
  const ref: PersonP = lf < 55
    ? {who: 'ref', p: [-4.6 + 2.9 * (lf / 55), 0, 7.15], act: 'walk', expr: 'angry', pace: 2.4, view: 'side', dir: 1, seed: 35}
    : lf < 59
      ? {who: 'ref', p: REF_STOP, act: 'idle', expr: 'angry', view: 'side', dir: 1, seed: 35}
      : {who: 'ref', p: REF_STOP, act: 'cheer', expr: 'angry', view: 'front', lf: lf - 59, seed: 35};   // 'point' never raises a visible arm in this rig — cheer throws both arms up, the card rides his right hand
  const nb = (who: Who, x: number, seed: number): PersonP => ({who, p: [x, TIER_Y(0), CROWD_Z(0)], act: frozen ? 'idle' : 'bounce', expr: 'shock', seed, bg: true});
  return [hero, fan, ref, nb('shopper', 0.35, 21), nb('man', 2.15, 22), ...crowd(frozen ? 'shock' : 'cheer')];
}

/* ---------------- shot 13: FINALE (the smirk, cut mid-sentence) ---------------- */
function finale(f: number): PersonP[] {
  const lf = f - S('finale');
  const hero: PersonP = {who: 'kaiser', p: [0.35, TIER_Y(0), CROWD_Z(0)], view: 'front', gaze: 'cam', headPitch: -0.05, seed: 11,
    ...seq(lf, [[0, 'idle', 'smug'], [60, 'idle', 'grin'], [100, 'wink', 'grin'], [112, 'idle', 'grin']])};
  const fan: PersonP = {who: 'fanpunk', p: FAN_P, act: 'idle', expr: 'tired', headPitch: 0.2, seed: 7};
  const nb = (who: Who, x: number, seed: number): PersonP => ({who, p: [x, TIER_Y(0), CROWD_Z(0)], act: 'idle', expr: 'happy', seed, bg: true});
  return [hero, fan, nb('shopper', -0.55, 21), nb('man', 2.15, 22), ...crowd('calm')];
}

export function stage(f: number): Stage {
  switch (shotAt(f).name) {
    case 'hook': return empty(hook(f));
    case 'office': return empty(office(f));
    case 'training': return empty(training(f));
    case 'doctor': return empty(doctor(f));
    case 'bench': return empty(bench(f));
    case 'locker': return empty(locker(f));
    case 'rival': return empty(rival(f));
    case 'tunnel': return empty(tunnel(f));
    case 'sideline': return empty(sideline(f));
    case 'fraud': return empty(fraud(f));
    case 'leap': return empty(leap(f));
    case 'redcard': return empty(redcard(f));
    default: return empty(finale(f));
  }
}
