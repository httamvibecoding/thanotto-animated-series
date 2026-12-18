// 05_minh_room scene 2 — continuation (Jhon, 2026-12-08). Narration carried
// as on-screen subtitle phrases (no VO yet; re-time later). 60s, 1800f @30fps.
//   0-450    seated slumped; camera drifts from bowed face to dark phone
//   450-870  stands, two slow steps toward door, stops mid-room by the
//            untouched work shirt + bag on hooks; head lowers
//   870-1290 insert ECUs: banking app balance 3.400.000d, wall calendar
//            with circled rent note 2.800.000
//   1290-1800 walks back, lies staring at ceiling; POV of stained ceiling
//            + slow fan; slight darkening at the very end
import React from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame, useVideoConfig} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {
  B, Bed, C, Cyl, Room, Shadow, Shoes, Table, WindowWall,
  canvasTex, clamp01, easeOut, gradientMap, loadRig, outlineMat, rr,
  setMorph, smooth, toonMat, track, trackV3,
  type Rig as CharRig, type V3,
} from './scene';

// ---------- subtitles (exact narration wording, phrase by phrase) ----------
const SUBS: [number, number, string][] = [
  [15, 165, 'Người ta hay nghĩ khoảnh khắc đáng sợ nhất'],
  [165, 300, 'của thất nghiệp là lúc nhận quyết định cho nghỉ việc.'],
  [315, 420, 'Không phải đâu.'],
  [450, 600, 'Khoảnh khắc đáng sợ nhất là sáng thứ Hai đầu tiên sau đó.'],
  [600, 765, 'Khi chuông báo thức vẫn reo đúng bảy giờ sáng theo thói quen cũ…'],
  [765, 960, 'nhưng bạn mở mắt ra và nhận ra mình chẳng còn nơi nào bắt buộc phải đến nữa.'],
  [990, 1140, 'Trong tài khoản của mình sáng nay còn đúng ba triệu bốn trăm nghìn.'],
  [1155, 1275, 'Tiền trọ đầu tháng sau là hai triệu tám.'],
  [1290, 1455, 'Và suốt ba tuần qua, kể từ ngày công ty cắt giảm nhân sự,'],
  [1455, 1605, 'thứ duy nhất mình làm đều đặn mỗi ngày…'],
  [1605, 1785, 'là nằm im nhìn trần nhà, và tự hỏi mình đã làm sai ở đâu.'],
];

const Subtitles: React.FC<{f: number}> = ({f}) => {
  const {width, height} = useVideoConfig();
  const cur = SUBS.find(([a, b]) => f >= a && f < b);
  if (!cur) return null;
  const [a, b, text] = cur;
  const op = Math.min(smooth((f - a) / 14), smooth((b - f) / 14));
  const u = width / 1080;
  return (
    <AbsoluteFill style={{justifyContent: 'flex-end', alignItems: 'center', paddingBottom: height * 0.07, pointerEvents: 'none'}}>
      <div style={{
        opacity: op, textAlign: 'center', maxWidth: '87%',
        fontFamily: 'Arial, Helvetica, sans-serif', fontWeight: 600,
        fontSize: width * 0.042, lineHeight: 1.38, color: '#f5f1e8',
        textShadow: `${2.5 * u}px ${2.5 * u}px 0 rgba(16,17,22,0.9), ${-2.5 * u}px ${2.5 * u}px 0 rgba(16,17,22,0.9), ${2.5 * u}px ${-2.5 * u}px 0 rgba(16,17,22,0.9), ${-2.5 * u}px ${-2.5 * u}px 0 rgba(16,17,22,0.9), 0 ${6 * u}px ${18 * u}px rgba(0,0,0,0.55)`,
      }}>{text}</div>
    </AbsoluteFill>
  );
};

