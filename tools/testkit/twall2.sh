# floors for every skill and difficulty: twall2.sh FILE -> /tmp/q/twc/DIFF_TIER.txt
rm -rf /tmp/q/twc; mkdir -p /tmp/q/twc; cd /tmp/t; for d in easy normal hard; do for s in lt5 ht5 lt4 ht4 lt3 ht3 lt2 ht2 lt1 ht1; do echo "$d $s"; done; done | xargs -P 3 -L 1 bash -c 'FILE='$1' timeout 200 node twcal.js 20 $1 $0 > /tmp/q/twc/$0_$1.txt 2>&1'; echo done > /tmp/q/twc/DONE
