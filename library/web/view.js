// Development view: one camera, one state. window.shot(cam, state)
import * as THREE from 'three';
import { loadAssets } from './load.js'; import { createRoom } from './room.js'; import { createOutside } from './outside.js'; import { createPost } from './post.js'; import { createLight, DEFAULT_STATE } from './light.js'; import { captureEnv } from './env.js';
const Q = { sunTaps: 14, sunMap: 3072, aniso: 4, dust: 500, msaa: 4, shaftSteps: 20, shaftScale: .25 };
window.go = async (w, h) => {
  const t0 = performance.now(), A = await loadAssets('a/'), R = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); R.setPixelRatio(1); R.setSize(w, h); R.toneMapping = THREE.NoToneMapping; document.body.appendChild(R.domElement); R.debug.onShaderError = (gl, p, v, f) => { const s = gl.getShaderInfoLog(f) || gl.getShaderInfoLog(v) || gl.getProgramInfoLog(p); window.err = s; console.log('SHADER', s, (gl.getShaderSource(f) || '').split('\n').slice(Math.max(0, +(/0:(\d+)/.exec(s) || [])[1] - 4), +(/0:(\d+)/.exec(s) || [])[1] + 2).join('\n')); };
  const room = createRoom(A, R, Q), out = createOutside(room, A, Q), post = createPost(R, room, Q), light = createLight(room, out, post), cam = new THREE.PerspectiveCamera(50, w / h, .05, 60); post.size(w, h); let env = null;
  const L = window.L = { THREE, A, R, room, out, post, light, cam, Q }; console.log('ready', Math.round(performance.now() - t0));
  window.shot = async (p, t, fov, st, time = 12) => { const t1 = performance.now(); light.set(Object.assign({}, DEFAULT_STATE, st || {}), true); room.U.time.value = time; room.renderSun(); if (!st || !st.keepEnv) env = captureEnv(R, room, out, env); cam.position.set(...p); cam.fov = fov; cam.aspect = w / h; cam.updateProjectionMatrix(); cam.lookAt(...t); cam.updateMatrixWorld(); out.dust.material.uniforms.px.value = h / (2 * Math.tan(fov * Math.PI / 360)); post.render(room.scene, cam); R.getContext().finish(); return Math.round(performance.now() - t1); };
};
