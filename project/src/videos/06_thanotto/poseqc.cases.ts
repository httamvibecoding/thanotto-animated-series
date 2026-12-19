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

  // ---- ep2 demo poses (incl. mid-motion) ----
  {scene: 'ep2demo-walk-a', character: 'Thanotto',
    pose: {pos: [-1.5, GT + 0.05, 0.75], rotY: 1.25, torsoPitch: 0.10, headPitch: 0.08, headYaw: -0.35,
      legL: {hip: [-0.38, 0, 0.03], knee: 0.25, ankle: 0.12},
      legR: {hip: [0.38, 0, -0.03], knee: 0.60, ankle: -0.12},
      armL: {shoulder: [0.28, 0, 0.17], elbow: -0.30, curl: 0.45},
      armR: {shoulder: [-0.28, 0, -0.17], elbow: -0.30, curl: 0.45}}},
  {scene: 'ep2demo-walk-b', character: 'Thanotto',
    pose: {pos: [0.2, GT + 0.05, 0.75], rotY: 1.25, torsoPitch: 0.10, headPitch: 0.08, headYaw: -0.35,
      legL: {hip: [0.38, 0, 0.03], knee: 0.60, ankle: -0.12},
      legR: {hip: [-0.38, 0, -0.03], knee: 0.25, ankle: 0.12},
      armL: {shoulder: [-0.28, 0, 0.17], elbow: -0.30, curl: 0.45},
      armR: {shoulder: [0.28, 0, -0.17], elbow: -0.30, curl: 0.45}}},
  {scene: 'ep2demo-entry-wave', character: 'Mara', scale: 0.92,
    pose: {pos: [2.62, GM, -0.05], rotY: -0.55, headYaw: -0.2,
      armL: {shoulder: [-0.45, 0, 2.41], elbow: -0.30, wrist: [0, 0, 0.50], curl: 0.12},
      armR: {shoulder: [-0.04, 0, -0.15], elbow: -0.20, curl: 0.35}}},
  {scene: 'ep2demo-counter-mara', character: 'Mara', scale: 0.92,
    pose: {...MARA_SPEAK, pos: [0.90, GM, -1.38], rotY: -0.32, headYaw: -0.10,
      armR: {shoulder: [-1.05, 0, -0.18], elbow: -0.59, wrist: [-0.08, 0, 0.08], curl: 0.22}},
    furniture: [counter(0.95, -0.55, 2.3)]},
  {scene: 'ep2demo-counter-thanotto', character: 'Thanotto',
    pose: {pos: [-1.15, GT, 0.55], rotY: 0.85, torsoPitch: 0.08, headPitch: 0.10, headYaw: 0.15,
      armL: {shoulder: [-0.08, 0, 0.16], elbow: -0.26, curl: 0.45},
      armR: {shoulder: [-0.55, 0, -0.20], elbow: -0.70, curl: 0.7}},
    furniture: [counter(0.95, -0.55, 2.3)]},
  {scene: 'ep2demo-carve', character: 'Thanotto', airborne: true,
    pose: {pos: [0, 0, -0.12], rotY: 0.12, torsoPitch: 0.05, headPitch: 0.38, headYaw: 0.05,
      legL: {hip: [-0.80, 0, 0.35], knee: 0.80, ankle: 0.05},
      legR: {hip: [-0.80, 0, -0.35], knee: 0.80, ankle: 0.05},
      armL: {shoulder: [-0.75, -0.9, 0.30], elbow: -1.55, wrist: [-0.3, 0, 0.25], curl: 0.75},
      armR: {shoulder: [-0.75, 0.9, -0.30], elbow: -1.55, wrist: [-0.3, 0, 0], curl: 0.85}},
    furniture: [{name: 'desk', min: [-0.95, 0.52, 0.12], max: [0.95, 0.60, 0.97]}],
    contacts: [{limb: 'handL', target: [0.18, 0.88, 0.31], tol: 0.16, label: 'leaf-in-hand'},
      {limb: 'handR', target: [-0.18, 0.88, 0.31], tol: 0.16, label: 'knife-at-leaf'}]},
  {scene: 'ep2demo-carve-mid', character: 'Thanotto', airborne: true,
    pose: {pos: [0, 0, -0.12], rotY: 0.12, torsoPitch: 0.05, headPitch: 0.38, headYaw: 0.05,
      legL: {hip: [-0.80, 0, 0.35], knee: 0.80, ankle: 0.05},
      legR: {hip: [-0.80, 0, -0.35], knee: 0.80, ankle: 0.05},
      armL: {shoulder: [-0.75, -0.9, 0.30], elbow: -1.55, wrist: [-0.3, 0, 0.25], curl: 0.75},
      armR: {shoulder: [-0.69, 0.9, -0.30], elbow: -1.43, wrist: [-0.3, 0, 0], curl: 0.85}},
    furniture: [{name: 'desk', min: [-0.95, 0.52, 0.12], max: [0.95, 0.60, 0.97]}]},
  {scene: 'ep2demo-phone', character: 'Thanotto',
    pose: {pos: [-0.9, GT, 0.55], rotY: 0.35, torsoPitch: 0.08, headPitch: 0.30, headYaw: 0.15,
      armL: {shoulder: [-0.08, 0, 0.16], elbow: -0.26, curl: 0.45},
      armR: {shoulder: [-1.15, 0, -0.22], elbow: -1.0, wrist: [-0.25, 0, 0], curl: 0.8}},
    furniture: [counter(0.95, -0.55, 2.3)]},

  // ---- ep2 demo v2 poses ----
  {scene: 'ep2v2-door-threshold', character: 'Thanotto',
    pose: {pos: [1.72, GT + 0.05, -0.45], rotY: 3.14, torsoPitch: 0.10, headPitch: 0.08, headYaw: -0.2,
      legL: {hip: [-0.38, 0, 0.03], knee: 0.25, ankle: 0.12},
      legR: {hip: [0.38, 0, -0.03], knee: 0.60, ankle: -0.12},
      armL: {shoulder: [0.28, 0, 0.17], elbow: -0.30, curl: 0.45},
      armR: {shoulder: [-0.85, 0, -0.14], elbow: -0.95, curl: 0.7}},
    furniture: [{name: 'door-frame-L', min: [1.10, 0, -0.90], max: [1.24, 2.3, -0.70]},
      {name: 'door-frame-R', min: [2.20, 0, -0.90], max: [2.34, 2.3, -0.70]}]},
  {scene: 'ep2v2-door-mara', character: 'Mara', scale: 0.92,
    pose: {pos: [1.72, GM + 0.04, -0.45], rotY: 3.14, torsoPitch: 0.06,
      legL: {hip: [-0.34, 0, 0.03], knee: 0.22, ankle: 0.1},
      legR: {hip: [0.34, 0, -0.03], knee: 0.52, ankle: -0.1},
      armL: {shoulder: [0.24, 0, 0.16], elbow: -0.28, curl: 0.35},
      armR: {shoulder: [-0.24, 0, -0.16], elbow: -0.28, curl: 0.35}},
    furniture: [{name: 'door-frame-L', min: [1.10, 0, -0.90], max: [1.24, 2.3, -0.70]},
      {name: 'door-frame-R', min: [2.20, 0, -0.90], max: [2.34, 2.3, -0.70]}]},
  {scene: 'ep2v2-mara-around-counter', character: 'Mara', scale: 0.92,
    pose: {pos: [2.68, GM + 0.04, -0.55], rotY: 3.0, torsoPitch: 0.06,
      legL: {hip: [-0.34, 0, 0.03], knee: 0.22, ankle: 0.1},
      legR: {hip: [0.34, 0, -0.03], knee: 0.52, ankle: -0.1},
      armL: {shoulder: [0.24, 0, 0.16], elbow: -0.28, curl: 0.35},
      armR: {shoulder: [-0.24, 0, -0.16], elbow: -0.28, curl: 0.35}},
    furniture: [counter(0.95, -0.55, 2.3)]},
  {scene: 'ep2v2-carve-contact', character: 'Thanotto', airborne: true,
    pose: {pos: [0, 0, -0.12], rotY: 0.12, torsoPitch: 0.05, headPitch: 0.38, headYaw: 0.05,
      legL: {hip: [-0.80, 0, 0.35], knee: 0.80, ankle: 0.05},
      legR: {hip: [-0.80, 0, -0.35], knee: 0.80, ankle: 0.05},
      armL: {shoulder: [-0.75, -0.9, 0.30], elbow: -1.55, wrist: [-0.3, 0, 0.25], curl: 0.75},
      armR: {shoulder: [-0.75, 0.9, -0.30], elbow: -1.55, wrist: [-0.3, 0, 0], curl: 0.85}},
    furniture: [{name: 'desk', min: [-0.95, 0.52, 0.12], max: [0.95, 0.60, 0.97]}]},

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