// ---------- camera ----------
const CAM_KEYS: [number, V3, V3][] = [
  [0,    [1.25, 1.38, 1.35],   [-0.52, 0.92, -0.55]],
  [240,  [0.55, 1.25, 0.75],   [-1.00, 0.85, -0.95]],
  [390,  [-0.72, 1.16, -0.05], [-1.60, 0.72, -1.14]],
  [480,  [0.55, 1.55, 1.95],   [-0.75, 1.15, -1.00]],
  [600,  [1.45, 1.78, 3.05],   [-0.55, 1.22, -1.05]],
  [780,  [0.85, 1.55, 2.55],   [0.40, 1.02, -1.20]],
  [930,  [0.70, 1.50, 2.35],   [0.48, 1.00, -1.25]],
  [1050, [-0.95, 1.08, -0.48], [-1.60, 0.74, -1.14]],
  [1155, [-0.98, 1.06, -0.52], [-1.60, 0.74, -1.14]],
  [1260, [-0.08, 1.60, -0.18], [-0.08, 1.58, -1.60]],
  [1320, [-0.08, 1.60, -0.18], [-0.08, 1.58, -1.60]],
  [1410, [0.85, 1.45, 1.35],   [-0.55, 0.75, -0.75]],
  [1560, [0.18, 1.62, -0.30],  [-0.82, 0.72, -1.18]],
  [1650, [0.05, 1.55, -0.45],  [-0.82, 0.72, -1.18]],
  [1740, [-0.85, 0.78, -0.72], [-0.55, 2.90, -0.45]],
  [1800, [-0.85, 0.78, -0.72], [-0.55, 2.90, -0.45]],
];

const CamRig: React.FC<{f: number}> = ({f}) => {
  const {camera, gl} = useThree();
  gl.toneMapping = THREE.NoToneMapping;
  const cam = camera as THREE.PerspectiveCamera;
  cam.position.set(...trackV3(f, CAM_KEYS.map(([k, p]) => [k, p] as [number, V3])));
  cam.fov = 42;
  cam.near = 0.05; cam.far = 40;
  cam.lookAt(...trackV3(f, CAM_KEYS.map(([k, , l]) => [k, l] as [number, V3])));
  cam.updateProjectionMatrix();
  return null;
};

// ---------- character ----------
const blink2 = (f: number) => {
  for (const c of [150, 470, 760, 1080, 1420, 1700]) {
    const d = Math.abs(f - c);
    if (d < 5) return Math.sin((1 - d / 5) * Math.PI * 0.5);
  }
  return 0;
};

// long weary sigh while lying (Jhon v2): inhale f1500-1527 (50.0-50.9 s),
// exhale f1527-1605 (50.9-53.5 s), synced to synthesised breath audio.
const sighIn = (f: number) => smooth((f - 1500) / 27) * (1 - smooth((f - 1527) / 20));
const sighOut = (f: number) => smooth((f - 1527) / 24) * (1 - smooth((f - 1575) / 55));
const sighBlink = (f: number) => {
  const heavy = 0.36 * smooth((f - 1527) / 30) * (1 - smooth((f - 1605) / 50));
  const d = Math.abs(f - 1662); // one slow blink after the sigh
  const slow = d < 14 ? Math.sin((1 - d / 14) * Math.PI * 0.5) * 0.85 : 0;
  return Math.max(heavy, slow);
};

// ---------- locomotion (v2 fix, Jhon: feet flicker / abnormal movement) ----------
// GLB legs are rigid (no knee/ankle): boot toe z=+0.183, heel z=-0.146 rel hip,
// hip 0.565 above root origin. Any hip swing digs a boot corner below the
// floor (~2 cm at the old +-0.34 rad) -> clip in/out flicker, and the old bob
// peaked at zero swing. Fix: discrete heavy steps (swing -> plant -> weight-
// shift pause), pelvis roll toward the stance leg, swing-leg abduction lift,
// body advance matched to stance-leg angle (no skating), and an exact
// ground-solve lift every frame so neither boot ever goes below y=0.
const SCALE = 0.78;
const LEG_L = 0.565;          // hip joint -> boot sole, model units
const HIP_X = 0.1516;         // hip lateral offset from pelvis centre
const PELVIS_Y = 0.64;        // pelvis_joint height rel root origin
const HIP_DY = -0.075;        // hip joint below pelvis_joint
const TOE_Z = 0.183, HEEL_Z = -0.146;

