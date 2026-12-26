# run3.sh ff3 "a" "b" "c" : three testers at once; env passes through
cd /tmp/t; (timeout 58 node kff.js $1 $2 $5 > o1.txt 2>&1 &); (timeout 58 node kff.js $1 $3 $5 > o2.txt 2>&1 &); timeout 58 node kff.js $1 $4 $5 > o3.txt 2>&1; sleep ${W8:-3}; cut -c1-200 o1.txt o2.txt o3.txt
