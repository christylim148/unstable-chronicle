import { Duel, SCRIPT } from '/home/user/unstable/library/web/duel/fight.js';
const D = new Duel({ script: SCRIPT, seed: 7 }); const L = []; let n = 0; while (!D.over()) { D.step(); if (++n % 30 === 0 && D.t > 52) L.push([D.t.toFixed(2), D.fade.toFixed(2), D.now.name]); } console.log(D.t, L.slice(-14).map(x => x.join(' ')).join(' | '));
