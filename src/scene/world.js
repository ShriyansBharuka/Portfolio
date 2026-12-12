import * as THREE from 'three'

// The 3D scene behind the page: the route as a glowing line through the dark,
// with every project as a station. Scrolling the page moves the camera along it.

const COLORS = {
  origin: new THREE.Color('#9aa0aa'),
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

const lineFrag = /* glsl */ `
  uniform float uProgress;
  uniform float uTime;
  uniform float uGlow;
  uniform vec3 uLit;
  uniform vec3 uDim;
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    float lit = smoothstep(uProgress + 0.006, uProgress - 0.006, vUv.x);
    vec3 col = mix(uDim, uLit, lit);
    float p = fract(vUv.x * 9.0 - uTime * 0.22);
    col += uLit * pow(p, 22.0) * 2.2 * lit;
    float head = smoothstep(0.012, 0.0, abs(vUv.x - uProgress));
    col += vec3(1.0, 0.85, 0.7) * head * 2.0;
    if (uGlow > 0.0) {
      float f = abs(dot(normalize(vNormal), normalize(vView)));
      float a = pow(f, 3.0) * uGlow * (0.12 + 0.88 * lit) + head * 0.5 * uGlow;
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
    gl_PointSize = (2.0 + aRand * 4.0) * uPixel * (14.0 / -mv.z);
    vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.6 + aRand) + aRand * 20.0));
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
  scene.fog = new THREE.FogExp2(0x08090c, 0.032)
  const camera = new THREE.PerspectiveCamera(small ? 70 : 58, 1, 0.1, 220)

  // The path: one control point per station, plus a lead-in and a tail.
  const total = stations.length + 3
  const pts = []
  for (let i = 0; i < total; i++) {
    pts.push(
      new THREE.Vector3(
        Math.sin(i * 0.85) * 5.5,
        Math.cos(i * 0.55) * 2.0 + Math.sin(i * 0.3) * 1.4,
        -i * 15
      )
    )
  }
  const curve = new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.5)

  // Convert a control-point parameter t into arc-length u (what the tube and camera use).
  const lengths = curve.getLengths(total * 60)
  const totalLen = lengths[lengths.length - 1]
  const tToU = (t) => lengths[Math.round(t * (lengths.length - 1))] / totalLen

  // The line: a solid core and an additive glow around it.
  const tubeSeg = small ? 900 : 1600
  const uniforms = {
    uProgress: { value: 0 },
    uTime: { value: 0 },
    uLit: { value: new THREE.Color('#ff5a1f') },
    uDim: { value: new THREE.Color('#2a2d36') },
  }
  const coreMat = new THREE.ShaderMaterial({
    vertexShader: lineVert,
    fragmentShader: lineFrag,
    uniforms: { ...uniforms, uGlow: { value: 0 } },
  })
  const glowMat = new THREE.ShaderMaterial({
    vertexShader: lineVert,
    fragmentShader: lineFrag,
    uniforms: { ...uniforms, uGlow: { value: 1.0 } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const core = new THREE.Mesh(new THREE.TubeGeometry(curve, tubeSeg, 0.05, 8, false), coreMat)
  const glow = new THREE.Mesh(new THREE.TubeGeometry(curve, tubeSeg, 0.38, 12, false), glowMat)
  scene.add(core, glow)

  // Railway sleepers along the track.
  const sleeperCount = small ? 260 : 420
  const sleepers = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.1, 0.04, 0.12),
    new THREE.MeshBasicMaterial({ color: 0x3a3e49, transparent: true, opacity: 0.7 }),
    sleeperCount
  )
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()
  const up = new THREE.Vector3(0, 1, 0)
  for (let i = 0; i < sleeperCount; i++) {
    const u = i / (sleeperCount - 1)
    const p = curve.getPointAt(u)
    const tan = curve.getTangentAt(u)
    const look = new THREE.Matrix4().lookAt(new THREE.Vector3(), tan, up)
    q.setFromRotationMatrix(look)
    m.compose(p.clone().add(new THREE.Vector3(0, -0.12, 0)), q, new THREE.Vector3(1, 1, 1))
    sleepers.setMatrixAt(i, m)
  }
  scene.add(sleepers)

  // Stations.
  const glowTex = glowTexture()
  const stationObjs = stations.map((s, i) => {
    const t = (i + 1) / (total - 1)
    const u = tToU(t)
    const onLine = curve.getPointAt(u)
    const color = COLORS[s.kind] ?? COLORS.main
    const group = new THREE.Group()
    let pos = onLine.clone()
    if (s.kind === 'branch') {
      // Hackathon builds sit on a spur off to the side.
      const tan = curve.getTangentAt(u)
      const side = new THREE.Vector3().crossVectors(tan, up).normalize()
      const dir = i % 2 ? 1 : -1
      pos = onLine.clone().add(side.multiplyScalar(2.2 * dir)).add(new THREE.Vector3(0, 0.6, 0))
      const spurGeo = new THREE.BufferGeometry().setFromPoints([onLine, pos])
      scene.add(new THREE.Line(spurGeo, new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.6 })))
    }
    group.position.copy(pos)
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 20), new THREE.MeshBasicMaterial({ color }))
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.42, 0.48, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.7, side: THREE.DoubleSide })
    )
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex,
        color,
        transparent: true,
        opacity: 0.35,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    )
    halo.scale.setScalar(2.4)
    group.add(dot, ring, halo)
    scene.add(group)
    return { group, ring, halo, u, arrived: false, pulse: 0 }
  })

  // Station Zero: hidden until someone finds the flag.
  const zero = new THREE.Group()
  const zeroDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.45), new THREE.MeshBasicMaterial({ color: COLORS.zero, wireframe: true }))
  const zeroHalo = new THREE.Sprite(
    new THREE.SpriteMaterial({ map: glowTex, color: COLORS.zero, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending })
  )
  zeroHalo.scale.setScalar(5)
  zero.add(zeroDot, zeroHalo)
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
    const r = 3 + Math.random() * 22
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
    uniforms: { uTime: uniforms.uTime, uPixel: { value: dpr } },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  scene.add(new THREE.Points(starGeo, starMat))

  // State driven from outside.
  let target = 0
  let current = 0
  const mouse = { x: 0, y: 0, sx: 0, sy: 0 }
  const clock = new THREE.Clock()
  let raf = 0
  let running = true

  const resize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  resize()

  const camPos = new THREE.Vector3()
  const lookAt = new THREE.Vector3()
  const frame = () => {
    raf = requestAnimationFrame(frame)
    if (!running) return
    const dt = Math.min(clock.getDelta(), 0.05)
    const time = clock.elapsedTime
    if (!reduced) uniforms.uTime.value = time

    current += (target - current) * (reduced ? 1 : 1 - Math.pow(0.001, dt))
    mouse.sx += (mouse.x - mouse.sx) * 0.05
    mouse.sy += (mouse.y - mouse.sy) * 0.05

    // The camera rides just behind and above the head of the lit line.
    const u = 0.004 + current * 0.95
    const p = curve.getPointAt(Math.min(u, 1))
    const tan = curve.getTangentAt(Math.min(u, 1))
    camPos.copy(p).addScaledVector(tan, -4.2).add(new THREE.Vector3(mouse.sx * 1.2, 1.3 + mouse.sy * 0.7, 0))
    camera.position.copy(camPos)
    lookAt.copy(curve.getPointAt(Math.min(u + 0.035, 1)))
    camera.lookAt(lookAt)
    camera.rotateZ(-mouse.sx * 0.04)
    uniforms.uProgress.value = u

    for (const s of stationObjs) {
      const passed = u >= s.u - 0.003
      if (passed && !s.arrived) {
        s.arrived = true
        s.pulse = 1
      } else if (!passed && s.arrived) {
        s.arrived = false
      }
      s.pulse *= 0.95
      s.ring.lookAt(camera.position)
      const base = s.arrived ? 1.15 : 0.85
      s.ring.scale.setScalar(base + s.pulse * 1.6 + (reduced ? 0 : Math.sin(time * 2 + s.u * 30) * 0.04))
      s.ring.material.opacity = s.arrived ? 0.9 : 0.35
      s.halo.material.opacity = (s.arrived ? 0.55 : 0.18) + s.pulse * 0.6
    }

    if (zero.visible) {
      zeroGrow = Math.min(1, zeroGrow + dt * 0.8)
      const e = 1 - Math.pow(1 - zeroGrow, 3)
      zero.scale.setScalar(e)
      zeroDot.rotation.x += dt * 0.6
      zeroDot.rotation.y += dt * 0.9
    }

    renderer.render(scene, camera)
  }
  raf = requestAnimationFrame(frame)

  const onVis = () => {
    running = !document.hidden
    clock.getDelta()
  }
  document.addEventListener('visibilitychange', onVis)
  window.addEventListener('resize', resize)

  return {
    setProgress(p) {
      target = Math.min(1, Math.max(0, p))
    },
    setMouse(x, y) {
      mouse.x = x
      mouse.y = y
    },
    revealZero() {
      // Appear just ahead of wherever the camera is now.
      const u = Math.min(0.004 + current * 0.95 + 0.03, 1)
      const p = curve.getPointAt(u)
      zero.position.copy(p).add(new THREE.Vector3(0, 1.6, 0))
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
      renderer.dispose()
    },
  }
}
