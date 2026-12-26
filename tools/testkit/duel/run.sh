cd /tmp/duel; NODE_PATH=/tmp/lib/web/node_modules /tmp/lib/web/node_modules/.bin/esbuild test.js --bundle --platform=node --outfile=t.cjs --log-level=warning && node t.cjs "$@"
