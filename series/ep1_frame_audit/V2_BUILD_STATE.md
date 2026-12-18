# Thanotto Ep1 v2 build state
Started 2026-12-17 ~16:52 +07. v1 ep1_full_1080p.mp4 untouched (md5 recorded in session).
Backups: ep1_v2_backup/ (ep1/hook/character/neighbour tsx + subtitles).
Plan: HUD message cards, ground-solve (sole offset), lower chair+seated rebuild,
clearances/door/plate, hand contact, right-wall dressing, light ramps,
subtitle backing, neighbour colour, steam/stubble, prop continuity.
Status: editing code.
Stills check 1 (24/100/155/196/236/300/340/412s): cards readable, feet grounded;
fixed curtain stand off bed, drawer camera, neighbour separation, carving camera.
Status: preparing subtitles v2 + render scripts.
Render died at C01 frame ~792 (silent, likely VM recycle); watchdog finish_ep1_v2.sh relaunches runner, assembles when 15/15.
Watchdog+runner died ~11:51 UTC at 6/15 (VM recycle), relaunched 12:49 UTC.
DONE 2026-12-17 17:21 UTC: ep1_full_1080p_v2.mp4 1920x1080 30fps 426.000s
185,162,203 bytes, loudness -16.43 LUFS TP -1.41 (assembly log).
QC: 852 frames @0.5s + 36 sheets in ep1_v2_qc/; no solid black/white runs;
block-diff median 2.632. First-viewer sheets checked (neighbour entry,
Reply climax): cards readable, door opens before entry, subtitles backed.
Residual weaknesses: neighbour skin still orange-leaning under grade;
plate visible in doorway ~1.5s before neighbour body; seated knees still
blocky; carving knife small in wide beats (leaf insert carries text);
flicker metric includes motion/subtitle changes, not flat-area only.
