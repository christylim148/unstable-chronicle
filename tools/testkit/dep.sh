# dep.sh "<proxy path>": build, publish dist/web, compare every live file with the build
cd /home/user/unstable && bash library/pack.sh >/dev/null && bash /tmp/t/b.sh | tail -2 && rm -rf site/f && cp -r dist/web/f site/f && cp dist/web/index.html dist/web/_headers site/ && cd site && timeout 300 npx -y @netlify/mcp@latest --site-id 8743da34-3099-4e09-8e69-83e7ace77a38 --proxy-path "$1" 2>&1 | tail -1 | cut -c1-60
bash /tmp/t/livecmp.sh; rm -rf /tmp/src_backup_lib; mkdir /tmp/src_backup_lib; cp -r ../src ../library ../build.py /tmp/src_backup_lib/
