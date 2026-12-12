import * as THREE from 'three'

// The 3D scene behind the page: the route as a neon track through the dark, with
// every project as a lit station. Scrolling rides the camera down the track, and
// while the route section is on screen the camera stops at the same station as the
// card you are reading.

const COLORS = {
  origin: new THREE.Color('#c3c8d2'),
  main: new THREE.Color('#ff5a1f'),
  branch: new THREE.Color('#5b97ff'),
  next: new THREE.Color('#f1efe8'),
  zero: new THREE.Color('#ffd166'),
}

const lineVert = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vView = -mv.xyz;
    vNormal = normalMatrix * normal;
    gl_Position = projectionMatrix * mv;
  }
`

// One shader for the core, the glow and the rails. uGlow > 0 makes it a soft
// additive shell; uBoost scales how bright the lit part is.
const lineFrag = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uGlow;
  uniform float uBoost;
  uniform vec3 uLit;
  uniform vec3 uDim;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float lit = smoothstep(uProgress + 0.004, uProgress - 0.004, vUv.x);
    float ahead = smoothstep(uProgress, uProgress + 0.25, vUv.x);
    vec3 col = mix(uDim * (1.0 - 0.6 * ahead), uLit * uBoost, lit);
    float p = fract(vUv.x * 14.0 - uTime * 0.35);
    col += uLit * pow(p, 30.0) * 2.0 * lit * uBoost;
    float head = smoothstep(0.004, 0.0, abs(vUv.x - uProgress));
    col += vec3(1.0, 0.62, 0.36) * head * 1.1 * uBoost;
    if (uGlow > 0.0) {
      float f = abs(dot(normalize(vNormal), normalize(vView)));
      float a = pow(f, 2.5) * uGlow * (0.03 + 0.97 * lit) + head * 0.2 * uGlow;
      gl_FragColor = vec4(col, a);
    } else {
      gl_FragColor = vec4(col, 1.0);
    }
  }
`

const starVert = /* glsl */ `
  attribute float aRand;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixel;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = aColor;
    vec3 p = position;
    p.y += sin(uTime * 0.3 + aRand * 40.0) * 0.25;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float d = -mv.z;
    gl_PointSize = min((1.2 + aRand * 2.8) * uPixel * (14.0 / d), 5.0 * uPixel);
    float tw = 0.5 + 0.5 * sin(uTime * (0.6 + aRand * 1.4) + aRand * 20.0);
    vAlpha = (0.35 + 0.65 * tw) * smoothstep(1.5, 5.0, d) * (1.0 - smoothstep(60.0, 110.0, d));
    gl_Position = projectionMatrix * mv;
  }
`

const starFrag = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`

// Far sky: a sphere of stars that travels with the camera, so it reads as infinitely far.
const skyVert = /* glsl */ `
  attribute float aRand;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixel;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vColor = aColor;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (1.0 + pow(aRand, 5.0) * 3.0) * uPixel;
    vAlpha = (0.45 + 0.55 * pow(aRand, 2.0)) * (0.65 + 0.35 * sin(uTime * (0.4 + aRand * 1.7) + aRand * 50.0));
    gl_Position = projectionMatrix * mv;
  }
`

// A faint nebula behind everything: two layers of soft noise, ember and deep blue,
// that drift as you travel. Kept very dark so the page stays near-black.
const nebulaVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`
const nebulaFrag = /* glsl */ `
  uniform float uTime;
  uniform float uShift;
  uniform vec2 uAspect;
  uniform vec2 uLook;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }
  void main() {
    vec2 p = (vUv - 0.5) * uAspect * 1.4 + uLook + vec2(uShift * 0.9, uShift * 0.25);
    float n = fbm(p * 1.1 + vec2(uTime * 0.006, 0.0));
    float m = fbm(p * 2.2 + n * 1.6 - vec2(0.0, uTime * 0.004));
    float warm = pow(smoothstep(0.4, 0.9, m), 1.6);
    float cool = pow(smoothstep(0.35, 0.85, n), 1.6);
    // keep the centre (where the text sits) a touch darker
    float centre = 1.0 - 0.55 * smoothstep(0.55, 0.0, length((vUv - 0.5) * vec2(1.0, 1.3)));
    vec3 col = (vec3(0.55, 0.16, 0.05) * warm * 0.38 + vec3(0.09, 0.14, 0.34) * cool * 0.42) * centre;
    gl_FragColor = vec4(col, 1.0);
  }
`

