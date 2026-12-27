// The windows: glass with the park behind it (out of focus, moving in the wind), rain on the panes, mist, snow; and all other glass in the room.
import * as THREE from 'three';
import { COMMON } from './shaders.js';
export const PARK = { u0: .5 - .3056640625, u1: .5 + .305419921875, v0: .1552734375, v1: .73291015625 };
export function createOutside(room, A, Q) {
  const { scene, U, J } = room, X = { tPark: { value: room.T('park', { clamp: true, nomip: true }) }, tBranch: { value: room.T('branch', { clamp: true }) }, uOut: { value: new THREE.Vector3(1, 1, 1) }, uOutSat: { value: 1 }, uClip: { value: 8 }, uFog: { value: new THREE.Vector4(.8, .8, .8, 0) }, uRain: { value: 0 }, uSnow: { value: 0 }, uWet: { value: 0 }, uGlow: { value: new THREE.Vector4(0, 0, 0, 1) }, uNight: { value: 0 }, tRoom: { value: null }, uRefl: { value: 1 } };
  const OUT = /* glsl */`
uniform sampler2D tPark, tBranch; uniform vec3 uOut; uniform float uOutSat, uClip, uRain, uSnow, uWet, uNight, uRefl; uniform vec4 uFog, uGlow; uniform samplerCube tRoom;
vec3 park(vec3 d, vec3 p, float soft){
  // wind: the crowns move more than the trunks, the grass hardly at all
  float up = clamp(d.y*1.6 + .12, 0., 1.); vec2 w = vec2(sin(time*.42 + d.z*7. + d.y*3.) + .5*sin(time*1.07 + d.z*17.), sin(time*.37 + d.z*9.) + .5*cos(time*.91 + d.y*21.)) * .0034 * wind * up;
  w += (vec2(vn(vec2(d.z, d.y)*46. + time*vec2(.5,.31)), vn(vec2(d.y, d.z)*46. - time*vec2(.37,.47))) - .5) * .0065 * wind * up;
  d = normalize(d + vec3(0., w.y, w.x)); float th = atan(d.z, -d.x), el = asin(clamp(d.y, -1., 1.)); float u = .5 - th/6.2831853, v = .5 - el/3.14159265;
  vec2 q = vec2((u - ${PARK.u0.toFixed(6)})/${(PARK.u1 - PARK.u0).toFixed(6)}, 1. - (v - ${PARK.v0.toFixed(6)})/${(PARK.v1 - PARK.v0).toFixed(6)}); q = clamp(q, .002, .998);
  vec3 c = texture2D(tPark, q).rgb; if (soft > 0.) { vec2 s = vec2(soft, soft*2.1); c = c*.28 + (texture2D(tPark, q+s*vec2(.9,.3)).rgb + texture2D(tPark, q-s*vec2(.9,.3)).rgb + texture2D(tPark, q+s*vec2(-.3,.9)).rgb + texture2D(tPark, q-s*vec2(-.3,.9)).rgb)*.18; }
  c = min(c*c*8., vec3(uClip)); float l = dot(c, vec3(.3,.55,.15)); c = mix(vec3(l), c, uOutSat);
  // a branch near the window, a little darker and softer
  float t = (-2.4 - p.x)/min(d.x, -.05); vec3 b = p + d*t; vec2 bq = vec2((b.z + 5.1)*.30, (b.y - 1.5)*.32); bq += (vec2(sin(time*.5 + b.y*.8), cos(time*.41 + b.z*.7)) + .6*vec2(sin(time*1.13 + b.y*2.), cos(time*.97 + b.z*2.3)))*.0055*wind*(.4+bq.y); bq = vec2(1.) - bq;
  if (bq.x > .01 && bq.x < .99 && bq.y > .01 && bq.y < .99) { vec4 br = textureLod(tBranch, bq, 2.6); vec2 e = smoothstep(vec2(0.), vec2(.12), bq)*smoothstep(vec2(0.), vec2(.12), 1.-bq); float a = br.a*e.x*e.y; c = mix(c, br.rgb*br.rgb*vec3(1.25,1.25,.7)*1.15, a*.94); }
  c *= uOut; float glow = pow(max(0., dot(d, sunDir)), uGlow.w); c += uGlow.rgb*glow;
  float far = clamp(.62 + d.y*1.9, .0, 1.); c = mix(c, uFog.rgb, uFog.a*mix(.25, 1., smoothstep(-.35, .12, d.y)));
  if (uRain > 0.) { float f = 0.; for (int i = 0; i < 2; i++) { float k = 1. + float(i)*.8; vec2 r = vec2(th*150.*k + d.y*9., d.y*5.*k + time*(5.5 + float(i)*2.)); f += smoothstep(.80, 1., vn(r))*.5/k; } c += f*uRain*(.05 + .10*dot(c, vec3(.33))); }
  if (uSnow > 0.) { float f = 0.; for (int i = 0; i < 4; i++) { float k = 14. + float(i)*11.; vec2 r = vec2(th*k + sin(time*.23 + float(i)*2. + d.y*2.)*.6, d.y*k + time*(.55 + float(i)*.12)*2.2), c2 = floor(r); vec2 g = fract(r) - .5; float h = h12(c2 + float(i)*17.); vec2 o = vec2(h - .5, fract(h*7.7) - .5)*.62; f += smoothstep(.10 + .06*h, .0, length(g - o))*step(.42, fract(h*13.7))*(.9 - float(i)*.12); } c = mix(c, uFog.rgb*1.25 + .02, clamp(f*uSnow*.75, 0., 1.)); }
  return c;
}
// one drop = a little lens: gives back its slope
vec3 lens(vec2 p, vec2 c, float r){ vec2 d = (p - c)/r; d.y *= .88; float l = dot(d, d); if (l > 1.) return vec3(0.); return vec3(d*(.35 + .65*l), 1.); }
vec3 drops(vec2 p, float wet){
  vec3 o = vec3(0.);
  for (int i = 0; i < 3; i++) { float s = i == 0 ? .026 : i == 1 ? .0125 : .0065; vec2 q = p/s + float(i)*13.7, id = floor(q); float h = h12(id), h2 = h12(id + 51.3), h3 = h12(id + 9.1); float life = fract(time*(.010 + .012*h3) + h2), on = step(h, wet*(i == 0 ? .30 : i == 1 ? .42 : .5)); float r = (.13 + .27*h2)*smoothstep(0., .08, life)*smoothstep(1., .82, life); vec3 l = lens(fract(q), vec2(.5 + (h3 - .5)*.36, .5 + (h2 - .5)*.36), max(r, 1e-3)); if (on > .5 && l.z > o.z) o = l*vec3(1.,1.,on); }
  // some gather and run down, slowly, stopping on the way
  float w = .082; float ci = floor(p.x/w), hc = h12(vec2(ci, 3.7)); if (hc < wet*.85) { float T = 9. + 13.*h12(vec2(ci, 8.1)), k = time/T + hc*7., cyc = floor(k); float f = fract(k); f = f + .055*sin(f*25.) + .02*sin(f*61.); float yy = 3.45 - clamp(f, 0., 1.)*3.1; float x0 = (ci + .5 + (h12(vec2(ci, cyc)) - .5)*.55)*w; float wob = sin(p.y*17. + ci*4.)*.0035 + sin(p.y*43. + ci)*.0014; vec3 l = lens(p, vec2(x0 + wob, yy), .0052); if (l.z > 0.) o = l;
    if (p.y > yy) { float s = .011, yi = floor(p.y/s), h = h12(vec2(ci, yi)); float age = (p.y - yy); float r = .0028*(.4 + .8*h)*smoothstep(1.3, .1, age); if (h > .25) { vec3 m = lens(p, vec2(x0 + wob + (h - .5)*.002, (yi + .5)*s), max(r, 1e-5)); if (m.z > 0. && o.z < .5) o = m; } } }
  return o;
}
`;
  // ---------- the panes ----------
  const P = [], S = [], C = [], I = []; for (const [x, y0, z0, y1, z1] of J.panes) { const i = P.length / 3, w = y1 - y0, h = z1 - z0; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(x, z0 + b * h, -(y0 + a * w)); C.push(a * w, b * h); S.push(w, h); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('pc', new THREE.Float32BufferAttribute(C, 2)); g.setAttribute('ps', new THREE.Float32BufferAttribute(S, 2)); g.setIndex(I);
  const pane = new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: Object.assign({}, U, X), defines: { SUN_TAPS: Q.sunTaps }, vertexShader: 'attribute vec2 pc, ps; varying vec3 vW; varying vec2 vC, vS; void main(){ vW = position; vC = pc; vS = ps; gl_Position = projectionMatrix*viewMatrix*vec4(position,1.); }',
    fragmentShader: COMMON + OUT + /* glsl */`varying vec3 vW; varying vec2 vC, vS;
void main(){
  vec3 V = normalize(vW - cameraPosition), n = vec3(1.,0.,0.); vec2 q = vec2(vW.z, vW.y); vec2 wv = (vec2(vn(q*2.3), vn(q*2.1 + 9.)) - .5)*.010; vec3 d = normalize(V + vec3(0., wv)); float foot = max(fwidth(q.x), fwidth(q.y)); vec3 dr = uWet > .001 && foot < .0105 ? drops(q, uWet)*vec3(vec2(smoothstep(.0105, .003, foot)), 1.) : vec3(0.); float dk = smoothstep(.0100, .0032, foot); float s = 0.;
  if (dr.z > .5) { d = normalize(mix(V, vec3(min(V.x, -.35), V.y*.4 + dr.y*.95, V.z*.55 + dr.x*.95), dk)); s = .012*dk; }
  vec3 c = park(d, vW, s); if (dr.z > .5) { float e = dot(dr.xy, dr.xy); c *= 1. - (.03 + .30*e*e)*dk; c += dk*uOut*.10*smoothstep(.25, .75, -dr.y*.7 + dr.x*.2)*(1. - e*.4); }
  c *= vec3(.955,.985,.968); float e = max(0., min(min(vC.x, vS.x - vC.x), min(vC.y, vS.y - vC.y))); float lum = dot(c, vec3(.33)); c = mix(c, vec3(.62,.86,.76)*(lum*.8 + .03*uOut.g), exp(-e/.0035)*.55); c *= 1. - .10*exp(-e/.05);
  float cosv = abs(V.x), F = .04 + .96*pow(1. - cosv, 5.); F = min(1., F*1.75); vec3 R = reflect(V, normalize(n + vec3(0., wv*.6 + dr.xy*.4))); if (V.x < 0.) c = mix(c, textureLod(tRoom, boxed(R, vW), 1.1).rgb*uRefl, F);
  gl_FragColor = vec4(max(c, 0.), 1.);
}` });
  const panes = new THREE.Mesh(g, pane); panes.name = 'panes'; panes.frustumCulled = false; scene.add(panes);
  // ---------- clear glass inside the room (bookcase, door): faint reflection, slight tint, bright edges ----------
  const glassMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: Object.assign({ size: { value: new THREE.Vector2(1, 1) } }, U, X), defines: { SUN_TAPS: 4 },
    vertexShader: 'varying vec3 vW, vN; varying vec2 vC; void main(){ vC = uv; vec4 w = modelMatrix*vec4(position,1.); vW = w.xyz; vN = normalize(mat3(modelMatrix)*normal); gl_Position = projectionMatrix*viewMatrix*w; }',
    fragmentShader: COMMON + /* glsl */`uniform samplerCube tRoom; uniform vec2 size; uniform float uRefl; varying vec3 vW, vN; varying vec2 vC;
void main(){ vec3 V = normalize(vW - cameraPosition), n = normalize(vN); if (dot(n, V) > 0.) n = -n; vec2 wv = (vec2(vn(vW.xy*3.1 + vW.z), vn(vW.xy*2.7 + 5.)) - .5)*.012; vec3 R = reflect(V, normalize(n + vec3(wv, 0.))); float c = max(0., -dot(n, V)), F = min(1., (.04 + .96*pow(1. - c, 5.))*1.8);
  vec3 refl = textureLod(tRoom, boxed(R, vW), .8).rgb*uRefl; vec2 m = vC*size; float e = max(0., min(min(m.x, size.x - m.x), min(m.y, size.y - m.y))); float ed = exp(-e/.0028); vec3 room = textureLod(tRoom, V, 5.).rgb;
  vec3 col = refl*F + room*vec3(.62,.95,.82)*ed*.55; float a = clamp(F + .035 + ed*.35, 0., 1.); gl_FragColor = vec4(col, a); }` });
  function glass(w, h) { const own = glassMat.uniforms; glassMat.uniforms = {}; const m = glassMat.clone(); glassMat.uniforms = own; m.uniforms = Object.assign({}, own, { size: { value: new THREE.Vector2(w, h) } }); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); o.name = 'glass'; o.renderOrder = 5; return o; }
  // ---------- dust in the sun ----------
  const N = Q.dust, r = new Float32Array(N * 4); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < N * 4; i++) r[i] = rnd();
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); dg.setAttribute('r', new THREE.BufferAttribute(r, 4)); dg.boundingSphere = new THREE.Sphere(new THREE.Vector3(3, 1.5, -3.5), 9);
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: Object.assign({ px: { value: 900 }, amt: { value: 1 } }, U), defines: { SUN_TAPS: 4 },
    vertexShader: COMMON + /* glsl */`attribute vec4 r; uniform float px, amt; varying float vA; varying float vSoft;
void main(){ vec3 b = vec3(6.2, 3.2, 6.6); vec3 p = r.xyz*b; float t = time*.011; p += vec3(sin(t*6.3*(.5 + r.w) + r.y*40.)*.22 + t*(.3 + r.x*.3), -t*(.10 + .25*r.w) + sin(t*5. + r.x*30.)*.10, cos(t*5.1*(.6 + r.z) + r.x*50.)*.24); p = mod(p, b); p = vec3(.12 + p.x, .06 + p.y, -.2 - p.z);
  float v = sunVis(p, vec3(0.), r.w); if (v > 0.) v *= leaves(p); vec4 m = viewMatrix*vec4(p,1.); float tw = .55 + .45*sin(time*(.35 + r.w*.6) + r.x*60.); vec3 V = normalize(p - cameraPosition); float g = .22 + 1.8*pow(max(0., dot(V, sunDir)), 6.); float dist = -m.z; float blur = clamp(abs(dist - 3.)*.18, .0, 1.); vSoft = blur; float s = (.0016 + .0022*r.z*r.z)*(1. + blur*2.2); vA = v*tw*g*amt/(1. + blur*4.)*smoothstep(.25, .8, dist); gl_Position = projectionMatrix*m; gl_PointSize = clamp(s*px/dist, 1.2, 26.); if (vA < .004) gl_Position = vec4(2.,2.,2.,1.); }`,
    fragmentShader: 'uniform vec3 sunCol; varying float vA, vSoft; void main(){ vec2 d = gl_PointCoord*2. - 1.; float l = dot(d, d); if (l > 1.) discard; float a = mix(exp(-l*4.), smoothstep(1., .55, l)*.7, vSoft); gl_FragColor = vec4(sunCol*a*vA*.30, 1.); }' })); dust.frustumCulled = false; dust.name = 'dust'; dust.renderOrder = 8; scene.add(dust);
  return { X, panes, glass, dust };
}
