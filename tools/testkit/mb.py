s=open('/tmp/t/test.html').read()
a="const id = typeof name === 'number' ? name : (BID[name] || 0);"; assert a in s
s=s.replace(a,a+" if (typeof name !== 'number' && name && BID[name] == null) { const m = window.__MB = window.__MB || {}; m[name] = (m[name] || 0) + 1; (window.__MW = window.__MW || {})[name] = (window.__MW[name] || new Set()).add(window.__cur); }")
open('/tmp/t/testmb.html','w').write(s)
