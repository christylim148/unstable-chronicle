# only the parts where the spear is the weapon of the chapter
import json, glob, sys
def load(p): return {r['id']: r for f in glob.glob(p + '[0-9].json') for r in json.load(open(f)) if 'near' in r}
A, B = load(sys.argv[1]), load(sys.argv[2])
for ep in sys.argv[3].split(','):
    K = [k for k in A if k in B and k.startswith(ep + ' ') and max(A[k]['near'], B[k]['near']) > 60]; f = lambda R, z: sum(R[k][z] for k in K); print(ep, len(K), 'parts; dealt', round(f(A, 'dealt')), '->', round(f(B, 'dealt')), ' lost', round(f(A, 'lost')), '->', round(f(B, 'lost')), ' kills', f(A, 'kills'), '->', f(B, 'kills'))
