// Barry Marshall v10 — prop trajectories for the two REAL performed actions
// (plan §1B.1 FIX 1 drink + audit G2 cure): the hero beaker and the antibiotics
// bottle are no longer static bench dressing during their beats — staging
// (stage.ts) drives Marshall's gripHand target from the *Grip() functions here
// and set.tsx/lab.tsx render the prop at the *Pose() returned for the frame, so
// hand and prop stay glued together by construction.
// All tunables are named constants at the top: MB / PB / THETA_MAX are the
// values QC stills (f1005 / f1021 / f1470) are checked against.
import type {V3} from '../../engine/core/clock';

/** smootherstep 0..1 (C2-continuous — no velocity pop at phase boundaries) */
const ss = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: V3, b: V3, t: number): V3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
/** rotate a local (ox, oy) grip offset by the prop tilt around Z */
const rot = (o: [number, number], th: number): [number, number] =>
  [o[0] * Math.cos(th) - o[1] * Math.sin(th), o[0] * Math.sin(th) + o[1] * Math.cos(th)];

export type PropPose = {p: V3; tilt: number; held: boolean};

// ---------------- hero beaker (drink beat; u = f - 1019, v11 Plan B: tilt max at u 92 = f1111 = 37.03 s, the "drank" gulp) ----------------
export const BEAKER_P0: V3 = [0.15, 0.79, 8.35];       // bench mark (matches lab.tsx default + takes PROPS fit point)
export const BEAKER_MB: V3 = [-0.27, 0.79, 7.60];      // mouth base: rim lands on the mouth at THETA_MAX
export const BEAKER_THETA_MAX = 0.55;                  // rad, top tips west toward his face
const BEAKER_GRIP_OFF: [number, number] = [0, 0.30];   // hand grips the beaker body 0.30 above its origin

export function beakerPose(f: number): PropPose {
  const u = f - 1019;
  if (u < 66) return {p: BEAKER_P0, tilt: 0, held: false};
  if (u < 84) {                                        // lift: bench -> mouth, slight arc + pre-tilt
    const s = ss((u - 66) / 18), p = lerpV(BEAKER_P0, BEAKER_MB, s);
    p[1] += Math.sin(s * Math.PI) * 0.05;
    return {p, tilt: 0.15 * s, held: true};
  }
  if (u < 115) {                                       // at mouth: tilt ramps to the gulp (u 88 = f1021 = 33.98 s)
    const p: V3 = [BEAKER_MB[0], BEAKER_MB[1] + 0.008 * Math.sin((u - 84) / 31 * Math.PI), BEAKER_MB[2]];
    return {p, tilt: 0.15 + (BEAKER_THETA_MAX - 0.15) * ss((u - 84) / 8), held: true};
  }
  if (u < 133) {                                       // lower back to the bench mark
    const s = ss((u - 115) / 18);
    return {p: lerpV(BEAKER_MB, BEAKER_P0, s), tilt: BEAKER_THETA_MAX * (1 - s), held: true};
  }
  return {p: BEAKER_P0, tilt: 0, held: false};
}
export function beakerGrip(f: number): V3 {
  const {p, tilt} = beakerPose(f), [x, y] = rot(BEAKER_GRIP_OFF, tilt);
  return [p[0] + x, p[1] + y, p[2]];
}

// ---------------- antibiotics bottle (cure beat; lf = f - 1691, v11 Plan B cure start) ----------------
export const BOTTLE_B0: V3 = [0.68, 0.79, 8.45];       // bench mark (matches lab.tsx default)
export const BOTTLE_PB: V3 = [-0.54, 1.04, 7.60];      // pour base: rim tips over his left palm at full tilt (tuned 1.12 -> 1.04 after the f1480 still: rim now lands on the palm point [-0.72, 0.98] and the bottle sits below the cheek line)
export const BOTTLE_THETA_MAX = 1.9;                   // rad pour tilt
const BOTTLE_GRIP_OFF: [number, number] = [0, 0.10];

export function bottlePose(f: number): PropPose {
  const lf = f - 1691;
  if (lf < 8) return {p: BOTTLE_B0, tilt: 0, held: false};
  if (lf < 16) {                                       // lift into the pour pose
    const s = ss((lf - 8) / 8);
    return {p: lerpV(BOTTLE_B0, BOTTLE_PB, s), tilt: BOTTLE_THETA_MAX * s, held: true};
  }
  if (lf < 26) return {p: BOTTLE_PB, tilt: BOTTLE_THETA_MAX, held: true};   // hold the pour
  if (lf < 34) {                                       // return to the bench
    const s = ss((lf - 26) / 8);
    return {p: lerpV(BOTTLE_PB, BOTTLE_B0, s), tilt: BOTTLE_THETA_MAX * (1 - s), held: true};
  }
  return {p: BOTTLE_B0, tilt: 0, held: false};
}
export function bottleGrip(f: number): V3 {
  const {p, tilt} = bottlePose(f), [x, y] = rot(BOTTLE_GRIP_OFF, tilt);
  return [p[0] + x, p[1] + y, p[2]];
}

// ---------------- farm cup (pigs beat; lf = f - 905, v11 pig package §3c) ----------------
// The bacteria cup rests on the pen's south fence rail in front of Marshall
// (FPEN 13.55, 7.02) until lf 56, is held out over the fence toward pig A
// (world ~12.25, 6.75) for the infection attempt lf 62-88, then set back down.
export const CUP_RAIL: V3 = [13.2, 0.52, 7.14];
export const CUP_OFFER: V3 = [13.02, 0.76, 6.94];
export function farmCupPose(f: number): PropPose {
  const lf = f - 905;
  if (lf < 56) return {p: CUP_RAIL, tilt: 0, held: false};
  if (lf < 62) { const s = ss((lf - 56) / 6); return {p: lerpV(CUP_RAIL, CUP_OFFER, s), tilt: 0.25 * s, held: true}; }
  if (lf < 88) return {p: CUP_OFFER, tilt: 0.25, held: true};
  if (lf < 94) { const s = ss((lf - 88) / 6); return {p: lerpV(CUP_OFFER, CUP_RAIL, s), tilt: 0.25 * (1 - s), held: true}; }
  return {p: CUP_RAIL, tilt: 0, held: false};
}
export function farmCupGrip(f: number): V3 {
  const {p, tilt} = farmCupPose(f), [x, y] = rot([0, 0.22], tilt);
  return [p[0] + x, p[1] + y, p[2]];
}
