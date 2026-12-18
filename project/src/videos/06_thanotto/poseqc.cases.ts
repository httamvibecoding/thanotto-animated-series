// Pose QC cases: ep2 approval-still poses (must PASS) + ep1 defect
// regressions (must FAIL). Run: npx tsx src/videos/06_thanotto/poseqc.cases.ts
import {PoseCase, runCases, skeleton} from './poseqc';

const GM = 0.082, GT = 0.088;
const MARA_FRONT = {expr: 'smile', pos: [0, GM, 0] as [number,number,number], headPitch: 0.02,
  armL: {shoulder: [-0.04, 0, 0.15] as [number,number,number], elbow: -0.20, curl: 0.35},
  armR: {shoulder: [-0.04, 0, -0.15] as [number,number,number], elbow: -0.20, curl: 0.35}};
const MARA_SPEAK = {pos: [0, GM, 0] as [number,number,number], rotY: -0.18, headYaw: 0.22,
  headRoll: 0.05, torsoPitch: 0.05,
  armR: {shoulder: [-1.15, 0, -0.18] as [number,number,number], elbow: -0.65,
    wrist: [-0.08, 0, 0.08] as [number,number,number], curl: 0.22},
  armL: {shoulder: [-0.04, 0, 0.16] as [number,number,number], elbow: -0.24, curl: 0.35}};

const counter = (x: number, z: number, w: number) => ({
  name: 'counter', min: [x - w / 2, 0, z - 0.37] as [number,number,number],
  max: [x + w / 2, 0.73, z + 0.37] as [number,number,number]});

export const CASES: PoseCase[] = [
  // ---- ep2 stills (01..05) ----
  {scene: 'ep2-01-mara-front', character: 'Mara', scale: 0.92, pose: MARA_FRONT},
  {scene: 'ep2-02-mara-speak', character: 'Mara', scale: 0.92, pose: MARA_SPEAK},
  {scene: 'ep2-03-twoshot', character: 'Mara', scale: 0.92,
    pose: {...MARA_SPEAK, pos: [0.90, GM, -1.50], rotY: -0.32, headYaw: -0.10},
    furniture: [counter(0.95, -0.55, 2.3)]},
  {scene: 'ep2-03-twoshot', character: 'Thanotto',
    pose: {pos: [-1.15, GT, 0.55], rotY: 0.52, torsoPitch: 0.09, headPitch: 0.10, headYaw: 0.45,
      armL: {shoulder: [-0.06, 0, 0.16], elbow: -0.24, curl: 0.45},
      armR: {shoulder: [-0.06, 0, -0.16], elbow: -0.24, curl: 0.45}},
    furniture: [counter(0.95, -0.55, 2.3)]},
  {scene: 'ep2-04-street', character: 'Mara', scale: 0.92,
    pose: {pos: [1.72, GM, -0.28], rotY: -0.22, headYaw: -0.15,
      armL: {shoulder: [-0.45, 0, 2.35], elbow: -0.30, wrist: [0, 0, 0.35], curl: 0.12},
      armR: {shoulder: [-0.04, 0, -0.15], elbow: -0.20, curl: 0.35}}},
  {scene: 'ep2-04-street-walk', character: 'Thanotto',
    pose: {pos: [-0.85, GT + 0.032, 0.75], rotY: 0.42, torsoPitch: 0.10, headPitch: 0.08,
      headYaw: 0.45,
      legL: {hip: [-0.38, 0, 0.03], knee: 0.25, ankle: 0.12},
      legR: {hip: [0.32, 0, -0.03], knee: 0.40, ankle: -0.22},
      armL: {shoulder: [0.22, 0, 0.17], elbow: -0.30, curl: 0.45},
      armR: {shoulder: [-0.30, 0, -0.17], elbow: -0.30, curl: 0.45}}},
  {scene: 'ep2-05-wide', character: 'Mara', scale: 0.92,
    pose: {...MARA_SPEAK, pos: [2.05, GM, -2.25], rotY: -0.35, headYaw: -0.08},
    furniture: [counter(2.05, -1.28, 2.4)]},
  {scene: 'ep2-05-wide', character: 'Thanotto',
    pose: {pos: [-0.35, GT, -0.12], rotY: 0.48, torsoPitch: 0.07, headPitch: 0.06, headYaw: 0.45,
      armL: {shoulder: [-0.10, 0, 0.17], elbow: -0.32, curl: 0.40},
      armR: {shoulder: [-0.10, 0, -0.17], elbow: -0.32, curl: 0.40}}},

  // ---- ep1 defect regressions (must be caught) ----
  {scene: 'ep1-regression-feet-rug', character: 'Thanotto', expectFail: 'BELOW',
    pose: {pos: [0, 0.01, 0]}}, // shoes sunk through rug/floor (1:06-1:16)
  {scene: 'ep1-regression-trashbag-leg', character: 'Thanotto', expectFail: 'trash-bag',
    pose: {pos: [0, GT, 0], legR: {hip: [0, 0, -0.30], knee: 0.1}},
    furniture: [{name: 'trash-bag', min: [-0.55, 0, -0.25], max: [-0.05, 0.75, 0.25]}]},
  {scene: 'ep1-regression-cloth-float', character: 'Thanotto', expectFail: 'desk-surface',
    pose: {pos: [0, GT, 0], torsoPitch: 0.25,
      armR: {shoulder: [-0.5, 0, -0.15], elbow: -0.3}},
    contacts: [{limb: 'handR', target: [-0.32, 0.76, 0.85], tol: 0.09, label: 'desk-surface'}]},
  {scene: 'ep1-regression-arm-through-torso', character: 'Thanotto', expectFail: 'torso',
    pose: {pos: [0, GT, 0], armR: {shoulder: [0, 0, 0.85], elbow: -0.1}}},
  {scene: 'ep1-regression-elbow-backward', character: 'Thanotto', expectFail: 'elbowR',
    pose: {pos: [0, GT, 0], armR: {shoulder: [-0.4, 0, -0.15], elbow: 0.55}}},
  {scene: 'ep1-regression-seated-kneel', character: 'Thanotto', expectFail: 'shinL',
    // seated pose without raising root: shins/feet through floor (2:02-2:16)
    pose: {pos: [0, GT, 0], legL: {hip: [-1.45, 0, 0.05], knee: 1.5},
      legR: {hip: [-1.45, 0, -0.05], knee: 1.5}}},
];

if (require.main === module) {
  const {report, failures, regressionOk} = runCases(CASES);
  console.log(report);
  console.log(`\n${failures} failure(s), regressions ${regressionOk ? 'OK' : 'BROKEN'}`);
  for (const c of CASES.slice(0, 8)) {
    const sk = skeleton(c.pose, c.scale ?? 1);
    console.log(`${c.scene}/${c.character} palmL=${sk.palmL.map(v=>v.toFixed(2))} palmR=${sk.palmR.map(v=>v.toFixed(2))} soleL=${sk.soleL.toFixed(3)} soleR=${sk.soleR.toFixed(3)}`);
  }
  process.exit(failures ? 1 : 0);
}
