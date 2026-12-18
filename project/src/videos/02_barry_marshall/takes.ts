// Barry Marshall v10 camera — CAMERA_REVISION_PLAN.md Rev 2 implemented:
// 22 keys (shot 13 split 13a/13b for the FIX 2 bad-breath scene), vertical-first
// reframings (true MCU at shots 3/13a/15, el lifts to cut dead tabletop), locked
// pos-anchor holds at shots 6/12/20 (no more group-follow), shot 9's tripod pan
// with fovMode:'lock' (FOV pinned at the authored 49 through the hold), shot 14's
// whip REPLACED by the solver's continuous 'sweep' (36-frame smootherstep window
// f1304-1340, staging swap at its centre f1322), shot 19 REBUILT per plan §2
// (19-A: MCU az +18 / el 14 — the geometry that puts the boss's face clear of
// the foreground bouquet), and the Nobel spans stretched by FIX 3 (total 1913 f).
// HOLD IS STILL everywhere (H = push 1.0 + arc 0, inherited from v8): all motion
// is the authored arc travels between neighbouring keys plus the one sweep.
// The only remaining WHIPS overlay is f1662 (the lab -> NOBEL masked swap, the
// film's single CUT). PROPS unchanged: the beaker fit point stays at the bench
// mark even while the prop itself is performed (plan C11).
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {SHOT_REAL as R} from './timeline';
// named props the camera can frame: the HERO beaker (lab bench), the FARM pen, the
// HALL presentation board (same footprint in the Nobel kit's stage plan)
export const PROPS: Props = {
  beaker: [[0.15, 1.02, 8.35], [0.23, 0.34, 0.23]],
  pen: [[11.8, 0.75, 6.72], [2.4, 0.15, 1.05]],
  board: [[0.2, 2.3, 4.08], [1.7, 1.36, 0.05]],
};
// every hold is locked off: push 1.0 (no creep) + arc 0 (no drift)
const H = {push: 1.0, arc: 0} as const;
export const TAKES: Take[] = [
  {name: 'hook', why: 'THE ONE TAKE (0-63.8s), v10: 22 keys per CAMERA_REVISION_PLAN Rev 2 — locked holds, pos-anchor tableaux at 6/12/20, FOV-locked pan at 9, eased sweep (not whip) at day10 f1304-1340, shot 19 rebuilt clear of the bouquet, Nobel spans stretched (FIX 3); the only cut left is the f1662 whip overlay', keys: [
    // 1 — hook: v11 §3a: MS on Marshall + the hero beaker (was FS; Warren stays as an edge layer)
    K(0, ['marshall', 'prop:beaker'], 'MS', 16, 10, 47, {settle: [0, 0.01], ...H}),
    // 2 — doctors: KEEP (v8 params)
    K(R.doctors + 0.1, ['bossdoc', 'preacher', 'teacher'], 'FS', -15, 6, 51, {move: 'arc', lead: .35, dur: .9, ...H}),
    // 3 — bacteria: true MCU (was a declared-MS that read as a floating head)
    K(R.bacteria + 0.1, ['marshall'], 'MCU', 12, 9, 45, {move: 'arc', lead: .35, dur: .85, ...H}),
    // 4 — claim: v11 §3a: MS two-shot Marshall + board (was FS; Warren stands by at MSP)
    K(R.claim + 0.05, ['marshall', 'prop:board'], 'MS', -3, 8, 52, {move: 'arc', lead: .7, dur: 1.0, ...H}),
    // 5 — boss laugh: MCU low angle. Authored el 1 (plan C1) FAILED QC at f606:
    // the tabletop cut across the boss's chin and hid the slapping hand's table
    // contact — the brief's prescribed fallback el 3 is what ships (see report).
    K(R.boss + 0.15, ['pos:2.02,1.12,7.82,0.44'], 'MCU', -9, 3, 49, {move: 'arc', lead: .35, dur: 1.0, ...H}),
    // 6 — rejected verdict: depth tableau on two static pos-anchors (locked hold)
    K(R.rejected + 0.1, ['pos:2.3,1.0,8.1,0.75', 'pos:-0.8,1.0,7.2,0.75'], 'FS', 10, 8, 52, {move: 'arc', lead: .35, dur: .9, ...H}),
    // 7 — storm-out: tightened locked frame (v11 §3a: fov 44), negative space kept on purpose
    K(R.rejected + 1.6, ['pos:-0.7,1.05,7.0,0.7', 'pos:3.4,1.05,7.3,0.7'], 'FS', -2, 10, 44, {move: 'arc', lead: .3, dur: .8, ...H}),
    // 8a — pigs arrival: locked farm wide, fov 44 (sky/grass trimmed)
    K(R.pigs + 0.1, ['pos:10.6,0.9,7.3,0.5', 'pos:13.4,0.9,7.0,0.5'], 'FS', 12, 9, 44, {move: 'arc', lead: .45, dur: .8, ...H}),
    // 8b — v11 §3c: push-in to the pen CLOSE-UP: Marshall offering the cup + pig A's head at the fence
    // (pos-anchors, not person subjects: the farm->lab beat switch at f1005 moves Marshall's
    // staging to the lab mid-travel, and the pig anchor sits above the 0.6-high pen solid)
    K(R.pigs + 1.3, ['pos:13.55,1.0,7.02,0.5', 'pos:12.9,0.62,6.8,0.4'], 'MCU', 12, 9, 44, {move: 'arc', lead: .3, dur: 1.1, ...H}),
    // 9 — return to lab: tripod pan with the FOV LOCKED at 49 (no solver auto-zoom)
    K(R.drink + 1.0, ['marshall'], 'MS', 25, 5, 49, {move: 'arc', lead: .6, dur: .95, pan: true, fovMode: 'lock', ...H}),
    // 10 — decision MCU: v11 retimed (was +3.5): the decision/door-glance plays lf 64-102 (35.6-36.9 s)
    K(R.drink + 2.0, ['marshall'], 'MCU', -16, 3, 47, {move: 'arc', lead: .3, dur: .9, ...H}),
    // 11 — the drink itself (FIX 1 performed): MS on beaker + Marshall, el 8 cuts the tabletop
    // (v11 retimed: key lands at 37.09 s, right on the "drank" gulp at 37.05; an MCU
    // variant was tried and rejected — the 1.15x beaker fills half the frame)
    K(R.drink + 3.6, ['prop:beaker', 'marshall'], 'MS', 4, 8, 45, {move: 'arc', lead: .5, dur: .8, ...H}),
    // 12 — sick two-shot: v11 §3a: MS (was FS), static pos-anchors at the two settled marks (locked)
    K(R.sick + 0.25, ['pos:-0.6,1.0,7.4,0.7', 'pos:-1.72,1.0,7.45,0.7'], 'MS', 10, 8, 50, {move: 'arc', lead: .75, dur: 1.05, ...H}),
    // 13a — sick MCU on Marshall (retch chain + sweat)
    K(R.sick + 2.8, ['marshall'], 'MCU', 10, 12, 44, {move: 'arc', lead: .3, dur: .85, ...H}),
    // 13b — FIX 2 bad breath: push onto the wife as the vapour reaches her (pinch)
    K(R.sick + 4.9, ['woman'], 'MCU', 55, 10, 46, {move: 'arc', lead: .3, dur: 1.3, ...H}),
    // 14 — day10: continuous eased SWEEP replaces the whip; v11 §3a: MS (was FS)
    K(R.day10 + 0.0, ['marshall', 'bossdoc'], 'MS', -12, 6, 51, {move: 'sweep', lead: .59, dur: 0.95, blur: 5, ...H}),
    // 15 — result: true MCU
    K(R.day10 + 2.85, ['marshall'], 'MCU', -8, 8, 45, {move: 'arc', lead: .3, dur: .8, ...H}),
    // 16 — cure celebration: v11 §3a: MS (was FS; the pour plays inside this frame, no longer hidden by the beaker)
    K(R.cure + 0.1, ['pos:-0.6,1.0,7.4,0.75', 'pos:0.9,1.0,7.6,0.7', 'pos:2.2,1.0,7.5,0.7'], 'MS', 11, 7, 50, {move: 'arc', lead: .65, dur: 1.0, ...H}),
    // 17 — Marshall proud: v11 §3a: MCU (was MS), co-subject pos-anchor above his head fits the raised arms
    K(R.cure + 2.65, ['marshall', 'pos:-0.6,2.35,7.4,0.5'], 'MCU', 10, 7, 50, {move: 'arc', lead: .3, dur: .8, ...H}),
    // 18 — Nobel stage WS: KEEP params, span stretched by FIX 3
    K(R.nobel + 0.1, ['marshall', 'magee'], 'WS', 8, 10, 51, {move: 'arc', lead: .45, dur: .7, ...H}),
    // 19 — boss reaction REBUILT (plan 19-A): MCU az +18 / el 14, face clear of the bouquet (v11: offset rescaled to the 172-frame nobel beat)
    K(R.nobel + 1.5, ['bossdoc'], 'MCU', 18, 14, 49, {move: 'arc', lead: .35, dur: .7, ...H}),
    // 20 — award zone: v11 §3a: tightened onto Marshall at the award mark + the presenter (medal cushion)
    K(R.nobel + 2.9, ['pos:-0.6,1.0,7.4,0.55', 'pos:1.25,1.05,7.35,0.5'], 'MS', 12, 6, 50, {move: 'arc', lead: .35, dur: .75, ...H}),
    // 21 — final CU: KEEP (v8 params); v11 offset rescaled, grin lands ~68.97 s on "Nobel"
    K(R.nobel + 4.6, ['marshall'], 'CU', 6, 3, 47, {move: 'arc', lead: .35, dur: .7, ...H})]},
];
export const KICKS: Kick[] = [];
// Whip-pans: ONLY the Nobel swap at f1928 (v11) remains (the film's single CUT, hiding
// the lab -> NOBEL set + cast swap). The day10 whip is gone — shot 14 sweeps.
export const WHIPS: Whip[] = [
  {t: 1928 / 30, s: 1},
];
export const FLASHES: Flash[] = [];
