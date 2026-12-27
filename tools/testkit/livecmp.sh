# every file of the build against the live site (eight at a time)
cd /home/user/unstable/dist/web; U=https://uustorymode2d.netlify.app; rm -rf /tmp/live; mkdir -p /tmp/live/f; curl -s "$U/?v=$RANDOM" -o /tmp/live/index.html
ls f | xargs -P 8 -I{} sh -c "curl -s --retry 2 '$U/f/{}' -o '/tmp/live/f/{}'"; n=$(ls f | wc -l); bad=0; for f in index.html f/*; do cmp -s "$f" "/tmp/live/$f" || { bad=$((bad+1)); echo "differs: $f"; }; done | head -5; for f in index.html f/*; do cmp -s "$f" "/tmp/live/$f" || bad=$((bad+1)); done; [ $bad = 0 ] && echo "LIVE=BUILD ($n files)" || echo "NOT THE SAME: $bad"
