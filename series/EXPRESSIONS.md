# Expression system (2026-12-18, Jhon add-on)

Continuous FaceParams in character.tsx: browRaise, browTilt (inner end),
browAsym, lid aperture, mouthCurve, mouthOpen, mouthWidth, cheek raise.
Presets are points in this space; blendFace() smoothstep-blends between
them per beat (no pops). blinkLid(t, seed): natural blink every
3.4-4.6 s, 0.22 s close-open, layered over any expression.
Head tilt (headRoll) couples with emotion in scene code; gaze is a
separate pose channel.

Thanotto presets: tired, anxious (brows raised+tilted, wide lids, small
open mouth), relief (lids soften, mouth opens in exhale, cheeks rise),
focused (brows lowered/inner-down, narrow mouth), pride (gentle smile,
cheeks), smile, sad, sigh, blink.
Mara presets (mara.tsx MARA_FACE): welcome, speaking (mouthOpen animated
while talking), concern (brows tilted, mouth downturned), encourage,
smile, neutral, blink.

Ep2 demo beats: Thanotto tired->anxious on street/entry, anxious->relief
after "Five at a time", focused carving (brow micro-movement with knife
stroke), tired->pride at customer message. Mara welcome at door,
welcome->concern when Thanotto hesitates, ->encourage for five-at-a-time,
encourage at message beat.

Contact sheet: ep2_expression_sheet.png (6 Thanotto + 6 Mara states).
Limits: no nose wrinkle/teeth/tongue, mouth is arc+ellipse (no lip-sync
phonemes; speaking = amplitude oscillation only), cheeks are soft shading
blobs, brow asymmetry is vertical offset only, blink timing is periodic
per seed not gaze-driven. Readability verified on sheet at full size;
wide shots still rely on head/body language for emotion.
