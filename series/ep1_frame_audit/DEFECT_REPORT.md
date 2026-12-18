# Thanotto Ep1 — Frame defect audit (213 frames, every 2 s, 0:00–7:04)

Method: 9 contact sheets read as first viewer + technical check; heavy
candidates verified on original 1080p frames (verify/f_*.jpg). Ranges =
defect persists across sampled frames in that window. Clean frames omitted.

## Summary counts (defect instances by range)
| Category | Count |
|---|---|
| Body/hand interpenetration with furniture/props | 9 |
| Feet through floor / shoes sunk or missing | 8 |
| Message/notification card occluded or unreadable | 7 |
| Pose/action unreadable or unnatural | 8 |
| Face/colour (neighbour orange, expression) | 4 |
| Set edge / framing / subtitle covering content | 5 |
| **Total** | **41** |

Severity: **heavy 14, medium 17, light 10**.

## Defects in time order

### 0:00–0:06 — heavy? no. Snap hand fingers cluster, no clear fingertip contact (medium)
Cause: thumb/middle curl insufficient. Fix: increase curl, add spark at contact frame.

### 0:08–0:16 — Thanotto cropped left, leg/arm giant foreground, no blur (light)
Fix: pull camera back or add DOF/foreground blur.

### 0:18–0:30 — Seated on bed edge but knees are two yellow blocks, shoes barely contact rug (medium)
Cause: seated pose hip/knee angles, root height. Fix: ground-solve feet, lower root, bend knees so shins vertical, shoes flat.

### 0:22–0:30 — "UN-EMPLOYED" shelf cuts through text zone; word itself readable, not wrong-meaning (light)
Fix: shift text plane left/down or move shelf.

### 0:32–1:04 — Over-shoulder head fills ~half frame for 32 s, ear/hair patch dominates, desk story tiny (medium)
Cause: camera too close to head. Fix: pull back, offset head to edge third, enlarge desk props.

### 1:06–1:16 — Standing/walking: shoes sunk into rug, feet missing below pants, hand reaches floor (HEAVY, verified f_70)
Cause: root Y too low / leg length vs floor plane, no ground-solve. Fix: raise root until shoe sole = rug top; per-frame ground solve; check walk cycle foot plant.

### 1:12–1:16 — Back view: body overlaps chair/desk zone, arm swings through chair back area (medium)
Fix: widen walk path, keep clearance from chair AABB.

### 1:18–2:00 — Seated phone: chair mostly hidden, legs cut, phone flat in palms-down hands, typing unreadable (medium)
Fix: side angle, phone tilted to camera, thumb motion visible.

### 1:26–2:00 — Clint card small in wide shot; secondary line unreadable without zoom (medium)
Fix: Scene-1 style enlarged card overlay layer, larger type.

### 1:40–2:00 — Reply card occluded by Thanotto's head: "You have no…" / "I'm taking a…" cut off (HEAVY, verified f_106, f_114)
Cause: card plane in 3D behind character depth. Fix: render cards as foreground overlay (depthTest false / HUD layer) or move card left above head; never let head cover story text.

### 2:02–2:16 — Sitting pose reads as kneeling on rug, yellow knee blocks forward, hands on floor, no chair/bed contact (HEAVY)
Cause: seated root height + knee bend wrong. Fix: sit on chair/bed with butt contact, shins vertical, feet flat; or redesign pose.

### 2:18–2:22 — Rising/turning: body intersects chair, leg through chair seat (HEAVY)
Fix: move chair out of path or animate stand clear of chair AABB.

### 2:24–2:30 — Walking to window: head huge in frame, body cropped right, feet out of frame (medium)
Fix: wider shot, keep full body in frame during walk.

### 2:32–2:38 — Curtain pull: arm points at empty air, hand never touches curtain (HEAVY, verified f_154)
Cause: arm target not IK'd to curtain edge. Fix: parent hand target to curtain, animate curtain with hand.

### 2:40–2:46 — Trash bag green blob intersects leg and bed side; gathering action unreadable (HEAVY, verified f_160)
Fix: bag beside body with clearance, hand-to-bag contact, trash items visible entering bag.

### 2:48–3:06 — Wiping: cloth floats below side-table top, never touches desk surface; wipes air beside table (HEAVY, verified f_174)
Cause: cloth prop offset from hand/desk plane. Fix: cloth parented to palm, palm path constrained to desk top plane with contact shadow.

### 2:54–3:06 — Shoes sunk into rug again while standing at table (medium, f_174)
Fix: ground-solve as 1:06.

