# POSE QC — mandatory gate before any Thanotto-series render

Added 2026-12-18 after Jhon flagged the root defect class: limbs placed by
estimated angles interpenetrate the body/objects and land in wrong places
(ep1: body through objects, feet through floor, hand wiping air, trash bag
through leg, seated pose reading as kneeling).

## Tool

- Validator: `project/src/videos/06_thanotto/poseqc.ts`
  (FK mirrors character.tsx / mara.tsx / neighbour.tsx joint offsets).
- Cases: `project/src/videos/06_thanotto/poseqc.cases.ts`
- Run: `cd project && npx tsx src/videos/06_thanotto/poseqc.cases.ts`
  Exit 0 = all declared poses pass and all ep1 regressions are caught.

## What it checks (no render needed)

1. Joint limits: elbow [-2.45, 0.05] (elbow never bends backward),
   knee [-0.05, 2.30], ankle, shoulder pitch/roll, hip pitch, head pitch/yaw.
2. Limb capsules (upper arm, forearm, hand, thigh, shin) vs torso / head /
   hips oriented boxes — penetration > ~2.8 cm fails.
3. Limb vs non-adjacent limb overlap > ~3 cm fails (hand-hand = warn).
4. Limb vs declared furniture/prop AABBs (counter, desk, chair, door,
   trash bag, bed…) — declare every object a limb comes near.
5. Foot sole vs declared support height: below = fail, floating > 3.5 cm
   = warn (declare `airborne`/support height for seated or mid-stride).
6. Declared contact targets: hand/foot palm/toe must land within tolerance
   (default 9 cm) of the object it touches (desk surface, plate, phone…).
   A contact beat without a declared target is not checked — declare it.

## Rules

- Every new pose/scene gets a PoseCase BEFORE rendering stills or video.
- Sign convention trap found 2026-12-18: shoulder roll outward is
  POSITIVE for the left arm (side +1) and NEGATIVE for the right arm.
  Mara's speaking gesture had roll +0.30 on the right arm = arm driven
  9.4 cm into her torso. The validator catches this; eyeballing did not.
- Characters behind counters/desks: the hidden hand still exists in 3D.
  Mara stood close enough that her lowered hand was INSIDE the counter
  volume (10.8 cm) while looking fine on camera. Declare the counter AABB.
- Walking poses: solve root height so the support sole is at 0; the swing
  foot may float (warn), never sink (fail).
- Seated poses: declare chair seat height as support / airborne feet, and
  check shins vs hips/torso (ep1 kneeling read).
- Passing pose QC does not replace first-viewer frame QC (0.5 s sampling):
  it cannot judge expression, occlusion of cards, or readability.

## Honest limits

- Approximation, NOT true IK: capsules + boxes, sampled distances,
  hand = wrist-to-fingertip capsule, fingers/thumb not modelled,
  scarf/apron/hair volumes not modelled, furniture = AABB only
  (rotated furniture needs a conservative box).
- It validates declared poses at keyframes; interpolation between
  keyframes can still sweep a limb through an object — sample mid-beats
  as extra cases for large motions.
- Contact tolerance is palm-centre based; grip quality still needs the
  wrist-parented prop rule + visual check.

## Regression set (must always be caught)

Feet sunk through rug, trash bag through leg, cloth wiping air
(contact miss), arm through torso, elbow bent backward, seated shins
through hips/floor. If a validator change stops catching any of these,
the change is wrong.

## Sitting gate (tightened 2026-12-20, Jhon: sitting through bed)

Ep2 full shipped with Thanotto seated in the middle of the bed, hips 14 cm
below blanket top, shins through the bed front (0–32 s, 54–84 s, 466–514 s),
and carving seated with no chair under him (344–429 s). The gate passed
because it checked limbs only, and the seated case declared wrong leg angles
plus a bed box ending at z=0.72 (character at z=0.85, outside the box).

Rules now enforced in poseqc.ts:
- Body volumes (hips/torso/head) are checked against furniture AABBs.
- Seat furniture declares `seatTop` (bed blanket 0.62, chair seat 0.415);
  hips bottom must rest on it — sink > 2.5 cm fails, float > 6 cm warns.
- Thigh may compress a soft seat (warn > 3 cm, fail > 11 cm); shins, hands
  and torso get no allowance: shins must clear the bed/chair front.
- Declare furniture boxes at true set dimensions and the exact pose angles
  used in the scene; a case that does not match the scene is not a check.
- Sit/stand transitions interpolate two-phase (rise at the edge, then walk);
  no teleport swaps. Mid-transition poses get cases too.
- Regression: `ep2-regression-seated-through-bed` must always be caught.
