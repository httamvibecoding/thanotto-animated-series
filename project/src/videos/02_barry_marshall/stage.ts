// Barry Marshall staging — v4: STAGING CONTINUITY for the merged camera takes (see takes.ts).
// v1-v3 staged each beat independently: cast and positions changed at every beat boundary, so
// every boundary had to be a hard cut. v4 keeps ONE unified layout per camera stretch, so the
// people the camera leaves behind are still standing there when it pans back:
//   stretch A (hook..boss, take 1):    marshall M, warren F, preacher P, bossdoc B, teacher T
//   stretch B (rejected..sick, take 2): marshall M, warren W, shopper2 B2, grandma E,
//     nurse WF, woman F — v5: ONE layout for all four beats. v4 swapped the cast at the
//     pigs->drink boundary (patients + nurse out, wife in) under a whip at frame 851, and
//     Jhon reported that join as a visible jerk ("giật hình"). Now the wife stands at F
//     and the nurse at WF from 'rejected' on, and the patients stay as background through
//     'drink' and 'sick' — nobody appears, disappears or teleports at frame 851, so the
//     whip there is removed and the join is a pure camera arc travel.
//   stretch C (day10..nobel, take 3):  marshall M, warren W, bossdoc B, woman F (v3 spots);
//     the cure beat swaps the SAME spots (shopper2@W, grandma@B, nurse@F) under a whip, and the
//     nobel beat swaps back the same way under the crane move + whip.
// Only actions / expressions change at beat boundaries (a staged action change, as in v1-v3).
// No W() word lookups: Vietnamese diacritics break clock.norm(), so seq() uses
// raw local frames.
//
// v6: CHARACTER MOVEMENT / LIFE (Jhon's feedback on v5: the cast stood like statues while
// only the camera moved). v6 keeps the v4/v5 unified layouts and the exact same spots as
// each character's home, and adds PURPOSEFUL, content-tied movement on top, using the
// engine's existing primitives only (rig 'walk' act + pace, seq() action/expression
// changes, explicit gaze targets, basket carry). Every walk is a polyline at z~6.9-7.0
// (the clear corridor north of the cast line: south limit is the foreground bench solid
// at z>=7.89, north/west limits are the back bench z<=5.31 and the pig-pen solid) or a
// short step on the cast line itself, and a character who walks somewhere STAYS there
// for the rest of the stretch (downstream beats below use the new spot):
//   bacteria: Warren walks the length of the back corridor to the microscope (back bench
//             x=1.55) and works there through claim + boss.
//   pigs:     Marshall walks west to the pig pen; drink: he walks back east to the bench
//             (M) before the "tự biến mình thành chuột bạch" decision lands.
//   boss:     the boss steps forward (toward Marshall / camera) on his laughing line.
//   sick:     the wife steps east, closer to Marshall, as he starts vomiting.
//   rejected->pigs: the nurse crosses the back of the lab carrying a basket, from the far
//             west to a new spot NF north of Warren/shopper2, and stays there (drink/sick
//             background). Plus small reaction beats: boss slumps at the verdict (day10),
//             the cured shopper2 starts cheering mid-cure.
// v7: SETTINGS. The same spots now play in four sets (set.tsx picks the set by beat):
//   claim / boss / rejected -> the conference HALL (Warren stands by the board at MSP;
//     the boss's forward step and the paper
//     rejection play to the audience at PA/TA/BA; Marshall storms out east at the end
//     of 'rejected', which the hall->farm follow transition picks up).
//   pigs -> the FARMYARD stage at x=+14 (GATE -> FPEN walk; Marshall alone with the pigs).
//   sick / day10 -> the HOME (only Marshall + his wife; the boss-doctor visits at B for
//     the day-10 result). drink / cure / nobel stay in the LAB, staging as v6, except
//     the nurse now makes her whole back-of-lab crossing inside 'drink' (she is not in
//     the hall/farm beats any more).
// v8: EXPRESSION INVESTMENT (Jhon's feedback on v7: faces were too static). Every beat
// now carries a timed expression layer: seq() chains (6-frame crossfades, the timing
// model of the character library's expressions.ts chains — a new face every ~30-50
// frames on the principals) synced to the narration sentence that names the emotion,
// plus reaction changes on the background cast. Blinks are the rig's own (blinkAt);
// gaze is explicit on the addressed lines and autoGaze otherwise. The per-beat map is
// in versions/v8/BUILD_REPORT.md. The NOBEL beat also gains its ceremony cast: a
// presenter (magee) at the podium and eight seated guests on the Nobel kit's chairs.
import {TOTAL, shotAt, S, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';
import {NOBEL_GUESTS, NOBEL_PRESENTER} from '../../engine/kits/nobel/nobel';
import {beakerGrip, bottleGrip, farmCupGrip} from './props';
export {TOTAL, shotAt};
export type Stage = {people: PersonP[]; carts: CartP[]; extra: string[]; cars: CarP[]; meters: MeterP[]; things: Things; clock: number; nStoryCars: number};
// stretch A spots (hook..boss)
const M: V3 = [-0.6, 0, 7.4];   // Marshall — the same spot in every stretch
const FA: V3 = [-2.95, 0, 7.55]; // Warren (stretch A, far west — behind the boss-MCU camera plane, so he never half-enters that frame)
const PA: V3 = [1.15, 0, 7.6];   // preacher (stretch A, doctors cluster)
const BA: V3 = [2.5, 0, 7.5];   // bossdoc (stretch A)
const TA: V3 = [4.3, 0, 7.3];   // teacher (stretch A, east end — clear of the bed solid and out of the boss keys' frame edge)
const MSP: V3 = [1.5, 0, 5.6];  // v6: Warren's microscope spot (in front of the back bench, microscope at x=1.55, z=4.7; z=5.6 clears the bench solid at z<=5.31)
const BF: V3 = [2.02, 0, 7.82]; // v6: the boss's stepped-forward spot in the boss beat (z=7.82 stays clear of the bench solid at z>=7.89)
// stretch B / C spots (rejected..nobel; B and C share the v3 layout)
const W: V3 = [0.9, 0, 7.6];    // Warren (B/C) · shopper2 in the cure beat
const B: V3 = [2.2, 0, 7.5];    // bossdoc (day10/nobel) · grandma (cure)
const B2: V3 = [3.0, 0, 7.5];   // shopper2 (rejected/pigs — a touch further east so he clears the pigs key's frame edge)
const E: V3 = [4.2, 0, 7.3];    // grandma (rejected/pigs background, beside the hospital bed)
const F: V3 = [-2.1, 0, 7.5];   // wife (all of stretch B, principal in drink/sick) · wife (day10/nobel background)
const WF: V3 = [-3.3, 0, 7.5];  // nurse (stretch B start, far west background — south of the pig pen, clear of its solid)
const PEN: V3 = [-2.55, 0, 7.0]; // v6: Marshall's spot beside the pig pen (east of the pen solid, which ends at x=-2.74 incl. checker margin)
const WF2: V3 = [-1.72, 0, 7.45]; // v6: the wife's stepped-closer spot in the sick beat (1.1 m from Marshall — closer, but clear of his MS frame edge)
const NF: V3 = [3.6, 0, 6.9];   // v6: the nurse's spot after crossing the back of the lab (east end of the corridor, beside the bed — far east so she stays out of the drink/sick frames centred on Marshall)
// v7 spots
// (v7 hall Warren stands at MSP — by the presentation board; keeping the lab spot also
//  keeps his camera anchor continuous across the lab->hall crane join)
const EXIT: V3 = [3.3, 0, 7.5];   // v7: where Marshall's storm-out ends in 'rejected' (hall east end)
const GATE: V3 = [10.35, 0, 7.5]; // v7 FARM: the yard gate (Marshall enters already walking)
const FPEN: V3 = [13.55, 0, 7.02]; // v7 FARM: Marshall's spot east of the farm pen (pen solid ends x=13.0, checker margin 13.13)
// v8 NOBEL ceremony cast: the presenter + the seated guests (spots from the Nobel kit)
const GUEST_WHO = ['banker', 'youngwoman', 'preacher', 'shopper', 'grandma', 'youngman', 'oldman', 'baker'] as const;

// ---------- v6 walk helper: eased (trapezoid speed profile) travel along a polyline ----------
// Speed profile: accelerate for the first 15% of the window, cruise, decelerate for the
// last 15% — peak speed ~1.18x the average, so feet (rig 'walk' act, phase from the global
// frame + pace) stay close to the ground speed and the character does not skate.
const prof = (t: number) => { const A = 0.15, v = 1 / (1 - A); return t < A ? v * t * t / (2 * A) : t > 1 - A ? 1 - v * (1 - t) * (1 - t) / (2 * A) : v * (t - A / 2); };
// v10 helpers for the performed actions (FIX 1 / G2): smootherstep + envelopes
const ss01 = (t: number) => { t = Math.min(1, Math.max(0, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
/** head-pitch envelope: 0 before a, ramp to amp over a..b, hold to c, back to 0 by d */
const pitchEnv = (u: number, a: number, b: number, c: number, d: number, amp: number) =>
  u < a ? 0 : u < b ? amp * ss01((u - a) / (b - a)) : u <= c ? amp : u < d ? amp * (1 - ss01((u - c) / (d - c))) : 0;
/** drink grip weight (v11 bench-local u = lf - 64): reach as the beaker lifts, hold through the gulp, release as it lands back */
const gripRampDrink11 = (u: number) => u < 16 ? 0 : u < 26 ? 0.7 * ss01((u - 16) / 10) : u < 38 ? 0.7 + 0.3 * ss01((u - 26) / 12) : u <= 78 ? 1 : 1 - ss01((u - 78) / 8);
/** cure grip weight: quick grab, hold through the pour, release */
const gripRampCure = (lf: number) => lf < 10 ? ss01((lf - 4) / 6) : lf <= 30 ? 1 : 1 - ss01((lf - 30) / 6);
function walkAt(lf: number, a: number, b: number, pts: V3[]): {p: V3; w: boolean} {
  if (lf <= a) return {p: pts[0], w: false};
  if (lf >= b) return {p: pts[pts.length - 1], w: false};
  const L: number[] = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]); L.push(d); tot += d; }
  let d = prof((lf - a) / (b - a)) * tot;
  for (let i = 0; i < L.length; i++) {
    if (d <= L[i] || i === L.length - 1) { const u = L[i] ? Math.min(1, Math.max(0, d / L[i])) : 0, A = pts[i], Bp = pts[i + 1]; return {p: [A[0] + (Bp[0] - A[0]) * u, 0, A[2] + (Bp[2] - A[2]) * u], w: true}; }
    d -= L[i];
  }
  return {p: pts[pts.length - 1], w: true};
}

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], K: CarP[] = [], Mt: MeterP[] = [];
  switch (s.name) {
    // ---------- stretch A: the whole room is populated from the first frame ----------
    case 'hook':
      // v8 expressions: Marshall presents the stunt proud, points on "chỉ để chứng minh"
      // surprised, lands the hook grinning; the boss takes offence late in the beat.
      P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'present', 'proud'], [45, 'point', 'surprised'], [92, 'point', 'grin']]), gaze: 'cam'});
      P.push({who: 'warren', p: FA, ...seq(lf, [[0, 'idle', 'worried'], [70, 'idle', 'surprised']])});
      P.push({who: 'preacher', p: PA, act: 'cross', expr: 'angry'});
      P.push({who: 'bossdoc', p: BA, ...seq(lf, [[0, 'cross', 'smug'], [85, 'cross', 'angry']])});
      P.push({who: 'teacher', p: TA, ...seq(lf, [[0, 'idle', 'smug'], [65, 'idle', 'fake']])});
      break;
    case 'doctors': {
      // v6: Warren's walk to the microscope starts late in this beat (he is background
      // here) and continues into 'bacteria' on a cumulative clock (doctors is 146 frames
      // long; the walk window is t=100..251). Starting early puts him well inside the
      // bacteria FS frame when its hold begins, and his crossing behind Marshall lands
      // inside the bacteria+2.6 travel key's moving window.
      const wk = walkAt(lf, 110, 300, [FA, [-2.45, 0, 7.55], [-2.45, 0, 5.6], [1.35, 0, 5.6], MSP]);
      P.push({who: 'bossdoc', p: BA, ...seq(lf, [[0, 'talk', 'smug'], [80, 'cross', 'angry'], [118, 'cross', 'rage']])});
      P.push({who: 'preacher', p: PA, ...seq(lf, [[0, 'cross', 'angry'], [95, 'idle', 'smug']])});
      P.push({who: 'teacher', p: TA, ...seq(lf, [[0, 'idle', 'smug'], [70, 'idle', 'fake']])});
      P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'slump', 'sad'], [100, 'slump', 'tired']])});
      if (wk.w) P.push({who: 'warren', p: wk.p, act: 'walk', expr: 'worried', pace: 1.7});
      else P.push({who: 'warren', p: FA, act: 'idle', expr: 'worried'});
      break;
    }
    case 'bacteria': {
      // v6: Warren's microscope walk continues (cumulative t = 146 + lf) and ends at
      // lf=144; he then works at the microscope for the rest of the beat (and through
      // claim + boss, which keep him at MSP).
      // v11 Plan B: Warren's microscope walk continues (cumulative t = 169 + lf,
      // doctors is now 169 frames) and ends at lf=131; he then works at the microscope.
      const wk = walkAt(169 + lf, 110, 300, [FA, [-2.45, 0, 7.55], [-2.45, 0, 5.6], [1.35, 0, 5.6], MSP]);
      P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'think', 'surprised'], [95, 'point', 'proud'], [150, 'point', 'grin']]), gaze: 'cam'});
      if (wk.w) P.push({who: 'warren', p: wk.p, act: 'walk', expr: 'surprised', pace: 1.7});
      else P.push({who: 'warren', p: MSP, ...seq(lf - 140, [[0, 'present', 'happy'], [55, 'present', 'grin']]), gaze: [1.55, 0.95, 4.7]});
      P.push({who: 'bossdoc', p: BA, ...seq(lf, [[0, 'idle', 'smug'], [100, 'idle', 'angry']])});
      P.push({who: 'preacher', p: PA, act: 'cross', expr: 'angry'});
      P.push({who: 'teacher', p: TA, ...seq(lf, [[0, 'idle', 'neutral'], [120, 'idle', 'worried']])});
      break;
    }
    case 'claim':
      // v7 HALL: Warren stands beside Marshall (no microscope here); the boss shakes
      // his head at the claim from lf 55 (audience reaction, v6 background-life rule).
      // v8: Marshall's grin lands on "chữa khỏi" (lf ~74); Warren clocks the boss.
      P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'talk', 'proud'], [50, 'present', 'proud'], [74, 'present', 'grin']]), gaze: 'cam'});
      P.push({who: 'warren', p: MSP, ...seq(lf, [[0, 'idle', 'happy'], [42, 'idle', 'worried']]), gaze: [-0.6, 1, 7.4]});
      P.push({who: 'bossdoc', p: BA, ...seq(lf, [[0, 'idle', 'smug'], [55, 'cross', 'angry']])});
      P.push({who: 'preacher', p: PA, act: 'idle', expr: 'angry'});
      P.push({who: 'teacher', p: TA, ...seq(lf, [[0, 'idle', 'neutral'], [60, 'idle', 'smug']])});
      break;
    case 'boss': {
      // v6: the boss steps forward toward Marshall while delivering his laughing line
      // (talk continues via the talk flag / visemes while the rig walks), then cheers
      // from the forward spot for the rest of the beat.
      // v8: the laugh builds smug -> grin while he walks, peaks in 'cheer', then dies
      // back to smug; Marshall sinks sad -> tired under it.
      // v9 (Jhon): 'cheer' was WRONG for this scene — both arms up reads as
      // celebration, but this is a MOCKING laugh ("cười nhạo / cười phá lên").
      // v9 staged the rig's 'slap' act (both palms slapping the table upright).
      // v9.1 (Jhon): the upright two-hand slap STILL read wrong. The laugh is
      // now the rig's 'guffaw' act: upper body collapsed forward over the
      // table, LEFT palm pressed over his eyes (frontArm='L' — the z-boost +
      // enlarged hand that makes a hand-to-face pose possible), RIGHT hand
      // alone slapping the table edge 6 times (act-local 8/17/25/34/42/50 ->
      // global f589/598/606/615/623/631 = 19.63/19.93/20.20/20.50/20.77/21.03 s),
      // body shaking with helpless laughter, then dies back to smug.
      // v11 Plan B: "laughed" lands at boss-local lf 21 — the step-forward is
      // compressed (lf 4-24) so the guffaw starts right on the word; slaps fall
      // at guffaw-local 8/17/25/34/42/50 = boss-local 32..74 (22.06-23.46 s).
      const wk = walkAt(lf, 4, 24, [BA, BF]);
      P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'slump', 'sad'], [55, 'slump', 'tired']])});
      P.push({who: 'warren', p: MSP, ...seq(lf, [[0, 'idle', 'worried'], [45, 'idle', 'sad']]), gaze: [2.5, 1, 7.5]});
      P.push({who: 'preacher', p: PA, ...seq(lf, [[0, 'cheer', 'grin'], [60, 'cheer', 'happy']])});
      if (wk.w) P.push({who: 'bossdoc', p: wk.p, act: 'walk', expr: 'grin', pace: 1.25, talk: true, gaze: 'cam'});
      else if (lf < 4) P.push({who: 'bossdoc', p: BA, ...seq(lf, [[0, 'talk', 'smug']]), gaze: 'cam'});
      else { const sq = seq(lf - 24, [[0, 'guffaw', 'grin'], [78, 'idle', 'smug']]);
        P.push({who: 'bossdoc', p: BF, ...sq, ...(sq.act === 'guffaw' || sq.from?.act === 'guffaw' ? {frontArm: 'L' as const} : {}), gaze: 'cam'}); }
      P.push({who: 'teacher', p: TA, ...seq(lf, [[0, 'cheer', 'happy'], [50, 'idle', 'smug']])});
      break;
    }
    // ---------- stretch B: patients + doctors share the room ----------
    case 'rejected': {
      // v7 HALL: the paper is rejected in the hall. The boss (still forward at BF from
      // his laugh) holds the paper out, shakes his head, steps back to BA; the audience
      // reacts; Marshall slumps, then STORMS OUT east (lf 58..113) — the hall->farm
      // follow transition tracks this walk out of the hall and into the farmyard.
      // v8: the boss's anger cools to smug indifference over "Bệnh nhân vẫn bị mổ"
      // (lf ~68+); Warren drops worried -> sad as Marshall leaves.
      // v11 Plan B: "rejected" lands at rejected-local lf 23; "years of pain"
      // ends lf ~134 of 141 — walks compressed to fit (storm-out 55-125).
      const wkB = walkAt(lf, 30, 52, [BF, BA]);
      const wkB2 = walkAt(lf, 58, 82, [BA, [2.9, 0, 6.55]]);
      const wkM = walkAt(lf, 55, 125, [M, [-0.2, 0, 6.95], [3.3, 0, 6.95], EXIT]);
      // v10 G1: the boss HOLDS the paper all beat — blank until the stamp lands
      // (lf 23, on the word "rejected"), REJECTED from then on (the printed sheet
      // he later puts down on the table is rendered by the hall set from lf 60).
      const bossPaper = lf < 23 ? 'blank' as const : 'rejected' as const;
      if (wkM.w) P.push({who: 'marshall', p: wkM.p, act: 'walk', expr: 'sad', pace: 1.95});
      else P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'idle', 'worried'], [20, 'slump', 'sad']])});
      if (wkB.w) P.push({who: 'bossdoc', p: wkB.p, act: 'walk', expr: 'angry', pace: 1.1, paper: bossPaper});
      else if (lf < 30) P.push({who: 'bossdoc', p: BF, ...seq(lf, [[0, 'present', 'smug'], [15, 'present', 'angry']]), gaze: 'cam', paper: bossPaper});
      // v8 gate fix (cont.): after stepping back to BA the boss retreats further
      // north to (2.9, 6.55) over lf 70-95, so Marshall's storm-out passes IN
      // FRONT of him (z 6.95 south of 6.55... camera side) instead of behind his
      // foreground silhouette (FGBLOCK f738-746 in the previous gate run).
      else if (wkB2.w) P.push({who: 'bossdoc', p: wkB2.p, act: 'walk', expr: 'angry', pace: 1.0, paper: bossPaper});
      else if (lf < 58) P.push({who: 'bossdoc', p: BA, ...seq(lf - 52, [[0, 'cross', 'angry'], [30, 'cross', 'smug']]), paper: bossPaper});
      else P.push({who: 'bossdoc', p: [2.9, 0, 6.55], act: 'cross', expr: 'smug', paper: bossPaper});
      P.push({who: 'warren', p: MSP, ...seq(lf, [[0, 'idle', 'worried'], [50, 'idle', 'sad']]), gaze: [-0.6, 1, 7.4]});
      // v8 gate fix: the preacher steps away WEST-NORTH to the bookcase corner
      // (-0.9, 6.6) early in the beat (lf 10-40). In v7 he stood at PA (1.15, 7.6)
      // and Marshall's storm-out path (z 6.95) passed behind him for ~0.9 s — v7
      // never saw it because its dense key chain kept the camera in checker-
      // skipping "moving" windows for the whole crossing; v8's locked MS hold
      // exposes it as OCCL, and a merely-west spot (0.1, 7.75) still FGBLOCKs
      // (he ends up ~1.3 m from the tracking camera). At (-0.9, 6.6) he is clear
      // of the path (>=0.65 m PP), of the sight lines, and of the camera.
      const wkP = walkAt(lf, 8, 35, [PA, [0.2, 0, 7.0], [-0.9, 0, 6.6]]);
      if (wkP.w) P.push({who: 'preacher', p: wkP.p, act: 'walk', expr: 'angry', pace: 1.1});
      else if (lf < 8) P.push({who: 'preacher', p: PA, act: 'cross', expr: 'angry'});
      else P.push({who: 'preacher', p: [-0.9, 0, 6.6], ...seq(lf - 35, [[0, 'cross', 'angry'], [30, 'idle', 'smug']])});
      P.push({who: 'teacher', p: TA, act: 'idle', expr: 'smug'});
      // v10 G1 (audit clauses 7b/7c — the film's moral stakes, previously MISSING):
      // two patients seated on the hall's own audience chairs at the frame edge —
      // grandma slumped in pain, shopper2 arms crossed over his stomach (reads as
      // clutching it) — "Bệnh nhân vẫn bị mổ, vẫn đau nhiều năm" finally has a picture.
      P.push({who: 'grandma', p: [2.0, 0, 6.0], sit: true, act: 'slump', expr: 'sad'});
      P.push({who: 'shopper2', p: [2.65, 0, 6.0], sit: true, act: 'cross', expr: 'sad'});
      break;
    }
    case 'pigs': {
      // v7 FARMYARD (stage at x=+14): Marshall alone. He enters through the gate
      // already walking (continuing his storm-out of the hall — the follow transition
      // tracks him), walks the dirt path east along the pen, and stops at FPEN east of
      // the pen to shrug at the pigs: "Anh thử lây cho heo con suốt sáu tháng. Thất bại."
      // v8: his face falls worried on the walk and sad right on "Thất bại." (lf ~73).
      // v11 (§3c + Plan B): he arrives by lf 55, picks the bacteria cup off the
      // fence rail and HOLDS it out over the fence toward pig A (grip lf 56-94,
      // props.ts farmCupPose) — the infection attempt is PERFORMED (clause 8a).
      // Pig A sniffs, then turns away at lf ~74 (farm.tsx, keyed to f); "failed."
      // lands at pigs-local lf 77 — his shrug turns sad right on it.
      const wkM = walkAt(lf, -20, 55, [GATE, [13.55, 0, 7.5], FPEN]);
      if (wkM.w) P.push({who: 'marshall', p: wkM.p, act: 'walk', expr: lf < 25 ? 'neutral' : 'worried', pace: 1.7});
      else P.push({who: 'marshall', p: FPEN, ...seq(lf - 55, [[0, 'present', 'worried'], [20, 'shrug', 'sad']]),
        ...(lf >= 56 && lf <= 94 ? {gripHand: {side: 'R' as const, target: farmCupGrip(S('pigs') + lf), k: lf < 62 ? ss01((lf - 56) / 6) : lf <= 88 ? 1 : 1 - ss01((lf - 88) / 6)}} : {})});
      break;
    }
    case 'drink': {
      // v7: the nurse makes her whole back-of-lab crossing inside this beat (she is
      // not staged in the hall/farm beats): WF -> corridor -> NF, lf 15..185.
      // v11 Plan B re-time: line 9 (33.49-36.73) is the walk back + decision;
      // line 10's "drank" lands at drink-local lf 107 (37.05 s). Marshall walks
      // PEN -> M over lf 10-64, then the bench phase u = lf - 64: door glance
      // (secrecy) u 14-38, reach u 16-38, beaker lift f1085 (props u 66), head
      // pitch peaks u 40-58, gulp at u 43 (lf 107), beaker back on the bench by
      // f1152 (u 83), tired afterwards.
      const wk = walkAt(lf, 10, 64, [PEN, [-1.5, 0, 6.95], M]);
      if (wk.w) P.push({who: 'marshall', p: wk.p, act: 'walk', expr: 'worried', pace: 1.5});
      else if (lf < 10) P.push({who: 'marshall', p: PEN, act: 'think', expr: 'worried', gaze: 'cam'});
      else {
        const u = lf - 64;
        P.push({who: 'marshall', p: M, ...seq(u, [[0, 'present', 'worried'], [43, 'present', 'surprised'], [95, 'tired', 'tired']]),
          gaze: u >= 14 && u <= 38 ? [-4.2, 1.3, 7.6] as V3 : 'cam',
          headPitch: pitchEnv(u, 32, 42, 56, 70, -0.22),
          ...(u >= 16 && u <= 86 ? {gripHand: {side: 'R' as const, target: beakerGrip(S('drink') + lf), k: gripRampDrink11(u)}} : {})});
      }
      // v10 G4: the wife is NOT in the lab for this beat — "Anh giấu cả sếp lẫn vợ"
      // (in v8 she stood in the same room while he drank; audit clause 10a MISSING).
      P.push({who: 'warren', p: W, ...seq(lf, [[0, 'idle', 'neutral'], [100, 'idle', 'worried']])});
      P.push({who: 'shopper2', p: B2, act: 'idle', expr: 'tired'});
      P.push({who: 'grandma', p: E, ...seq(lf, [[0, 'slump', 'sad'], [130, 'slump', 'tired']])});
      const wkN = walkAt(lf, 15, 185, [WF, [-2.62, 0, 7.5], [-2.62, 0, 6.95], NF]);
      if (wkN.w) P.push({who: 'nurse', p: wkN.p, act: 'walk', expr: 'neutral', pace: 1.7, basket: true});
      else if (lf < 15) P.push({who: 'nurse', p: WF, act: 'idle', expr: 'neutral', basket: true});
      else P.push({who: 'nurse', p: NF, act: 'idle', expr: 'neutral', basket: true});
      break;
    }
    case 'sick': {
      // v11 Plan B re-time: line 11 (calm) = sick-local lf 0-66; line 12 starts
      // lf 66. "vomiting" lands lf 90 and lf 128, "pinch" at lf 226. The wife
      // steps closer (F -> WF2) as the vomiting starts (lf 75-110); the vapour
      // drifts from ~lf 185 (set.tsx) and her pinch entry sits on the word.
      const wk = walkAt(lf, 75, 110, [F, WF2]);
      // Retches: chain entries ~8 frames ahead of each cue (the act's dip peaks
      // ~8-12 frames in): cues lf 90 / 128, third retch under the breath build.
      P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'idle', 'happy'], [66, 'tired', 'tired'], [82, 'retch', 'tired'], [104, 'tired', 'tired'], [120, 'retch', 'sad'], [142, 'slump', 'sad'], [158, 'retch', 'tired'], [182, 'slump', 'tired']]), sweat: true});
      if (wk.w) P.push({who: 'woman', p: wk.p, act: 'walk', expr: 'worried', pace: 1.25});
      else if (lf < 75) P.push({who: 'woman', p: F, ...seq(lf, [[0, 'idle', 'happy'], [40, 'idle', 'worried']])});
      else {
        // v10 FIX 2: as the green vapour reaches her (set.tsx, from sick-local
        // lf 185) she PINCHES her nose — rig 'pinch' act, frontArm 'R' 1.4.
        const sq = seq(lf - 110, [[0, 'idle', 'surprised'], [95, 'idle', 'surprised'], [116, 'pinch', 'worried'], [140, 'idle', 'worried']]);
        const pinching = sq.act === 'pinch' || sq.from?.act === 'pinch';
        P.push({who: 'woman', p: WF2, ...sq, ...(pinching ? {frontArm: 'R' as const, frontArmScale: 1.4} : {})});
      }
      // v7 HOME: only Marshall + his wife are at home (no colleagues/patients).
      break;
    }
    // ---------- stretch C: verdict, cure, Nobel ----------
    case 'day10':
      // v7 HOME: the boss-doctor visits with the biopsy result (at B); the wife is
      // present at F. Warren is not in this beat any more.
      // v8: Marshall hears the result on his face — tired, then SURPRISED at the
      // verdict (lf ~55), then proud vindication right on "Đúng như anh nói."
      // (47.57 s = local lf ~105). The boss deflates surprised -> sad -> tired.
      P.push({who: 'marshall', p: M, ...seq(lf, [[0, 'tired', 'tired'], [55, 'present', 'surprised'], [105, 'present', 'proud']]), gaze: 'cam'});
      // v10 G5: the boss carries the biopsy RESULT sheet in his hand all beat
      P.push({who: 'bossdoc', p: B, ...seq(lf, [[0, 'idle', 'surprised'], [60, 'slump', 'sad'], [100, 'slump', 'tired']]), paper: 'results'});
      P.push({who: 'woman', p: F, ...seq(lf, [[0, 'idle', 'neutral'], [80, 'idle', 'happy']])});
      break;
    case 'cure': {
      // v10 G2 (audit clause 15a — nobody ever TOOK the medicine): the beat now
      // opens with the cure performed: Marshall grips the antibiotics bottle,
      // pours into his left palm (props.ts, lf 8-34), swallows with a head-pitch
      // back (frontArm 'L' 1.3, the Stage 0 swallow combo), THEN celebrates.
      const sq = seq(lf, [[0, 'present', 'tired'], [28, 'swallow', 'tired'], [46, 'present', 'happy'], [85, 'cheer', 'grin'], [150, 'cheer', 'proud']]);
      const swallowing = sq.act === 'swallow' || sq.from?.act === 'swallow';
      P.push({who: 'marshall', p: M, ...sq, gaze: 'cam',
        headPitch: pitchEnv(lf, 30, 36, 40, 46, -0.18),
        ...(lf >= 4 && lf <= 36 ? {gripHand: {side: 'R' as const, target: bottleGrip(S('cure') + lf), k: gripRampCure(lf)}} : {}),
        ...(swallowing ? {frontArm: 'L' as const, frontArmScale: 1.3} : {})});
      P.push({who: 'shopper2', p: W, ...seq(lf, [[0, 'idle', 'happy'], [45, 'cheer', 'happy'], [115, 'cheer', 'grin']])});
      P.push({who: 'grandma', p: B, ...seq(lf, [[0, 'cheer', 'happy'], [80, 'cheer', 'grin']])});
      P.push({who: 'nurse', p: F, ...seq(lf, [[0, 'idle', 'happy'], [95, 'idle', 'grin']])});
      break;
    }
    case 'nobel': {
      // v8 NOBEL CEREMONY (own kit, set.tsx): Marshall receives the prize on the
      // ceremony stage. His reaction chain is the finale's centrepiece (Jhon: "cho
      // thấy biểu cảm của nhân vật kĩ hơn"): SHOCK as his name lands -> SURPRISED
      // disbelief -> SMUG proud as he takes it in -> GRIN to camera. The boss —
      // "những người từng cười anh đành lặng im" — deflates smug -> surprised ->
      // sad in close-up. The presenter (magee) presents from the podium; eight
      // seated guests applaud (cheer) in staggered waves.
      // v10 FIX 3 (plan §1B.4): the beat is retimed to ~8.4 s (lf 0-250). Marshall
      // WAITS at MW while the room settles (NB1 suspense), walks to the award
      // mark M over lf 118-148, then plays the full reaction chain at M (NB4).
      // The boss gets his silent slow CLAP (NB2, rig 'clap' approximation — the
      // seq entry at lf 84 gives the act its own local clock, two ~21 f cycles
      // over lf 84-125) before slumping. Guest cheer waves start at lf 150 + i*3.
      // v11 Plan B: the beat is 172 frames (nobel starts 64.27 s, line 17 at
      // lf 45). Marshall waits at MW through the suspense (NB1), walks to the
      // award mark over lf 52-76 (NB3), then plays the reaction chain (NB4):
      // shock/surprise as he arrives, smug, and the grin lands on "Nobel"
      // (~lf 141 = 68.97 s). The boss's silent slow clap runs lf 48-84 (over
      // "sat in silence"), then he slumps. Guest cheer waves start lf 88 + i*3.
      const MW: V3 = [-1.5, 0, 7.45];   // Marshall's waiting spot, west of the award mark
      if (lf < 52) P.push({who: 'marshall', p: MW, ...seq(lf, [[0, 'present', 'neutral'], [26, 'present', 'proud']])});
      else if (lf < 76) { const wk = walkAt(lf, 52, 76, [MW, M]);
        if (wk.w) P.push({who: 'marshall', p: wk.p, act: 'walk', expr: 'surprised', pace: 1.5});
        else P.push({who: 'marshall', p: MW, act: 'present', expr: 'surprised'}); }
      else P.push({who: 'marshall', p: M, ...seq(lf - 76, [[0, 'present', 'surprised'], [20, 'proud', 'smug'], [32, 'present', 'shock'], [44, 'present', 'surprised'], [58, 'proud', 'smug'], [65, 'cheer', 'grin']]), gaze: 'cam'});
      P.push({who: 'magee', p: NOBEL_PRESENTER, ...seq(lf, [[0, 'present', 'proud'], [60, 'present', 'happy']]), gaze: [-0.6, 1.05, 7.4]});
      P.push({who: 'bossdoc', p: B, ...seq(lf, [[0, 'cross', 'smug'], [30, 'cross', 'smug'], [40, 'idle', 'surprised'], [48, 'clap', 'sad'], [84, 'slump', 'sad']])});
      P.push({who: 'warren', p: W, ...seq(lf, [[0, 'idle', 'happy'], [88, 'cheer', 'grin']])});
      P.push({who: 'woman', p: F, ...seq(lf, [[0, 'idle', 'happy'], [88, 'cheer', 'grin']])});
      GUEST_WHO.forEach((who, i) => {
        P.push({who, p: NOBEL_GUESTS[i], sit: true, bg: true, gaze: [-0.6, 1.05, 7.4],
          ...seq(lf, [[0, 'idle', 'neutral'], [88 + i * 3, 'cheer', 'happy'], [140 + i * 3, 'cheer', 'grin']])});
      });
      break;
    }
  }
  autoGaze(P, Mt);
  return {people: P, carts: [], extra: [], cars: K, meters: Mt, things: {}, clock: 9 + f / 30 / 120, nStoryCars: K.length};
}