// alpha = leg angle from vertical, + = forward. hip rotation.x = -alpha.
// Returns pelvis lift (world m) so the lowest boot corner sits exactly on y=0.
const groundLift = (aL: number, aR: number, roll: number, abdL: number, abdR: number) => {
  const req = (alpha: number, hipX: number, abd: number) => {
    const hipH = PELVIS_Y + hipX * Math.sin(roll) + HIP_DY * Math.cos(roll);
    const th = -alpha;
    const cornerMin = Math.min(
      -LEG_L * Math.cos(th) - HEEL_Z * Math.sin(th),
      -LEG_L * Math.cos(th) - TOE_Z * Math.sin(th),
    ) * Math.cos(abd);
    return -(hipH + cornerMin);
  };
  return Math.max(0, req(aL, HIP_X, abdL), req(aR, -HIP_X, abdR)) * SCALE;
};

type Gait = {aL: number; aR: number; roll: number; abdL: number; abdR: number; advance: number; liftBump: number};

// Discrete heavy steps over window [a,b] covering `dist` metres in `steps`
// steps. First/last are half-steps (entry/exit from standing), settle at the
// end. Step progress dwells at the extremes (plant / weight shift) and moves
// through mid-swing; body advance is derived from the stance-leg angle so
// the planted boot does not skate. Pelvis roll is the equalising roll for
// the two rigid boots (front hip drops slightly: toe/heel dig asymmetry),
// swing leg clears via abduction + a small lift bump. Verified numerically:
// stance-boot hover <=3.3 mm, swing clearance >=3.5 mm, lift smooth.
const gait = (f: number, a: number, b: number, dist: number, steps: number, settle: number): Gait | null => {
  if (f < a || f > b) return null;
  const alphaMax = Math.asin(Math.min(0.9, dist / (2 * steps * LEG_L * SCALE)));
  const half = LEG_L * SCALE * Math.sin(alphaMax); // advance of a half-step
  const stepDur = (b - settle - a) / steps;
  const abdMax = 0.24, bumpMax = 0.004, rollK = 0.063;

  if (f >= b - settle) {
    // settle: both legs return to vertical, body centres over the feet
    const q = smooth((f - (b - settle)) / settle);
    const lastSwingIsL = (steps - 1) % 2 === 0;
    const aLast = alphaMax * (1 - q), aPrev = -alphaMax * (1 - q);
    const aL = lastSwingIsL ? aLast : aPrev;
    const aR = lastSwingIsL ? aPrev : aLast;
    return {
      aL, aR,
      roll: -rollK * (aL - aR),
      abdL: 0, abdR: 0,
      advance: dist - half + half * q,
      liftBump: 0,
    };
  }
  const i = Math.min(steps - 1, Math.floor((f - a) / stepDur));
  const t = (f - a - i * stepDur) / stepDur;
  const swingIsL = i % 2 === 0;               // first step: left leg swings
  const p = t - 0.55 * Math.sin(2 * Math.PI * t) / (2 * Math.PI); // dwell at extremes
  const aSwing0 = i === 0 ? 0 : -alphaMax;
  const aStance0 = i === 0 ? 0 : alphaMax;
  const aSwing = aSwing0 + (alphaMax - aSwing0) * p;
  const aStance = aStance0 + (-alphaMax - aStance0) * p;
  const advStart = i === 0 ? 0 : half + (i - 1) * 2 * half;
  const advance = advStart + LEG_L * SCALE * (Math.sin(aStance0) - Math.sin(aStance));
  const aL = swingIsL ? aSwing : aStance;
  const aR = swingIsL ? aStance : aSwing;
  const abd = abdMax * Math.pow(Math.sin(Math.PI * p), 1.5);
  return {
    aL, aR,
    roll: -rollK * (aL - aR),
    abdL: swingIsL ? abd : 0,
    abdR: swingIsL ? 0 : abd,
    advance,
    liftBump: bumpMax * Math.sin(Math.PI * p) * SCALE,
  };
};

