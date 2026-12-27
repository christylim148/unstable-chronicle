// GLSL shared by everything in the room. The light: sky, bounced sun and three groups of lamps come from light maps (Cycles); the sun itself is computed live, with leaves moving in front of it.
export const COMMON = /* glsl */`
#define HAVE_LIB
uniform sampler2D tSun, tLeaf, tSunMM; uniform mat4 sunMat; uniform vec3 sunDir, sunCol; uniform float time, sunSoft, leafAmt, wind; uniform vec3 uSky, uBounce, uLampA, uLampB, uLampC; uniform vec4 envBox; uniform vec3 envPos;
float h12(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h12(i), h12(i+vec2(1,0)), f.x), mix(h12(i+vec2(0,1)), h12(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ return vn(p)*.5 + vn(p*2.03+7.1)*.25 + vn(p*4.1+3.7)*.125 + vn(p*8.3+1.3)*.0625; }
// how much of the sun comes through the leaves outside: a soft, slowly moving mask on a plane in front of the windows
float leaves(vec3 p){
  float t = (p.x + 4.2) / max(.05, -sunDir.x); vec2 q = (p + sunDir * t).zy; float b = clamp((p.x + .4) * .022, .0, .12);
  vec2 s1 = vec2(sin(time*.31 + q.y*.7) + .5*sin(time*.83 + q.x*1.1), cos(time*.27 + q.x*.5)) * .035 * wind, s2 = vec2(sin(time*.47 + q.x*.9), sin(time*.39 + q.y*.8)) * .05 * wind;
  float a = textureLod(tLeaf, q*.235 + vec2(.13,.42) + s1*.235, 1.2 + b*18.).a, c = textureLod(tLeaf, vec2(-q.x,q.y)*.31 + vec2(.61,.18) + s2*.31, 1.6 + b*20.).a;
  float m = 1. - .80*a; m *= 1. - .55*c; return mix(1., m, leafAmt);
}
float sunTap(vec2 uv, float z){ return step(z, texture2D(tSun, uv).r); }
float sunVis(vec3 p, vec3 n, float seed){
  vec4 q = sunMat * vec4(p + n*.010 + sunDir*.006, 1.); vec3 c = q.xyz*.5 + .5; if (c.x < 0. || c.x > 1. || c.y < 0. || c.y > 1.) return 0.; if (c.z > 1.) return 1.;
  // the overview of the sun's picture: nearest and farthest thing within reach of all the samples below. Nothing in front: all of them would say light. Everything in front: all would say dark
  vec2 mm = textureLod(tSunMM, c.xy, 0.).rg; if (c.z <= mm.x) return 1.; if (mm.y < c.z - .00083) return 0.;
  float a0 = seed*6.2831, bl = 0., nb = 0.;
  for (int i = 0; i < 6; i++) { float r = sqrt((float(i)+.5)/6.)*.0085, a = a0 + float(i)*2.39996; float d = texture2D(tSun, c.xy + vec2(cos(a), sin(a))*r).r; if (d < c.z) { bl += d; nb += 1.; } }
  if (nb < .5) return 1.; float w = clamp((c.z - bl/nb) * sunSoft, .00055, .0082); float v = 0.;
  for (int i = 0; i < SUN_TAPS; i++) { float r = sqrt((float(i)+.5)/float(SUN_TAPS))*w, a = a0*1.7 + float(i)*2.39996; v += sunTap(c.xy + vec2(cos(a), sin(a))*r, c.z - w*.10); }
  return v / float(SUN_TAPS);
}
// reflections come from one picture of the room: bend the direction so that they sit where the walls really are
vec3 boxed(vec3 d, vec3 p){ vec3 lo = vec3(0., 0., -envBox.z), hi = vec3(envBox.x, envBox.y, 0.); p = clamp(p, lo + .02, hi - .02); vec3 t = max((hi - p)/d, (lo - p)/d); float k = min(min(t.x, t.y), t.z); return p + d*k - envPos; }
`;
export const ROOM_VERT_PARS = /* glsl */`
invariant gl_Position;
varying vec3 vWP; varying vec3 vGN; varying vec2 vLm; varying vec3 vTint;
#ifdef HAS_LM
attribute vec2 uv1a;
#endif
#ifdef HAS_INST
attribute vec3 iSky, iSun, iLamp; attribute vec4 iUv; varying vec3 vIS, vIB, vIL;
#endif
#ifdef HAS_TINT
attribute vec4 tint;
#endif
#ifdef BOOKS
attribute float bid; uniform vec4 bkA[8]; uniform vec4 bkB[8];
#endif
#ifdef SWAY
uniform float time, wind; uniform vec3 plantO;
#endif
`;
export const ROOM_VERT = /* glsl */`
#ifdef BOOKS
for (int i = 0; i < 8; i++) if (bkA[i].x > .5 && abs(bid - bkA[i].x) < .25) { vec3 o = bkB[i].xyz; float h = (position.y - bkA[i].y); transformed += o * (1. + bkA[i].z * h); }
#endif
#ifdef SWAY
{ float k = max(0., position.y - plantO.y); vec3 r = position - plantO; transformed += vec3(sin(time*.6 + r.x*5. + r.y*3.), .3*sin(time*.8 + r.z*6.), cos(time*.5 + r.z*5. + r.y*2.)) * k * k * .0045 * (.5 + wind*.5); }
#endif
`;
export const ROOM_VERT_END = /* glsl */`
#ifdef HAS_INST
vWP = (modelMatrix * instanceMatrix * vec4(transformed, 1.)).xyz; vGN = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal); vIS = iSky; vIB = iSun; vIL = iLamp;
#else
vWP = (modelMatrix * vec4(transformed, 1.)).xyz; vGN = normalize(mat3(modelMatrix) * objectNormal);
#endif
#ifdef HAS_LM
vLm = uv1a;
#endif
#ifdef HAS_TINT
vTint = tint.rgb * 1.5;
#else
vTint = vec3(1.);
#endif
`;
export const ROOM_FRAG_PARS = COMMON + /* glsl */`
varying vec3 vWP; varying vec3 vGN; varying vec2 vLm; varying vec3 vTint; uniform vec3 gain; uniform float rMul, rAdd, wearAmt, lmBoost, specBoost; uniform vec4 lmScale; uniform vec3 lmLampScale;
#ifdef HAS_INST
varying vec3 vIS, vIB, vIL;
#endif
#ifdef HAS_LM
uniform sampler2D tLmSky, tLmSun, tLmLamp;
#else
uniform vec3 cubeSky[6], cubeSun[6], cubeLamp[6];
vec3 cubeAt(vec3 c[6], vec3 n){ vec3 s = n*n; return s.x*(n.x > 0. ? c[1] : c[0]) + s.y*(n.y > 0. ? c[5] : c[4]) + s.z*(n.z > 0. ? c[2] : c[3]); }
#endif
vec3 irr3(vec3 wn, out vec3 lamp){
#if defined(HAS_INST)
  vec3 a = vIS, b = vIB, c = vIL;
#elif defined(HAS_LM)
  vec3 a = texture2D(tLmSky, vLm).rgb, b = texture2D(tLmSun, vLm).rgb, c = texture2D(tLmLamp, vLm).rgb; a = a*a*lmScale.x; b = b*b*lmScale.y; c = c*c*lmLampScale;
#else
  vec3 a = cubeAt(cubeSky, wn), b = cubeAt(cubeSun, wn), c = cubeAt(cubeLamp, wn);
#endif
  lamp = uLampA*c.r + uLampB*c.g + uLampC*c.b; return a*uSky + b*uBounce;
}
`;
// the light itself: put where three.js would add its own
export const ROOM_LIGHT = /* glsl */`
{
  vec3 wN = inverseTransformDirection(normal, viewMatrix), gN = normalize(vGN) * faceDirection; vec3 lampI; vec3 day = irr3(wN, lampI);
  // the light maps know only the plain surface: let the grain catch the light from the windows
  float rel = clamp((1. + .55*dot(wN, vec3(-.86,.35,.2))) / (1. + .55*dot(gN, vec3(-.86,.35,.2))), .6, 1.5); vec3 E = (day*rel + lampI*mix(1., rel, .4)) * PI * lmBoost; irradiance += E;
  float nl = dot(gN, sunDir), sd = fract(52.9829189*fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))); 
  #ifdef CLOTH_THROUGH
  float back = max(0., -dot(wN, sunDir)); if (sunCol.r > .001) { float v = sunVis(vWP, gN * sign(nl), sd); if (v > 0.) v *= leaves(vWP); irradiance += sunCol * v * back * .42 * vec3(1.,.90,.72); }
  #endif
  if (nl > .0 && sunCol.r > .001) { float v = sunVis(vWP, gN, sd); if (v > .002) { v *= leaves(vWP) * smoothstep(0., .06, nl); IncidentLight dl; dl.color = sunCol * v; dl.direction = normalize((viewMatrix * vec4(sunDir, 0.)).xyz); dl.visible = true; RE_Direct(dl, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); } }
  float lum = dot(E, vec3(.3,.5,.2)); specOcc = clamp(lum * specBoost, .04, 1.25);
}
`;
