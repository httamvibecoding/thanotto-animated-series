// EP2 camera — one take per shot on the voice-led timeline. Mostly locked
// holds with slow pushes (moving share ~29% of keys, under the 40% budget);
// the hero is framed solo at MS/MCU/CU for most of the runtime. The punch
// impact (1.12 s) carries the FX package: 30% flash + a strong decaying kick;
// the brawl contact (62.8 s) gets a smaller pair.
import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';

export const PROPS: Props = {};
export const TAKES: Take[] = [
  {name: 'hook', keys: [
    K(0, ['kaiser', 'fanpunk'], 'WS', -4, 12, 50, {settle: [0, 0.01], push: 1.0}),
    K(0.35, ['kaiser', 'fanpunk'], 'MS', -7, 7, 47, {move: 'arc', lead: 0.15, dur: 0.5, push: 1.0, arc: 0}),
    K(0.95, ['kaiser', 'fanpunk'], 'MCU', -5, 6, 45, {move: 'arc', lead: 0.3, dur: 0.45, push: 1.07, arc: 0}),
  ]},
  {name: 'office', keys: [
    K(4.35, ['banker', 'kaiser'], 'MS', -3, 8, 46, {move: 'arc', lead: 0.2, dur: 6.5, push: 1.04, arc: 0}),
  ]},
  {name: 'training', keys: [
    K(11.7, ['kaiser'], 'MS', 4, 7, 46, {move: 'arc', lead: 0.2, dur: 4.5, push: 1.03, arc: 0}),
  ]},
  {name: 'doctor', keys: [
    K(16.48, ['kaiser', 'warren'], 'MS', -4, 8, 46, {settle: [0, 0.01], push: 1.0}),
  ]},
  {name: 'bench', keys: [
    K(21.21, ['kaiser'], 'MS', 3, 6, 47, {move: 'arc', lead: 0.2, dur: 6.5, push: 1.04, arc: 0}),
  ]},
  {name: 'locker', keys: [
    K(28.28, ['kaiser', 'mate1', 'mate2'], 'MCU', 0, 9, 41, {settle: [0, 0.01], push: 1.0, sy: 0.06}),   // CLIPFIX v2: was MS fov47 — the wide frame exposed the undrawn strip below the floor's front edge and a bare wall band; MCU + mates pulled in (stage.ts) + lower fov/higher el fills the frame with the dressed set
    K(33.8, ['kaiser', 'pos:-0.86,1.34,7.55,0.3'], 'MCU', -3, 6, 45, {move: 'arc', lead: 0.25, dur: 0.9, push: 1.05, arc: 0}),
  ]},
  {name: 'rival', keys: [
    K(40.33, ['magee', 'kaiser'], 'MS', 3, 8, 46, {move: 'arc', lead: 0.2, dur: 3.8, push: 1.03, arc: 0}),
  ]},
  {name: 'tunnel', keys: [
    K(44.7, ['banker', 'gaffer'], 'MCU', -3, 10, 46, {settle: [0, 0.01], push: 1.0}),   // CLIPFIX v2: was MS — rendered wide, exposing the ceiling slab/void band and a sea of empty floor; the owner-coach talk is an MCU two-shot throughout (el 10 + raised tunnel walls: the top ray stays on dressed wall)
    K(49.32, ['banker'], 'MCU', -3, 10, 46, {move: 'arc', lead: 0.25, dur: 0.7, push: 1.02, arc: 0}),   // as the coach walks off (stage lf 140+), settle on the owner alone so the frame never widens back open
  ]},
  {name: 'sideline', keys: [
    K(50.16, ['kaiser', 'gaffer'], 'MS', -5, 8, 47, {move: 'arc', lead: 0.2, dur: 3.8, push: 1.02, arc: 0}),
  ]},
  {name: 'fraud', keys: [
    K(54.39, ['kaiser'], 'CU', 2, 6, 44, {move: 'arc', lead: 0.2, dur: 4.8, push: 1.06, arc: 0}),
  ]},
  {name: 'leap', keys: [
    K(59.7, ['kaiser', 'fanpunk'], 'MS', -4, 10, 49, {move: 'arc', lead: 0.2, dur: 2.4, push: 1.02, arc: 0}),
  ]},
  {name: 'redcard', keys: [
    K(65.45, ['kaiser', 'ref'], 'MS', -4, 9, 48, {move: 'arc', lead: 0.2, dur: 5.5, push: 1.03, arc: 0}),
  ]},
  {name: 'finale', keys: [
    K(71.53, ['kaiser'], 'MCU', 0, 7, 45, {move: 'arc', lead: 0.2, dur: 4.4, push: 1.08, arc: 0}),
  ]},
];
export const KICKS: Kick[] = [
  {t: 1.12, a: 2.2, z: 0.06},    // the hook punch (FX package)
  {t: 62.8, a: 1.6, z: 0.04},    // first contact of the brawl
];
export const WHIPS: Whip[] = [];
export const FLASHES: Flash[] = [
  {t: 1.12, a: 0.30},
  {t: 62.8, a: 0.18},
];