const Character2: React.FC<{f: number; rig: CharRig | null}> = ({f, rig}) => {
  const pos = trackV3(f, [
    [0, [-0.48, 0.06, -0.55]],
    [450, [-0.48, 0.06, -0.55]],
    [545, [-0.36, 0.0, -0.55]],
    [720, [0.30, 0.0, -0.85]],
    [1290, [0.30, 0.0, -0.85]],
    [1380, [-0.15, 0.0, -0.55]],
    [1470, [-0.85, 0.70, -0.16]],
    [1800, [-0.85, 0.70, -0.16]],
  ]);
  // discrete ground-solved steps; windows/endpoints unchanged (sync kept)
  const g1 = gait(f, 545, 720, Math.hypot(0.66, -0.30), 4, 20);   // to mid-room
  const g2 = gait(f, 1290, 1380, Math.hypot(-0.45, 0.30), 3, 12); // back to bed
  const g = g1 ?? g2;
  if (g1) {
    const d = Math.hypot(0.66, -0.30);
    pos[0] = -0.36 + (0.66 / d) * g1.advance;
    pos[2] = -0.55 + (-0.30 / d) * g1.advance;
  } else if (g2) {
    const d = Math.hypot(-0.45, 0.30);
    pos[0] = 0.30 + (-0.45 / d) * g2.advance;
    pos[2] = -0.85 + (0.30 / d) * g2.advance;
  }
  const yaw = track(f, [
    [0, Math.PI / 2], [450, Math.PI / 2], [560, 1.85], [720, 2.45],
    [800, Math.PI], [1290, Math.PI], [1340, -0.98], [1420, -0.98], [1800, -0.98],
  ]);
  const lieK = smooth((f - 1380) / 90);
  const qYaw = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw, 0));
  const qLie = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const quat = qYaw.slerp(qLie, lieK);

  const breathe = Math.sin(f / 34) * 0.012;
  // sigh: chest rises on inhale, drops and settles on exhale
  const sighTorso = -0.028 * sighIn(f) + 0.040 * sighOut(f);
  const torsoX = track(f, [[0, 0.30], [450, 0.30], [545, 0.16], [720, 0.14], [870, 0.20], [1290, 0.20], [1470, 0.02], [1800, 0.02]]) + breathe + sighTorso;
  const neckX = track(f, [[0, 0.34], [450, 0.34], [600, 0.22], [720, 0.26], [840, 0.42], [1290, 0.38], [1470, 0.05], [1800, 0.05]]);
  const hipBase = track(f, [[0, -0.47], [450, -0.47], [545, 0], [1800, 0]]);
  // leg angles: gait alpha (+forward) -> hip rotation.x = -alpha; outside the
  // walk windows legs follow hipBase (seated bend -> standing)
  const aL = g ? g.aL : -hipBase;
  const aR = g ? g.aR : -hipBase;
  const roll = g ? g.roll : 0;
  const abdL = 0.03 + (g ? g.abdL : 0);
  const abdR = -0.03 - (g ? g.abdR : 0);
  // ground-solve: lift pelvis so no boot corner ever clips the floor.
  // Applies in walk windows and through stand-up; seated hover is intentional
  // (pos[1] track already above the lift there), lying is excluded.
  if (f < 1380) pos[1] = Math.max(pos[1], groundLift(aL, aR, roll, abdL, abdR) + (g ? g.liftBump : 0));
  const armBase = track(f, [[0, -0.46], [450, -0.46], [545, -0.18], [720, -0.16], [870, -0.14], [1470, -0.08], [1800, -0.08]]);
  const armSwing = g ? (g.aL - g.aR) / 2 * 0.40 : 0; // gentle counter-swing
  const shRX = armBase + armSwing;
  const shLX = armBase - armSwing;
  // shoulders sink during the sigh exhale
  const shRZ = track(f, [[0, 0.10], [545, 0.17], [870, 0.20], [1470, 0.14], [1800, 0.14]]) - 0.045 * sighOut(f);
  const shLZ = -shRZ;

  if (!rig) return null;
  const J = rig.joints;
  if (J.pelvis_joint) J.pelvis_joint.rotation.set(0, 0, roll);
  if (J.torso_joint) J.torso_joint.rotation.set(torsoX, 0, 0);
  if (J.neck_joint) J.neck_joint.rotation.set(neckX, 0.06, -roll * 0.55);
  if (J.right_shoulder_joint) J.right_shoulder_joint.rotation.set(shRX, 0, shRZ);
  if (J.left_shoulder_joint) J.left_shoulder_joint.rotation.set(shLX, 0, shLZ);
  if (J.left_hip_joint) J.left_hip_joint.rotation.set(-aL, 0, abdL);
  if (J.right_hip_joint) J.right_hip_joint.rotation.set(-aR, 0, abdR);
  if (J.cape_joint) J.cape_joint.rotation.set(track(f, [[0, -0.10], [1380, -0.10], [1470, 0.10], [1800, 0.10]]), 0, 0);
  setMorph(rig, 'Blink', Math.max(blink2(f), sighBlink(f)));
  // dejected/weary: Sad rises through the exhale, eases after
  setMorph(rig, 'Sad_Sweatdrop', track(f, [[0, 0.65], [1527, 0.65], [1605, 0.80], [1700, 0.72], [1800, 0.60]]));
  // mouth opens very slightly on the exhale, then closes
  setMorph(rig, 'Talk_Open', 0.15 * sighOut(f));

  return (
    <group position={pos} quaternion={quat} scale={[0.78, 0.78, 0.78]}>
      <primitive object={rig.root} />
    </group>
  );
};

