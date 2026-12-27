// lets the two simulated devices use this machine's own way to the internet: node fwd.js port
const net = require('net'), P = +process.argv[2]; net.createServer(a => { const b = net.connect(P, '127.0.0.1'); a.pipe(b).pipe(a); a.on('error', () => b.destroy()); b.on('error', () => a.destroy()); }).listen(P, '192.168.77.1', () => console.log('ready'));
