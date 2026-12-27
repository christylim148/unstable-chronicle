#!/bin/bash
cd "$(dirname "$0")"; node lines.js >/dev/null; python3 match.py 2>/dev/null | tail -1 | tr ' ' '\n' | grep -E "^($1):" | tr '\n' ' '; bash /tmp/t/chk.sh; grep -nE "(say|meet)\([^[]*\[\s*\]\)" ../../src/g7zz0f*.js | cut -c1-90