// ---------- phone (dark -> banking app) ----------
const darkTex = () => canvasTex(512, 1024, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#161c28'); gr.addColorStop(1, '#0b0f16');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.textAlign = 'center';
  g.fillStyle = 'rgba(160,175,200,0.5)';
  g.font = '600 34px Arial, sans-serif';
  g.fillText('Thứ Hai', w / 2, 150);
  g.fillStyle = 'rgba(220,230,245,0.55)';
  g.font = '800 104px Arial, sans-serif';
  g.fillText('07:12', w / 2, 268);
});

const bankTex = () => canvasTex(512, 1024, (g, w, h) => {
  g.fillStyle = '#eef1f5'; g.fillRect(0, 0, w, h);
  // header band
  g.fillStyle = '#14532d'; g.fillRect(0, 0, w, 150);
  g.textAlign = 'left';
  g.fillStyle = '#ffffff';
  g.font = '800 40px Arial, sans-serif';
  g.fillText('NGÂN HÀNG', 40, 68);
  g.fillStyle = 'rgba(255,255,255,0.75)';
  g.font = '500 29px Arial, sans-serif';
  g.fillText('Tài khoản thanh toán  •••4821', 40, 118);
  // balance card
  rr(g, 32, 190, w - 64, 300, 28);
  g.fillStyle = '#ffffff'; g.fill();
  g.strokeStyle = '#d4dae2'; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#5a6577';
  g.font = '600 32px Arial, sans-serif';
  g.fillText('Số dư khả dụng', 64, 262);
  g.fillStyle = '#14202e';
  g.font = '800 80px Arial, sans-serif';
  g.fillText('3.400.000đ', 60, 372);
  g.fillStyle = '#8a94a6';
  g.font = '500 28px Arial, sans-serif';
  g.fillText('Cập nhật 07:12 · Thứ Hai', 64, 442);
  // recent transactions
  g.fillStyle = '#5a6577';
  g.font = '700 30px Arial, sans-serif';
  g.fillText('Giao dịch gần đây', 40, 580);
  const rows: [string, string, string][] = [
    ['Lương tháng 11', '+12.500.000', '#1c7a3d'],
    ['Tiền trọ tháng 11', '−2.800.000', '#b03a3a'],
    ['Điện · nước · mạng', '−486.000', '#b03a3a'],
  ];
  rows.forEach(([label, amt, col], i) => {
    const y = 640 + i * 92;
    rr(g, 32, y - 48, w - 64, 78, 18);
    g.fillStyle = '#ffffff'; g.fill();
    g.fillStyle = '#2a3442';
    g.font = '600 29px Arial, sans-serif';
    g.textAlign = 'left'; g.fillText(label, 56, y + 2);
    g.fillStyle = col;
    g.font = '700 29px Arial, sans-serif';
    g.textAlign = 'right'; g.fillText(amt, w - 56, y + 2);
    g.textAlign = 'left';
  });
});

