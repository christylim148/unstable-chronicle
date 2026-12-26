# lev.sh ff2 2 : count in the game, write levels.json
cd /home/user/unstable/library/test; python3 - <<'P'
s=open('/tmp/t/test.html').read(); i=s.rindex('\nboot();'); open('/tmp/pagesdata/probe.html','w').write(s[:i]+'\nwindow.__P = { CAST, foes, OPS, DLG, dlgClose, TIERS };'+s[i:])
P
timeout 58 node pages-probe.js $1 54 | grep -vE " ok " | cut -c1-200 | tail -6; python3 pages-level-ff.py $1 $2
