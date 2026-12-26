// THE DUEL: a fighter as something to look at: skeleton of the simulation -> skinned armour, cloth, sword.
import * as THREE from 'three'; import { BONES, BI } from './sim.js'; import { buildKnight, buildSword, REST } from './armour.js'; import { knightMaterials } from './materials.js'; import { Skirt, Strap } from './cloth.js';
export class Knight {
  constructor(id, group, envMap) {
    this.id = id; this.group = group; this.mat = knightMaterials(id); if (envMap) for (const k in this.mat) this.mat[k].envMap = envMap; this.bones = BONES.map(n => { const b = new THREE.Bone(); b.name = n; b.matrixAutoUpdate = false; b.matrixWorldAutoUpdate = false; return b; }); const inv = BONES.map(n => new THREE.Matrix4().makeTranslation(-REST[n][0], -REST[n][1], -REST[n][2])); this.sk = new THREE.Skeleton(this.bones, inv); this.meshes = []; const add = (g, m) => { const s = new THREE.SkinnedMesh(g, m); s.frustumCulled = false; s.castShadow = s.receiveShadow = true; s.matrixAutoUpdate = false; s.bindMode = THREE.DetachedBindMode; s.bind(this.sk, new THREE.Matrix4()); group.add(s); this.meshes.push(s); return s; };
    const G = buildKnight(id); for (const k in G) add(G[k], this.mat[k]); const S = buildSword(id); for (const k in S) add(S[k], this.mat[k]); this.skirt = new Skirt(id, this.mat.cloth); group.add(this.skirt.mesh); this.strap = new Strap(this.mat.leather, new THREE.Vector3(id === 'A' ? -.05 : .06, .020, (id === 'A' ? .172 : .190))); group.add(this.strap.mesh); this.p = new THREE.Vector3(); this.q = new THREE.Quaternion(); this.one = new THREE.Vector3(1, 1, 1);
  }
  // f: the fighter; a: how far between the last two steps
  pose(f, a = 1) { for (let i = 0; i < BONES.length; i++) { this.p.lerpVectors(f.pos0[i], f.pos[i], a); this.q.slerpQuaternions(f.quat0[i], f.quat[i], a); this.bones[i].matrixWorld.compose(this.p, this.q, this.one);   // in the frame of the group: its own matrix comes after the skin
    } }
  cloth(f, dt, t) { this.skirt.step(f, dt, t); this.strap.step(f, dt, this.skirt); }
  draw(f) { this.skirt.draw(); this.strap.draw(f); }
  reset() { this.skirt.fresh = this.strap.fresh = true; }
}