const Phone2: React.FC<{f: number}> = ({f}) => {
  const dark = React.useMemo(darkTex, []);
  const bank = React.useMemo(bankTex, []);
  const tapK = smooth((f - 1035) / 10);
  const rippleK = clamp01((f - 1035) / 16);
  return (
    <group position={[-1.60, 0.755, -1.14]} rotation={[-0.46, 0.10, 0]}>
      <B size={[0.20, 0.39, 0.022]} r={0.018} color={C.phone} outline={0.006} />
      <mesh position={[0, 0, 0.0125]}>
        <planeGeometry args={[0.182, 0.368]} />
        <meshBasicMaterial map={dark} transparent opacity={1 - tapK} />
      </mesh>
      <mesh position={[0, 0, 0.0135]}>
        <planeGeometry args={[0.182, 0.368]} />
        <meshBasicMaterial map={bank} transparent opacity={tapK} />
      </mesh>
      {rippleK > 0 && rippleK < 1 && (
        <mesh position={[0.01, -0.02, 0.018]}>
          <ringGeometry args={[0.012 + rippleK * 0.05, 0.016 + rippleK * 0.05, 32]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.7 * (1 - rippleK)} depthWrite={false} />
        </mesh>
      )}
      <pointLight position={[0, 0.05, 0.22]} color="#cfe0d8"
        intensity={track(f, [[0, 0.03], [1035, 0.03], [1060, 0.16], [1200, 0.10], [1400, 0.0], [1800, 0.0]])}
        distance={1.6} decay={1.6} />
    </group>
  );
};

// ---------- door + hooks + shirt + bag + calendar (back wall) ----------
const calendarTex = () => canvasTex(640, 820, (g, w, h) => {
  g.fillStyle = '#e8e4da'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8c3b34'; g.fillRect(0, 0, w, 104);
  g.textAlign = 'center';
  g.fillStyle = '#f4ead8';
  g.font = '800 54px Arial, sans-serif';
  g.fillText('THÁNG 12', w / 2, 70);
  const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
  const x0 = 52, y0 = 168, cw = (w - 104) / 7, chh = 66;
  g.font = '700 27px Arial, sans-serif';
  days.forEach((d, i) => {
    g.fillStyle = i >= 5 ? '#b03a3a' : '#5a6577';
    g.fillText(d, x0 + cw * (i + 0.5), y0);
  });
  g.font = '600 31px Arial, sans-serif';
  let day = 1;
  for (let r = 0; r < 5 && day <= 31; r++) {
    for (let c = 0; c < 7 && day <= 31; c++) {
      const x = x0 + cw * (c + 0.5), y = y0 + 52 + r * chh;
      const isRent = day === 1;
      g.fillStyle = isRent ? '#b03a3a' : (c >= 5 ? '#a06a64' : '#3a4250');
      g.font = isRent ? '800 36px Arial, sans-serif' : '600 31px Arial, sans-serif';
      g.fillText(String(day), x, y + 10);
      if (isRent) {
        g.strokeStyle = '#c0392b'; g.lineWidth = 6;
        g.beginPath(); g.ellipse(x, y, 34, 27, -0.08, 0, Math.PI * 2); g.stroke();
        g.beginPath(); g.ellipse(x + 2, y + 1, 37, 30, 0.05, 0, Math.PI * 2); g.stroke();
      }
      day++;
    }
  }
  // handwritten rent note
  g.save();
  g.translate(w / 2, 668);
  g.rotate(-0.018);
  g.fillStyle = '#b03a3a';
  g.font = '700 47px "Segoe Print", "Comic Sans MS", cursive';
  g.fillText('Tiền trọ: 2.800.000', 0, 0);
  g.strokeStyle = 'rgba(192,57,43,0.75)'; g.lineWidth = 4;
  g.beginPath(); g.moveTo(-228, 22); g.quadraticCurveTo(0, 32, 228, 20); g.stroke();
  g.restore();
  g.fillStyle = '#8a8578';
  g.font = '500 24px Arial, sans-serif';
  g.fillText('đầu tháng sau', w / 2, 740);
});

