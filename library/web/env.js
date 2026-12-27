// One picture of the room from its middle: what glass, brass and polished wood reflect.
import * as THREE from 'three';
let cube = null, cc = null, pm = null, black = null;
// everything but the picture itself: the shaders of the room ask for it before they can be built
export function primeEnv(R, room, out) { const X = out.X; if (cube) return; { cube = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType, generateMipmaps: false, minFilter: THREE.LinearFilter }); cc = new THREE.CubeCamera(.05, 40, cube); cc.position.copy(room.U.envPos.value); pm = new THREE.PMREMGenerator(R); black = pm.fromScene(new THREE.Scene(), 0, .1, 10); room.scene.environment = black.texture; X.tRoom.value = black.texture; } }
export function captureEnv(R, room, out, prev) {
  const X = out.X; primeEnv(R, room, out);
  room.scene.environment = black.texture; X.tRoom.value = black.texture; const d = out.dust.visible; out.dust.visible = false; const hid = []; room.scene.traverse(o => { if (o.userData.noEnv && o.visible) { o.visible = false; hid.push(o); } }); cc.update(R, room.scene); out.dust.visible = d; hid.forEach(o => o.visible = true);
  const rt = pm.fromCubemap(cube.texture, prev || null); room.scene.environment = rt.texture; X.tRoom.value = rt.texture; return rt;
}
