#!/bin/bash
# usage: names.sh NN : unknown items and silent sounds of an episode
cd /home/user/unstable/src; N=$1
for i in $(grep -hoE "['\"][ixb]:[a-z_0-9]+['\"]" g7zz0f${N}?.js /tmp/t/ff$N.json | sort -u | tr -d "'\""); do grep -q "['\"]${i#?:}['\"]\|['\"]$i['\"]" ../build.py g[1-6]*.js g7zy*.js $(ls g7zz0*.js | grep -v "f$N") || echo "no item $i"; done
AL=$(sed -n 15p g4_render.js); grep -hoE "(SFX.play\('|snd: ')[a-z0-9_]+'" g7zz0f${N}?.js | cut -d"'" -f2 | sort -u | while read s; do grep -qE "^$s[0-9]*$" /tmp/t/snds || echo "$AL" | grep -q "\b$s:" || echo "NOSOUND $s"; done
