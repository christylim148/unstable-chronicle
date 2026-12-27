#!/bin/bash
# show2.sh ff25 1|2|3 : the transcript without numbers and fillers, in pieces of 29 KB ("/" = somebody else speaks); li = the lines
cd "$(dirname "$0")"; if [ "$2" = li ]; then python3 q.py li $1; else python3 q.py cp $1 | python3 -c "
import sys
s=sys.stdin.read(); k=int(sys.argv[1]); print(s[(k-1)*29000:k*29000]); print('LEFT',max(0,len(s)-k*29000))" $2; fi