// Runway lights along both rails: a chase of light runs down the lit part.
const lampVert = /* glsl */ `
  attribute float aU;
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixel;
  varying float vB;
  void main() {
    float lit = step(aU, uProgress);
    float chase = pow(fract(aU * 60.0 - uTime * 1.4), 6.0);
    float near = smoothstep(uProgress + 0.2, uProgress, aU);
    vB = mix(0.12 * near, 0.35 + chase * 1.6, lit);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = (3.0 + 4.0 * lit * chase) * uPixel * (10.0 / -mv.z);
    gl_Position = projectionMatrix * mv;
  }
`

const lampFrag = /* glsl */ `
  uniform vec3 uColor;
  varying float vB;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(uColor * (0.6 + vB), a * vB);
  }
`

// A beam of light standing up from each station, fading towards the sky.
const beamVert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const beamFrag = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;
  void main() {
    float edge = 1.0 - abs(vUv.x - 0.5) * 2.0;
    float a = pow(1.0 - vUv.y, 2.2) * pow(edge, 1.5) * uOpacity;
    gl_FragColor = vec4(uColor, a);
  }
`

function glowTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64)
  grad.addColorStop(0, 'rgba(255,255,255,1)')
  grad.addColorStop(0.2, 'rgba(255,255,255,0.55)')
  grad.addColorStop(0.5, 'rgba(255,255,255,0.12)')
  grad.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grad
  g.fillRect(0, 0, 128, 128)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  return t
}

// A station name board, drawn once into a texture.
function labelTexture(num, name, color) {
  const c = document.createElement('canvas')
  c.width = 1024
  c.height = 128
  const g = c.getContext('2d')
  g.font = '500 44px "IBM Plex Mono", ui-monospace, monospace'
  g.textBaseline = 'middle'
  g.fillStyle = `#${color.getHexString()}`
  g.fillText(num, 8, 64)
  g.font = '800 58px Syne, "Archivo", sans-serif'
  g.fillStyle = '#f1efe8'
  g.fillText(name.toUpperCase(), 110, 66)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  return t
}