### 3:08–3:26 — Drawer bend: no drawer visible/open, head enormous, arm reaches floor, body through chair, trash bag under desk intersects desk leg (HEAVY, verified f_196)
Fix: camera on drawer side, drawer slides open, box visible in hands; move chair/bag clear.

### 3:28–3:48 — Sketchpad reading: pad not visible in hands; sitting/kneeling ambiguity repeats (medium)
Fix: pad prop in both hands tilted to camera, seated contact clear.

### 3:50–3:54 — Neighbour enters through door area, partly clipped by door/desk, plate tiny (medium)
Fix: doorway staging clear of desk, plate larger.

### 3:54–4:20 — Neighbour skin saturated orange, red scarf merges with face (HEAVY colour, verified f_236)
Cause: grade pushes warm skin + red scarf. Fix: desaturate neighbour skin material / selective grade exclude skin hue, deepen scarf value contrast.

### 3:54–4:20 — Thanotto leg/body intersects chair while standing facing neighbour; arm hangs through chair (HEAVY, f_236)
Fix: move chair, stand clear.

### 3:54–4:20 — Sketchpad text "A place where nothing has to be proven" tiny, only readable zoomed (light, f_236)
Fix: insert close-up of pad.

### 4:20–4:26 — Neighbour exit: body clipped by door frame/desk, Thanotto back blocks action (medium)
Fix: wider two-shot, exit path clear.

### 4:28–4:46 — Seated reflection: kneeling-block knees repeat, hands dangle to floor (medium)
Fix: seated pose fix as 2:02.

### 4:48–5:22 — Carving: wood is orange block, knife barely visible, blade contact unreadable in wide shot; no leaf shape/text visible (HEAVY story, verified f_288)
Fix: carving close-up insert, larger wood/leaf, blade contact spark/shavings, "Balance starts within" card/insert.

### 5:24–5:30 — Standing at desk: body overlaps chair, feet sunk, soup pot appears on cabinet without cooking action read (medium)
Fix: clearance + ground solve; cooking beat at pot with steam/stir.

### 5:32–5:42 — Eating: spoon thin stick to floor direction, no bowl in hands, steam blobs float as white eggs by door (HEAVY, verified f_332)
Cause: spoon prop orientation, steam sprites too large/solid. Fix: bowl in hand, spoon to mouth, smaller transparent steam wisps above pot only.

### 5:44–5:58 — Phone post card small; text unreadable in wide (medium)
Fix: enlarged overlay card.

### 5:58–6:22 — Notebook writing: notebook/pen not visible, hand moves over knees, text never shown (HEAVY story)
Fix: notebook on desk close-up, pen contact, "Day 1…" insert card.

### 6:24–6:28 — White rectangle sliver behind head (card edge peeking) reads as artifact (light)
Fix: fade cards fully or move clear of head silhouette.

### 6:30–6:40 — Comment card overlaps second card edge ("con…" visible), cards stack messy (medium, verified f_400)
Fix: sequential cards, one at a time, overlay layer.

### 6:40–6:58 — Willow & Pine card title cut at right edge ("Decor" clipped by card edge/head zone) (medium, f_412)
Fix: wider card canvas, padding, overlay layer.

### 6:48–6:58 — Reply button card occluded by head, only "Re…" visible — climax action unreadable (HEAVY, verified f_412)
Fix: overlay layer + tap close-up on phone.

### Throughout — Subtitles cover feet/floor contact zone in many frames, hiding foot defects and story props (light)
Fix: raise camera framing so action sits above subtitle band.

### Throughout — Side hair reads as ear pads in profile; scarf thick strip under chin (light, known)
Fix: hair shape taper, scarf folds.

### Throughout — Walls/floor amber-orange, beige pants mustard after grade (light)
Fix: reduce warm highlight in grade.

## Priority fix list
1. Cards to foreground overlay layer, enlarged (1:40, 5:44, 6:30, 6:48) — story comprehension.
2. Ground-solve feet + seated pose rebuild (1:06, 2:02, 2:54, 4:28).
3. Clearance: chair/desk/bed AABB vs body path (1:12, 2:18, 3:08, 3:54, 5:24).
4. Contact beats: curtain hand, cloth-desk, drawer-box, spoon-bowl-mouth, pen-notebook.
5. Inserts: carving leaf/text, sketchpad, notebook.
6. Neighbour skin/scarf colour separation.
7. Steam sprite fix; trash bag staging.
