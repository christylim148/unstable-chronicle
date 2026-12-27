# a copy of the test page that writes down every hit and wind burst with the number of the key message: guest = foreseen, host = what counted
import sys
s=open(sys.argv[1]).read(); 
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
rep("v.struck = true; if (o.dir)","v.struck = true; if (VS.sim === 1) (window.__PH || (window.__PH = [])).push([VS.seq, o.sound || 'hit']); if (o.dir)")
rep("if (attacker) { attacker.stats.dealt += hearts;","if (VS.live && attacker && attacker.vs === 1 && vsHost()) (window.__HH || (window.__HH = [])).push([VS.inSeq, o.sound || 'hit']); if (attacker) { attacker.stats.dealt += hearts;")
rep("if (burst) { p.vy = p.bounce || CFG.mace.bounce;","if (VS.live && burst && p.vs === 1 && VS.sim !== 2) (window.__BU || (window.__BU = [])).push([VS.sim ? VS.seq : VS.inSeq, 'burst']); if (burst) { p.vy = p.bounce || CFG.mace.bounce;")
open(sys.argv[2],'w').write(s)
