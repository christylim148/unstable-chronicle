# bundle the library for the game: library/dist (then run build.py)
cd /home/user/unstable/library && mkdir -p dist && { [ -s /tmp/lib/dev/a/manifest.json ] && rm -rf dist/a && cp -r /tmp/lib/dev/a dist/a || echo 'pictures unchanged (/tmp/lib/dev/a is empty)'; }
NODE_PATH=/tmp/lib/web/node_modules /tmp/lib/web/node_modules/.bin/esbuild web/entry.js --bundle --minify --format=iife --loader:.css=text --target=safari16 --outfile=dist/library.js --log-level=warning && du -sh dist/a dist/library.js
