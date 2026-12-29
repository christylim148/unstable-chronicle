cd /tmp/t; for s in lt4 ht3 ht2; do timeout 100 node twbal.js ${1:-60} $s ${2:-normal} > /tmp/q/twb_$s.txt & done; wait; cat /tmp/q/twb_lt4.txt /tmp/q/twb_ht3.txt /tmp/q/twb_ht2.txt | cut -c1-420