export function createWorld(canvas, { stations, reduced, small }) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !small,
    alpha: false,
    powerPreference: 'high-performance',
  })
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 1.75)
  renderer.setPixelRatio(dpr)
  renderer.setClearColor(0x08090c, 1)

  const scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x08090c, 0.028)
  const baseFov = small ? 70 : 56
  const camera = new THREE.PerspectiveCamera(baseFov, 1, 0.1, 240)
  scene.add(camera)

  // The path: one control point per station, plus a lead-in and a tail.
  const total = stations.length + 3
  const pts = []
  for (let i = 0; i < total; i++) {
    pts.push(
      new THREE.Vector3(
        Math.sin(i * 0.85) * 6,
        Math.cos(i * 0.55) * 2.2 + Math.sin(i * 0.3) * 1.4,
        -i * 15
      )
    )
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5)

  // Convert a control-point parameter t into arc-length u (what the tube and camera use).
  const lengths = curve.getLengths(total * 60)
  const totalLen = lengths[lengths.length - 1]
  const tToU = (t) => lengths[Math.round(t * (lengths.length - 1))] / totalLen

  const up = new THREE.Vector3(0, 1, 0)
  const sideAt = (u) => new THREE.Vector3().crossVectors(curve.getTangentAt(u), up).normalize()

  // Shared uniforms.
  const uProgress = { value: 0 }
  const uTime = { value: 0 }
  const lineMat = (glow, boost, lit, dim, extra = {}) =>
    new THREE.ShaderMaterial({
      vertexShader: lineVert,
      fragmentShader: lineFrag,
      uniforms: {
        uProgress,
        uTime,
        uGlow: { value: glow },
        uBoost: { value: boost },
        uLit: { value: new THREE.Color(lit) },
        uDim: { value: new THREE.Color(dim) },
      },
      ...extra,
    })
  const additive = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }

  // The centre line: a hot core and a soft glow around it.
  const tubeSeg = small ? 900 : 1600
  const core = new THREE.Mesh(new THREE.TubeGeometry(curve, tubeSeg, 0.045, 8, false), lineMat(0, 1, '#ff5a1f', '#23262e'))
  const glow = new THREE.Mesh(
    new THREE.TubeGeometry(curve, tubeSeg, small ? 0.34 : 0.26, 12, false),
    lineMat(1.15, 1, '#ff5a1f', '#000000', additive)
  )
  scene.add(core, glow)

  // Two thin rails either side, and runway lights along them.
  const railGap = 0.62
  const railCurve = (dir) => {
    const rp = []
    const n = total * 12
    for (let i = 0; i <= n; i++) {
      const u = i / n
      rp.push(curve.getPointAt(u).add(sideAt(u).multiplyScalar(railGap * dir)).add(new THREE.Vector3(0, -0.08, 0)))
    }
    return new THREE.CatmullRomCurve3(rp)
  }
  const railMat = lineMat(0, 0.4, '#ff8a5c', '#2a2d36')
  const rails = [railCurve(-1), railCurve(1)]
  rails.forEach((rc) => scene.add(new THREE.Mesh(new THREE.TubeGeometry(rc, tubeSeg, 0.016, 5, false), railMat)))

  const lampCount = small ? 260 : 460
  const lPos = new Float32Array(lampCount * 2 * 3)
  const lU = new Float32Array(lampCount * 2)
  for (let i = 0; i < lampCount; i++) {
    const u = i / (lampCount - 1)
    rails.forEach((rc, r) => {
      const p = rc.getPointAt(u)
      const k = i * 2 + r
      lPos[k * 3] = p.x
      lPos[k * 3 + 1] = p.y + 0.03
      lPos[k * 3 + 2] = p.z
      lU[k] = u
    })
  }
  const lampGeo = new THREE.BufferGeometry()
  lampGeo.setAttribute('position', new THREE.BufferAttribute(lPos, 3))
  lampGeo.setAttribute('aU', new THREE.BufferAttribute(lU, 1))
  const lamps = new THREE.Points(
    lampGeo,
    new THREE.ShaderMaterial({
      vertexShader: lampVert,
      fragmentShader: lampFrag,
      uniforms: { uProgress, uTime, uPixel: { value: dpr }, uColor: { value: new THREE.Color('#ff7a3d') } },
      ...additive,
    })
  )
  scene.add(lamps)

  // A soft lamp on the front of the lit line, so it glows even without bloom.
  const headTex = glowTexture()
  const head = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: headTex, color: new THREE.Color('#ff8a4c'), opacity: 0.9, ...additive })
  )
  head.scale.setScalar(small ? 2.6 : 2.2)
  scene.add(head)

  // Stations: a lit dot, a ring that faces you, a beam into the sky and a name board.
  const glowTex = glowTexture()
  const labelTextures = []
  const stationObjs = stations.map((s, i) => {
    const t = (i + 1) / (total - 1)
    const u = tToU(t)
    const onLine = curve.getPointAt(u)
    const color = COLORS[s.kind] ?? COLORS.main
    const group = new THREE.Group()
    let pos = onLine.clone()
    if (s.kind === 'branch') {
      // Hackathon builds sit on a spur off to the side.
      const dir = i % 2 ? 1 : -1
      pos = onLine.clone().add(sideAt(u).multiplyScalar(2.6 * dir)).add(new THREE.Vector3(0, 0.5, 0))
      const spur = new THREE.QuadraticBezierCurve3(onLine, onLine.clone().lerp(pos, 0.5).add(new THREE.Vector3(0, 0.6, 0)), pos)
      scene.add(
        new THREE.Mesh(
          new THREE.TubeGeometry(spur, 24, 0.02, 5, false),
          new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
        )
      )
    }
    group.position.copy(pos)
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 20), new THREE.MeshBasicMaterial({ color, transparent: true }))
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 0.44, 64),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    )
    const ring2 = new THREE.Mesh(
      new THREE.RingGeometry(0.62, 0.635, 64),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.3, side: THREE.DoubleSide })
    )
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color, opacity: 0.35, ...additive }))
    halo.scale.setScalar(2.2)
    const beamMat = new THREE.ShaderMaterial({
      vertexShader: beamVert,
      fragmentShader: beamFrag,
      uniforms: { uColor: { value: color }, uOpacity: { value: 0.25 } },
      side: THREE.DoubleSide,
      ...additive,
    })
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 18), beamMat)
    beam.position.y = 9
    const tex = labelTexture(String(i + 1).padStart(2, '0'), s.name, color)
    labelTextures.push(tex)
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, opacity: 0, depthWrite: false, fog: false }))
    label.scale.set(5.6, 0.7, 1)
    label.center.set(0, 0.5)
    label.position.set(0.75, 0.75, 0)
    group.add(beam, dot, ring, ring2, halo, label)
    scene.add(group)
    return { group, ring, ring2, halo, beam, label, dot, u, arrived: false, pulse: 0 }
  })

  // Station Zero: hidden until someone finds the flag.
  const zero = new THREE.Group()
  const zeroDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: COLORS.zero, wireframe: true }))
  const zeroHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: COLORS.zero, opacity: 0.8, ...additive }))
  zeroHalo.scale.setScalar(5)
  const zeroBeam = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 30),
    new THREE.ShaderMaterial({
      vertexShader: beamVert,
      fragmentShader: beamFrag,
      uniforms: { uColor: { value: COLORS.zero }, uOpacity: { value: 0.6 } },
      side: THREE.DoubleSide,
      ...additive,
    })
  )
  zeroBeam.position.y = 15
  zero.add(zeroBeam, zeroDot, zeroHalo)
  zero.scale.setScalar(0.0001)
  zero.visible = false
  scene.add(zero)
  let zeroGrow = 0

  // Dust and stars in a wide band around the line.
  const starCount = small ? 1400 : 3200
  const sPos = new Float32Array(starCount * 3)
  const sRand = new Float32Array(starCount)
  const sCol = new Float32Array(starCount * 3)
  const warm = new THREE.Color('#ff8a5c')
  const cool = new THREE.Color('#8fb4ff')
  const white = new THREE.Color('#f1efe8')
  for (let i = 0; i < starCount; i++) {
    const p = curve.getPointAt(Math.random())
    const r = 4 + Math.random() * 24
    const a = Math.random() * Math.PI * 2
    sPos[i * 3] = p.x + Math.cos(a) * r
    sPos[i * 3 + 1] = p.y + Math.sin(a) * r * 0.7
    sPos[i * 3 + 2] = p.z + (Math.random() - 0.5) * 20
    sRand[i] = Math.random()
    const c = Math.random() < 0.15 ? warm : Math.random() < 0.3 ? cool : white
    sCol[i * 3] = c.r
    sCol[i * 3 + 1] = c.g
    sCol[i * 3 + 2] = c.b
  }
  const starGeo = new THREE.BufferGeometry()
  starGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3))
  starGeo.setAttribute('aRand', new THREE.BufferAttribute(sRand, 1))
  starGeo.setAttribute('aColor', new THREE.BufferAttribute(sCol, 3))
  const starMat = new THREE.ShaderMaterial({
    vertexShader: starVert,
    fragmentShader: starFrag,
    uniforms: { uTime, uPixel: { value: dpr } },
    ...additive,
  })
  scene.add(new THREE.Points(starGeo, starMat))

  // Far sky that stays at infinity.
  const skyCount = small ? 1600 : 3200
  const skyPos = new Float32Array(skyCount * 3)
  const skyRand = new Float32Array(skyCount)
  const skyCol = new Float32Array(skyCount * 3)
  for (let i = 0; i < skyCount; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(180)
    skyPos.set([v.x, v.y, v.z], i * 3)
    skyRand[i] = Math.random()
    const c = Math.random() < 0.1 ? warm : Math.random() < 0.35 ? cool : white
    skyCol.set([c.r, c.g, c.b], i * 3)
  }
  const skyGeo = new THREE.BufferGeometry()
  skyGeo.setAttribute('position', new THREE.BufferAttribute(skyPos, 3))
  skyGeo.setAttribute('aRand', new THREE.BufferAttribute(skyRand, 1))
  skyGeo.setAttribute('aColor', new THREE.BufferAttribute(skyCol, 3))
  const sky = new THREE.Points(
    skyGeo,
    new THREE.ShaderMaterial({
      vertexShader: skyVert,
      fragmentShader: starFrag,
      uniforms: { uTime, uPixel: { value: dpr } },
      ...additive,
    })
  )
  sky.frustumCulled = false
  sky.renderOrder = -5
  scene.add(sky)

  // Nebula, drawn first and behind everything.
  const nebulaMat = new THREE.ShaderMaterial({
    vertexShader: nebulaVert,
    fragmentShader: nebulaFrag,
    uniforms: { uTime, uShift: { value: 0 }, uAspect: { value: new THREE.Vector2(1, 1) }, uLook: { value: new THREE.Vector2() } },
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const nebula = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), nebulaMat)
  nebula.frustumCulled = false
  nebula.renderOrder = -10
  scene.add(nebula)

  // Space dust right around the camera: soft points that drift past at rest and
  // stretch into streaks when you scroll fast. They wrap around, so there is no end.
  const dustCount = reduced ? 0 : small ? 220 : 420
  const dust = []
  const dPos = new Float32Array(dustCount * 3)
  const dRand = new Float32Array(dustCount)
  const dCol = new Float32Array(dustCount * 3)
  const lPosStreak = new Float32Array(dustCount * 6)
  for (let i = 0; i < dustCount; i++) {
    const a = Math.random() * Math.PI * 2
    const r = 1.2 + Math.pow(Math.random(), 0.7) * 9
    dust.push({ x: Math.cos(a) * r, y: Math.sin(a) * r * 0.7, z: -1 - Math.random() * 45, s: 0.5 + Math.random() })
    dRand[i] = Math.random()
    const c = Math.random() < 0.25 ? warm : white
    dCol.set([c.r, c.g, c.b], i * 3)
  }
  const dustGeo = new THREE.BufferGeometry()
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3))
  dustGeo.setAttribute('aRand', new THREE.BufferAttribute(dRand, 1))
  dustGeo.setAttribute('aColor', new THREE.BufferAttribute(dCol, 3))
  const dustPts = new THREE.Points(dustGeo, starMat)
  dustPts.frustumCulled = false
  const streakGeo = new THREE.BufferGeometry()
  streakGeo.setAttribute('position', new THREE.BufferAttribute(lPosStreak, 3))
  const streakMat = new THREE.LineBasicMaterial({ color: 0xffe2d0, opacity: 0, ...additive, fog: false })
  const streakLines = new THREE.LineSegments(streakGeo, streakMat)
  streakLines.frustumCulled = false
  if (dustCount) camera.add(dustPts, streakLines)

  // Where the camera is along the ride: before the route, along it, after it.
  const firstU = stationObjs[0].u - 0.022
  const lastU = stationObjs[stationObjs.length - 1].u - 0.022
  const startU = 0.004
  const endU = Math.min(0.97, lastU + 0.08)
  const spacing = (lastU - firstU) / Math.max(1, stationObjs.length - 1)
  let target = 0
  let current = 0
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  let last = performance.now()
  let elapsed = 0
  let raf = 0
  let running = true
  let vel = 0
  let roll = 0
  let fov = baseFov
  let quality = 2
  let slowSum = 0
  let slowN = 0

  const resize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setSize(w, h, false)
    nebulaMat.uniforms.uAspect.value.set(w / h, 1)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()

  const camPos = new THREE.Vector3()
  const lookAt = new THREE.Vector3()
  const tmp = new THREE.Vector3()
  const frame = () => {
    raf = requestAnimationFrame(frame)
    if (!running) return
    const now = performance.now()
    const dt = Math.min((now - last) / 1000, 0.05)
    last = now
    elapsed += dt
    const time = elapsed
    if (!reduced) uTime.value = time

    const prev = current
    current += (target - current) * (reduced ? 1 : 1 - Math.pow(0.006, dt))
    const speed = dt > 0 ? Math.abs(current - prev) / dt : 0
    vel += (Math.min(speed * 60, 1) - vel) * 0.12
    mouse.sx += (mouse.x - mouse.sx) * 0.05
    mouse.sy += (mouse.y - mouse.sy) * 0.05

    // The camera rides just behind and above the head of the lit line, leaning into bends.
    const u = Math.min(current, 0.985)
    const p = curve.getPointAt(u)
    const tan = curve.getTangentAt(u)
    const tanAhead = curve.getTangentAt(Math.min(u + 0.03, 1))
    camPos
      .copy(p)
      .addScaledVector(tan, -4.4)
      .add(tmp.set(mouse.sx * 1.1, 1.35 + mouse.sy * 0.6 + (reduced ? 0 : Math.sin(time * 0.8) * 0.06), 0))
    camera.position.copy(camPos)
    lookAt.copy(curve.getPointAt(Math.min(u + 0.035, 1)))
    camera.lookAt(lookAt)
    const bend = (tanAhead.x - tan.x) * 2.2
    roll += (bend - roll) * 0.06
    camera.rotateZ(reduced ? 0 : -roll - mouse.sx * 0.04)
    uProgress.value = u
    head.position.copy(curve.getPointAt(Math.min(u + 0.0005, 1)))
    head.material.opacity = 0.95 * (reduced ? 1 : 0.9 + Math.sin(time * 3) * 0.1)

    // A little extra lens and streaks when moving fast.
    const fovTarget = baseFov + (reduced ? 0 : vel * 14)
    if (Math.abs(fovTarget - fov) > 0.01) {
      fov += (fovTarget - fov) * 0.1
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    if (dustCount) {
      const rush = 2.4 + vel * 170
      const len = vel * 5
      for (let i = 0; i < dustCount; i++) {
        const d = dust[i]
        d.z += rush * d.s * dt
        if (d.z > -0.8) {
          d.z -= 46
          const a = Math.random() * Math.PI * 2
          const r = 1.2 + Math.pow(Math.random(), 0.7) * 9
          d.x = Math.cos(a) * r
          d.y = Math.sin(a) * r * 0.7
        }
        dPos[i * 3] = d.x
        dPos[i * 3 + 1] = d.y
        dPos[i * 3 + 2] = d.z
        lPosStreak.set([d.x, d.y, d.z, d.x, d.y, d.z - len * d.s], i * 6)
      }
      dustGeo.attributes.position.needsUpdate = true
      streakGeo.attributes.position.needsUpdate = true
      streakMat.opacity = Math.min(vel * 1.4, 0.75)
    }
    sky.position.copy(camera.position)
    nebulaMat.uniforms.uShift.value = u * 6
    nebulaMat.uniforms.uLook.value.set(mouse.sx * 0.06 - roll * 0.4, mouse.sy * 0.04)
    const labelGate = THREE.MathUtils.smoothstep(current, firstU - 0.012, firstU - 0.002)
    // Past the last card the stations bow out, so nothing sits behind the text below.
    const stay = 1 - THREE.MathUtils.smoothstep(current, lastU + 0.002, lastU + 0.012)

    for (const s of stationObjs) {
      const passed = u >= s.u - 0.024
      if (passed && !s.arrived) {
        s.arrived = true
        s.pulse = 1
      } else if (!passed && s.arrived) {
        s.arrived = false
      }
      s.pulse *= 0.95
      s.ring.lookAt(camera.position)
      s.ring2.lookAt(camera.position)
      s.beam.lookAt(tmp.set(camera.position.x, s.group.position.y + 9, camera.position.z))
      const cycle = reduced ? 0 : (time * 0.5 + s.u * 7) % 1
      const wob = reduced ? 0 : Math.sin(time * 2 + s.u * 30) * 0.04
      const base = s.arrived ? 1.15 : 0.85
      s.ring.scale.setScalar(base + s.pulse * 1.8 + wob)
      s.ring2.scale.setScalar(1 + s.pulse * 3 + cycle * 0.6)
      s.group.visible = stay > 0.005
      s.ring2.material.opacity = (0.35 - cycle * 0.3) * (s.arrived ? 1 : 0.4) * stay
      s.ring.material.opacity = (s.arrived ? 0.95 : 0.35) * stay
      s.halo.material.opacity = ((s.arrived ? 0.5 : 0.16) + s.pulse * 0.6) * stay
      s.beam.material.uniforms.uOpacity.value = ((s.arrived ? 0.32 : 0.12) + s.pulse * 0.6) * stay
      s.dot.material.opacity = stay
      const dist = camera.position.distanceTo(s.group.position)
      // The card on screen already shows this station's name, so its board steps aside
      // rather than showing through the glass. Stations further ahead keep theirs.
      const ahead = THREE.MathUtils.smoothstep(Math.abs(s.u - 0.022 - current), spacing * 0.35, spacing * 0.75)
      s.label.material.opacity =
        THREE.MathUtils.clamp((34 - dist) / 14, 0, 1) * THREE.MathUtils.clamp((dist - 5) / 4, 0, 1) * 0.9 * labelGate * ahead * stay
    }

    if (zero.visible) {
      zeroGrow = Math.min(1, zeroGrow + dt * 0.8)
      const e = 1 - Math.pow(1 - zeroGrow, 3)
      zero.scale.setScalar(e)
      zeroDot.rotation.x += dt * 0.6
      zeroDot.rotation.y += dt * 0.9
      zeroBeam.lookAt(tmp.set(camera.position.x, zero.position.y + 15, camera.position.z))
    }

    renderer.render(scene, camera)

    // Slow machine? Lower the sharpness a step rather than stutter. The look stays the same.
    if (quality > 0 && elapsed > 3) {
      slowSum += dt
      slowN++
      if (slowN === 120) {
        if (slowSum / slowN > 0.022) {
          renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - 0.5))
          quality--
          resize()
        }
        slowSum = 0
        slowN = 0
      }
    }
  }
  raf = requestAnimationFrame(frame)

  const onVis = () => {
    running = !document.hidden
    last = performance.now()
  }
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('resize', resize)

  const clamp01 = (v) => Math.min(1, Math.max(0, v))

  return {
    // Fallback: a single 0..1 value for the whole page.
    setProgress(p) {
      target = startU + clamp01(p) * (endU - startU)
    },
    // phase is 'pre' (intro, above the route), 'route' (the stations) or 'post'.
    setRide(phase, f) {
      f = clamp01(f)
      if (phase === 'pre') target = startU + f * (firstU - startU)
      else if (phase === 'route') target = firstU + f * (lastU - firstU)
      else target = lastU + f * (endU - lastU)
    },
    setMouse(x, y) {
      mouse.x = x
      mouse.y = y
    },
    revealZero() {
      // Appear just ahead of wherever the camera is now, off to the side.
      const u = Math.min(current + 0.03, 1)
      const p = curve.getPointAt(u)
      zero.position.copy(p).add(sideAt(u).multiplyScalar(1.8)).add(new THREE.Vector3(0, 1.4, 0))
      zero.visible = true
      zeroGrow = 0
    },
    dispose() {
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', resize)
      scene.traverse((o) => {
        o.geometry?.dispose?.()
        if (o.material) [].concat(o.material).forEach((mm) => mm.dispose())
      })
      glowTex.dispose()
      headTex.dispose()
      labelTextures.forEach((t) => t.dispose())
      renderer.dispose()
    },
  }
}
