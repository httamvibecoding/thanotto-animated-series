#!/usr/bin/env python3
"""Intake check for Thanotto GLB: rig, morphs, clips, separate meshes, IP-name scan.
Usage: check_thanotto_glb.py file.glb [--clips clips.txt]"""
import json, struct, sys, re
from pathlib import Path

def load(p):
    d=Path(p).read_bytes()
    if d[:4]!=b'glTF': raise SystemExit('Not a GLB file')
    ln=struct.unpack('<I',d[12:16])[0]
    return json.loads(d[20:20+ln])

def main():
    if len(sys.argv)<2: raise SystemExit(__doc__)
    g=load(sys.argv[1]); nodes=g.get('nodes',[]); names=[n.get('name','') for n in nodes]
    joint_ids=set()
    for s in g.get('skins',[]): joint_ids.update(s.get('joints',[]))
    joints=[names[i] for i in sorted(joint_ids) if i<len(names)]
    meshes=[m.get('name','') for m in g.get('meshes',[])]
    morphs=[]
    for m in g.get('meshes',[]):
        morphs += m.get('extras',{}).get('targetNames',[]) or []
        for pr in m.get('primitives',[]): morphs += pr.get('extras',{}).get('targetNames',[]) or []
    anims=[a.get('name','(unnamed)') for a in g.get('animations',[])]
    blob=json.dumps(g).lower()
    banned=[w for w in ['marvel','avengers','infinity','gauntlet','clint barton','endgame'] if w in blob]
    if re.search(r'\bthanos\b',blob): banned.append('thanos (exact)')
    req={'thumb':r'thumb','middle finger':r'middle','index':r'index','elbow/forearm':r'elbow|forearm|lowerarm',
         'knee/shin':r'knee|shin|lowerleg|calf','wrist/hand':r'wrist|hand','neck':r'neck',
         'shoulder/upperarm':r'shoulder|upperarm|clavicle','hip/pelvis':r'hip|pelvis'}
    hay=' '.join(joints+names).lower()
    print(f"Nodes {len(nodes)} | joints {len(joints)} | meshes {len(meshes)} | morphs {len(set(morphs))} | clips {len(anims)}")
    print('\nJOINTS:', ', '.join(joints) or '(none - no skin)')
    print('\nMESHES:', ', '.join(meshes))
    print('\nMORPHS:', ', '.join(sorted(set(morphs))) or '(none named)')
    print('\nCLIPS:', ', '.join(anims) or '(none)')
    print('\nREQUIRED RIG:')
    for k,pat in req.items(): print(('  OK  ' if re.search(pat,hay) else '  MISS'),k)
    for k in ['glove','scarf']:
        print(('  OK  ' if any(k in m.lower() for m in meshes+names) else '  MISS'),k,'as named mesh/node')
    print('\nIP NAME SCAN:', 'FAIL '+', '.join(banned) if banned else 'clean')
    if '--clips' in sys.argv:
        want=[l.strip() for l in Path(sys.argv[sys.argv.index('--clips')+1]).read_text().splitlines() if l.strip()]
        have={a.lower() for a in anims}
        print('\nEXPECTED CLIPS MISSING:', ', '.join(w for w in want if w.lower() not in have) or 'none')
if __name__=='__main__': main()
