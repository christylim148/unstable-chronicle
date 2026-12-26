# whole bundle: duplicate names, syntax
cd /home/user/unstable; { echo '(() => {'; for f in $(ls src/g*.js | sort); do cat $f; echo; done; echo '})();'; } > /tmp/t/bundle.js; node --check /tmp/t/bundle.js 2>&1 | grep -E "Error|bundle.js:" | head -3 | cut -c1-200