const BackWallProps: React.FC = () => {
  const cal = React.useMemo(calendarTex, []);
  return (
    <group>
      {/* calendar */}
      <group position={[-0.08, 1.62, -1.585]} rotation={[0, 0, 0.012]}>
        <B size={[0.66, 0.84, 0.018]} color="#d8d2c4" outline={0.008} />
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[0.62, 0.80]} />
          <meshBasicMaterial map={cal} />
        </mesh>
        <Cyl rt={0.016} rb={0.016} h={0.03} pos={[0, 0.45, 0.01]} rot={[Math.PI / 2, 0, 0]} color="#3c3f47" outline={0.004} />
      </group>
      {/* hooks rail */}
      <B size={[0.62, 0.055, 0.03]} pos={[0.74, 1.86, -1.575]} color="#4c4238" outline={0.007} />
      {[0.60, 0.90].map((x, i) => (
        <Cyl key={i} rt={0.013} rb={0.013} h={0.09} pos={[x, 1.86, -1.53]} rot={[Math.PI / 2.4, 0, 0]} color="#3c3f47" outline={0.004} />
      ))}
      {/* work shirt on hanger, untouched */}
      <group position={[0.60, 1.84, -1.52]}>
        <Cyl rt={0.008} rb={0.008} h={0.07} pos={[0, -0.02, 0]} color="#3c3f47" outline={0.003} />
        <B size={[0.42, 0.022, 0.02]} pos={[0, -0.085, 0]} color="#3c3f47" outline={0.004} />
        <B size={[0.42, 0.62, 0.055]} r={0.03} pos={[0, -0.44, 0]} color="#7d8aa0" outline={0.009} />
        <B size={[0.13, 0.40, 0.05]} r={0.025} pos={[-0.27, -0.36, 0]} rot={[0, 0, 0.13]} color="#74829a" outline={0.008} />
        <B size={[0.13, 0.40, 0.05]} r={0.025} pos={[0.27, -0.36, 0]} rot={[0, 0, -0.13]} color="#74829a" outline={0.008} />
        <B size={[0.16, 0.07, 0.06]} r={0.02} pos={[0, -0.15, 0.005]} color="#93a2b8" outline={0.007} />
        <B size={[0.022, 0.52, 0.012]} pos={[0, -0.45, 0.032]} color="#5d6b80" outline={0} />
        {[0, 1, 2, 3].map((i) => (
          <Cyl key={i} rt={0.011} rb={0.011} h={0.012} pos={[0, -0.26 - i * 0.13, 0.04]} rot={[Math.PI / 2, 0, 0]} color="#d8dce2" outline={0.003} />
        ))}
      </group>
      {/* work bag hanging beside shirt */}
      <group position={[0.92, 1.84, -1.47]}>
        <B size={[0.035, 0.34, 0.02]} pos={[-0.09, -0.17, 0]} rot={[0, 0, 0.28]} color="#3a332c" outline={0.005} />
        <B size={[0.035, 0.34, 0.02]} pos={[0.09, -0.17, 0]} rot={[0, 0, -0.28]} color="#3a332c" outline={0.005} />
        <B size={[0.36, 0.42, 0.13]} r={0.04} pos={[0, -0.56, 0]} color="#4a4238" outline={0.009} />
        <B size={[0.36, 0.17, 0.14]} r={0.04} pos={[0, -0.43, 0.005]} color="#554a3e" outline={0.008} />
        <B size={[0.07, 0.05, 0.02]} pos={[0, -0.52, 0.075]} color="#8a8f99" outline={0.004} />
        <B size={[0.20, 0.10, 0.02]} pos={[0, -0.66, 0.07]} color="#40382e" outline={0.005} />
      </group>
      {/* door */}
      <group position={[1.34, 0, -1.60]}>
        <B size={[0.86, 2.08, 0.07]} pos={[0, 1.04, 0]} color="#5d5148" outline={0.01} />
        <B size={[0.74, 1.96, 0.05]} pos={[0, 1.0, 0.025]} color="#6a5d50" outline={0.008} />
        <B size={[0.52, 0.72, 0.03]} pos={[0, 1.48, 0.055]} color="#615448" outline={0.007} />
        <B size={[0.52, 0.72, 0.03]} pos={[0, 0.55, 0.055]} color="#615448" outline={0.007} />
        <Cyl rt={0.032} rb={0.032} h={0.05} pos={[-0.30, 1.02, 0.075]} rot={[Math.PI / 2, 0, 0]} color="#8a8f99" outline={0.005} />
        <B size={[0.74, 0.035, 0.02]} pos={[0, 0.035, 0.06]} color="#2e2a26" outline={0} />
      </group>
      <Shadow x={0.68} z={-1.35} w={1.1} d={0.5} opacity={0.18} />
    </group>
  );
};

