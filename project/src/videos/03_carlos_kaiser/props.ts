// EP2 story props — pose functions shared by stage.ts (grip targets) and
// set.tsx (the meshes), so the hand and the prop can never drift apart.
// All timing is in GLOBAL frames of the voice-led timeline (2286 f).
import type {V3} from '../../engine/core/clock';
import {S} from '../../engine/core/clock';

const cl01 = (x: number) => Math.min(1, Math.max(0, x));
const sm = (x: number) => { x = cl01(x); return x * x * (3 - 2 * x); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/* ---------------- the giant brick toy phone (locker shot) ---------------- */
export const PHONE_BAG: V3 = [0.42, 0.2, 7.62];            // inside the kit bag at the hero's feet
export const PHONE_EAR: V3 = [-0.86, 1.34, 7.55];            // pressed to the hero's ear (hero at -0.5, 0, 7.4) — proud of the head disc + in front of the face plane, or the head hides it
export const PHONE_CHEST: V3 = [-0.28, 1.0, 7.62];         // lowered for the plastic reveal — IN FRONT of the torso or he hides it
export function phonePose(f: number): {p: V3; rz: number; visible: boolean} {
  const lf = f - S('locker');
  if (lf < 58) return {p: PHONE_BAG, rz: 0.5, visible: false};
  if (lf < 112) {                                          // pull out + raise to the ear
    const u = sm((lf - 58) / 54);
    const arc: V3 = [lerp(PHONE_BAG[0], PHONE_EAR[0], u), lerp(PHONE_BAG[1], PHONE_EAR[1], u) + Math.sin(u * Math.PI) * 0.22, lerp(PHONE_BAG[2], PHONE_EAR[2], u)];
    return {p: arc, rz: lerp(0.5, 0.12, u), visible: true};
  }
  if (lf < 322) return {p: PHONE_EAR, rz: 0.18, visible: true};
  if (lf < 336) {                                          // lower it and stare at it (the reveal)
    const u = sm((lf - 322) / 14);
    return {p: lerp3(PHONE_EAR, PHONE_CHEST, u), rz: lerp(0.18, -0.2, u), visible: true};
  }
  // the squeeze: a tiny plastic wobble while he stares at it
  const w = Math.sin((lf - 336) * 1.7) * 0.03 * Math.max(0, 1 - (lf - 336) / 22);
  return {p: PHONE_CHEST, rz: -0.2 + w, visible: true};
}
export const phoneGrip = (f: number): V3 => { const q = phonePose(f); return [q.p[0] + 0.02, q.p[1] - 0.2, q.p[2] + 0.03]; };

/* ---------------- the ball ---------------- */
export function ballPose(f: number): {p: V3; visible: boolean} {
  if (f >= S('training') && f < S('doctor')) {
    const kickF = S('training') + 44;                      // "kicks the ball once" (13.14 s)
    if (f < kickF) return {p: [0.78, 0.14, 7.75], visible: true};
    const t = (f - kickF) / 30;
    if (t < 0.76) return {p: [0.78 + 3.2 * t, 0.14 + 2.6 * t - 3.4 * t * t, 7.75 - 1.2 * t], visible: true};
    return {p: [3.21, 0.14, 6.84], visible: true};
  }
  if (f >= S('doctor') && f < S('bench')) return {p: [3.21, 0.14, 6.84], visible: true};
  if (f >= S('sideline') && f < S('finale')) return {p: [0.3, 0.14, 7.5], visible: true};
  return {p: [0, -1, 0], visible: false};
}

/* ---------------- contracts + pen ---------------- */
/** office contract: slides from the owner to the hero, pen scribbles on "signed" (5.09 s) */
export function contractPose(f: number): {p: V3; pen: V3; penDown: boolean} {
  const lf = f - S('office');
  const slide = sm((lf - 8) / 14);
  const p: V3 = [lerp(-0.35, 0.55, slide), 0.86, lerp(6.8, 6.98, slide)];
  const signing = lf >= 22 && lf < 36;
  const pen: V3 = signing
    ? [p[0] + Math.sin(lf * 2.1) * 0.07, 0.9, p[2] + 0.08 + Math.cos(lf * 1.7) * 0.05]
    : [1.25, 0.88, 6.68];
  return {p, pen, penDown: signing};
}
/** rival office: the EVEN BIGGER contract lands at 43.07 s (rival lf 82) */
export function bigContractPose(f: number): {p: V3; pen: V3; penDown: boolean} {
  const lf = f - S('rival');
  const slide = sm((lf - 68) / 14);
  const p: V3 = [lerp(-0.4, 0.5, slide), 0.86, lerp(6.8, 6.98, slide)];
  const signing = lf >= 84 && lf < 98;
  const pen: V3 = signing
    ? [p[0] + Math.sin(lf * 2.3) * 0.08, 0.9, p[2] + 0.08 + Math.cos(lf * 1.9) * 0.05]
    : [1.25, 0.88, 6.68];
  return {p, pen, penDown: signing};
}

/* ---------------- the red card ---------------- */
export const REDCARD_F = S('redcard') + 59;                // raised on "red" (67.41 s)
export const REF_STOP: V3 = [-1.7, 0, 7.0];
export const redCardPose = (f: number): {p: V3; visible: boolean} => ({
  p: [-1.52, 1.38, 7.15],   // grid-mapped: sits right on his raised right hand (cheer pose, hand ~(-1.55, 1.18))
  visible: f >= REDCARD_F && f < S('finale'),
});