// ---------- ceiling stain + fan (POV beat) ----------
const ceilingTex = () => canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = '#9aa1ab'; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 34; i++) {
    const x = (i * 271) % w, y = (i * 389) % h, r = 40 + ((i * 53) % 150);
    const gr = g.createRadialGradient(x, y, 4, x, y, r);
    gr.addColorStop(0, i % 4 === 0 ? 'rgba(122,104,78,0.34)' : 'rgba(96,102,114,0.30)');
    gr.addColorStop(0.75, 'rgba(110,110,104,0.14)');
    gr.addColorStop(1, 'rgba(110,110,104,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }
  // water-stain rings
  for (const [x, y, r] of [[300, 330, 120], [720, 640, 90], [560, 220, 64]] as const) {
    g.strokeStyle = 'rgba(128,106,76,0.45)'; g.lineWidth = 7;
    g.beginPath(); g.ellipse(x, y, r, r * 0.78, 0.4, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(128,106,76,0.25)'; g.lineWidth = 16;
    g.beginPath(); g.ellipse(x, y, r * 0.82, r * 0.64, 0.4, 0, Math.PI * 2); g.stroke();
  }
  // hairline cracks
  g.strokeStyle = 'rgba(70,74,84,0.55)'; g.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    let x = (i * 337) % w, y = (i * 197) % h;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 6; s++) { x += 34 - ((i * 31 + s * 47) % 60); y += 26 + ((i * 17 + s * 29) % 40); g.lineTo(x, y); }
    g.stroke();
  }
});

const CeilingFan: React.FC<{f: number}> = ({f}) => {
  const ceil = React.useMemo(() => new THREE.MeshToonMaterial({map: ceilingTex(), gradientMap}), []);
  const slow = f <= 1650 ? f : 1650 + (f - 1650) * (1 - 0.45 * smooth((f - 1650) / 150));
  const ang = slow * 0.011;
  return (
    <group>
      <mesh position={[-0.3, 2.895, -0.4]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.6, 4.6]} />
        <meshBasicMaterial map={ceil.map ?? undefined} color="#b4bac3" />
      </mesh>
      <group position={[-0.35, 2.90, -0.30]}>
        <Cyl rt={0.022} rb={0.022} h={0.24} pos={[0, -0.12, 0]} color="#3c3f47" outline={0.005} />
        <group position={[0, -0.26, 0]} rotation={[0, ang, 0]}>
          <Cyl rt={0.10} rb={0.12} h={0.11} outline={0.008} material={new THREE.MeshBasicMaterial({color: '#59616c'})} />
          {[0, 1, 2].map((i) => (
            <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
              <B size={[0.38, 0.016, 0.15]} r={0.008} pos={[0.27, 0, 0]} rot={[0.16, 0, 0]} outline={0.006} material={new THREE.MeshBasicMaterial({color: '#6d7580'})} />
            </group>
          ))}
        </group>
        <Cyl rt={0.045} rb={0.06} h={0.07} pos={[0, -0.35, 0]} color="#565c66" outline={0.006} />
      </group>
    </group>
  );
};

// ---------- scene ----------
export const MinhRoom2Scene: React.FC = () => {
  const {width, height} = useVideoConfig();
  const f = useCurrentFrame();
  const [rig, setRig] = React.useState<CharRig | null>(null);
  const [handle] = React.useState(() => delayRender('load thor.glb scene2'));
  React.useEffect(() => {
    loadRig().then((r) => { setRig(r); requestAnimationFrame(() => requestAnimationFrame(() => continueRender(handle))); })
      .catch(() => continueRender(handle));
  }, [handle]);
  const endDark = track(f, [[1710, 0], [1800, 0.18]]);
  return (
    <AbsoluteFill style={{backgroundColor: '#565d69'}}>
      <ThreeCanvas width={width} height={height} camera={{position: [0.42, 1.22, 0.42], fov: 42}}>
        <CamRig f={f} />
        <hemisphereLight args={['#93a2b5', '#3d4148', 0.78]} />
        <directionalLight position={[-2.4, 2.3, -0.9]} intensity={0.85} color="#b9c6d4" />
        <directionalLight position={[1.8, 2.6, 2.8]} intensity={0.30} color="#8d99ab" />
        <Room />
        <WindowWall f={660 + f * 0.04} />
        <Bed />
        <Table />
        <Phone2 f={f} />
        <Shoes f={700} />
        <BackWallProps />
        <CeilingFan f={f} />
        <Character2 f={f} rig={rig} />
      </ThreeCanvas>
      <Subtitles f={f} />
      {endDark > 0 && <AbsoluteFill style={{backgroundColor: '#0c0d12', opacity: endDark, pointerEvents: 'none'}} />}
    </AbsoluteFill>
  );
};
