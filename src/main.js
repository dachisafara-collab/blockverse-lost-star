import * as THREE from 'three'
import './style.css'

document.querySelector('#app').innerHTML = `
  <canvas id="scene"></canvas>
  <div class="cinema">
    <header>
      <div class="brand"><span class="brand-mark"></span><span>BLOCKVERSE</span></div>
      <div class="episode">EP 01 <b>/</b> THE LOST STAR</div>
    </header>
    <div class="caption" id="caption">
      <span class="eyebrow">CHAPTER 01</span>
      <h1>THE AWAKENING</h1>
    </div>
    <div class="controls">
      <button id="play" aria-label="Play">▶</button>
      <span id="time">0:00</span>
      <div class="timeline"><div id="progress"></div></div>
      <span>1:00</span>
      <button id="record" class="record" aria-label="Record video"><span></span> RECORD</button>
    </div>
  </div>
`

const canvas = document.querySelector('#scene')
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true })
renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.outputColorSpace = THREE.SRGBColorSpace
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.08

const scene = new THREE.Scene()
scene.background = new THREE.Color('#91bfe5')
scene.fog = new THREE.FogExp2('#91bfe5', 0.011)

const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 500)

const hemi = new THREE.HemisphereLight('#d9efff', '#7aaf57', 2.2)
scene.add(hemi)
const sun = new THREE.DirectionalLight('#fff4d6', 3.2)
sun.position.set(-35, 45, 20)
sun.castShadow = true
sun.shadow.mapSize.set(2048, 2048)
sun.shadow.camera.left = -80
sun.shadow.camera.right = 80
sun.shadow.camera.top = 80
sun.shadow.camera.bottom = -80
scene.add(sun)

const mat = (color, roughness = 0.78) => new THREE.MeshStandardMaterial({ color, roughness })
const box = (w, h, d, material, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  mesh.position.set(x, y, z)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

const ground = box(160, 1, 160, mat('#72b95f'), 0, -0.5, 0)
scene.add(ground)

// Winding stone path
const pathMat = mat('#d9cda9')
for (let i = 0; i < 15; i++) {
  const z = 42 - i * 6
  const x = Math.sin(i * 0.48) * 8
  scene.add(box(7.2, 0.12, 5.2, pathMat, x, 0.02, z))
}

// Far landscape and a distant mountain
for (let i = 0; i < 18; i++) {
  const angle = (i / 18) * Math.PI * 2
  const radius = 58 + (i % 3) * 5
  const h = 8 + (i % 5) * 4
  const mountain = new THREE.Mesh(
    new THREE.ConeGeometry(10 + (i % 3) * 3, h, 5),
    mat(i % 2 ? '#668e73' : '#7da181')
  )
  mountain.position.set(Math.cos(angle) * radius, h / 2 - 1, Math.sin(angle) * radius - 12)
  mountain.rotation.y = angle
  mountain.receiveShadow = true
  scene.add(mountain)
}

function createTree(x, z, scale = 1) {
  const tree = new THREE.Group()
  const trunk = box(1.6 * scale, 5 * scale, 1.6 * scale, mat('#8a633d'), 0, 2.5 * scale, 0)
  tree.add(trunk)
  const leafMat = mat('#3e9a54')
  const crown1 = box(5.5 * scale, 3.4 * scale, 5.5 * scale, leafMat, 0, 6.2 * scale, 0)
  const crown2 = box(4.2 * scale, 3.0 * scale, 4.2 * scale, mat('#58b56a'), 0, 8.2 * scale, 0)
  tree.add(crown1, crown2)
  tree.position.set(x, 0, z)
  scene.add(tree)
}

for (const [x, z, s] of [[-25,30,1.1],[25,25,1],[-32,10,.9],[32,-5,1.2],[-22,-20,.85],[20,-28,1],[-42,-34,.8],[42,-40,.95],[-12,50,.75],[18,48,.8]]) {
  createTree(x, z, s)
}

// Blocky world props
const blueMat = mat('#4f86df')
for (let i = 0; i < 7; i++) {
  const z = -5 - i * 8
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(1.2), mat(i % 2 ? '#8fcfff' : '#5adad0'))
  crystal.position.set(i % 2 ? 11 : -11, 1.8, z)
  crystal.scale.y = 1.6
  scene.add(crystal)
}

// Hero
function createCharacter() {
  const g = new THREE.Group()
  const skin = mat('#f1b76b')
  const shirt = mat('#ef5652')
  const pants = mat('#3672c7')
  const hair = mat('#3b2b28')

  const head = box(3.7, 3.7, 3.7, skin, 0, 8.6, 0)
  const hairTop = box(3.8, 1.1, 3.8, hair, 0, 10.2, -0.1)
  const hairFront = box(3.2, 1.1, 0.8, hair, 0, 9.45, 1.82)
  g.add(head, hairTop, hairFront)

  const leftEye = box(.38, .38, .12, mat('#202126'), -1.05, 8.65, 1.9)
  const rightEye = leftEye.clone()
  rightEye.position.x = 1.05
  const smile = box(1.2, .18, .12, mat('#633a2f'), 0, 7.65, 1.9)
  g.add(leftEye, rightEye, smile)

  g.add(box(5.2, 4.6, 2.7, shirt, 0, 5.1, 0))
  g.add(box(2.0, 4.2, 2.2, skin, -3.6, 5.1, 0))
  g.add(box(2.0, 4.2, 2.2, skin, 3.6, 5.1, 0))
  g.add(box(2.2, 3.8, 2.4, pants, -1.45, 1.9, 0))
  g.add(box(2.2, 3.8, 2.4, pants, 1.45, 1.9, 0))
  g.userData.leftArm = g.children.find((c, i) => i === 7)
  g.userData.rightArm = g.children.find((c, i) => i === 6)
  g.userData.leftLeg = g.children.find((c, i) => i === 8)
  g.userData.rightLeg = g.children.find((c, i) => i === 9)
  g.scale.setScalar(.72)
  scene.add(g)
  return g
}

const hero = createCharacter()
hero.position.set(0, 0, 42)

function createPortal() {
  const group = new THREE.Group()
  const stone = mat('#5f7891')
  for (let i = 0; i < 9; i++) {
    const angle = i / 8 * Math.PI
    const x = Math.cos(angle) * 7
    const y = 7 + Math.sin(angle) * 7
    group.add(box(2.2, 2.2, 1.4, stone, x, y, 0))
  }
  const glow = new THREE.Mesh(
    new THREE.CircleGeometry(6.5, 48),
    new THREE.MeshBasicMaterial({ color: '#b8f5ff', transparent: true, opacity: .82, side: THREE.DoubleSide })
  )
  glow.position.z = -.1
  group.add(glow)
  group.position.set(0, 0, -53)
  scene.add(group)
  return { group, glow }
}
const portal = createPortal()

// Stars / particles
const starCount = 180
const starPositions = new Float32Array(starCount * 3)
for (let i = 0; i < starCount; i++) {
  starPositions[i * 3] = (Math.random() - .5) * 110
  starPositions[i * 3 + 1] = 3 + Math.random() * 28
  starPositions[i * 3 + 2] = -55 + Math.random() * 100
}
const starGeometry = new THREE.BufferGeometry()
starGeometry.setAttribute('position', new THREE.BufferAttribute(starPositions, 3))
const stars = new THREE.Points(starGeometry, new THREE.PointsMaterial({ color:'#fff6a8', size:.34, transparent:true, opacity:.9 }))
scene.add(stars)

// Gold collectible
const star = new THREE.Mesh(new THREE.OctahedronGeometry(2.2), mat('#ffd75a', .25))
star.position.set(0, 10, -43)
scene.add(star)

const duration = 60
let elapsed = 0
let playing = true
let lastTimestamp = 0
let mediaRecorder
let chunks = []

function resize() {
  const w = window.innerWidth
  const h = window.innerHeight
  renderer.setSize(w, h, false)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
}
window.addEventListener('resize', resize)
resize()

function ease(t) { return t * t * (3 - 2 * t) }
function clamp01(v) { return Math.max(0, Math.min(1, v)) }
function lerp(a, b, t) { return a + (b - a) * t }

function setCaption(chapter, title) {
  const caption = document.querySelector('#caption')
  caption.classList.remove('show')
  void caption.offsetWidth
  caption.querySelector('.eyebrow').textContent = chapter
  caption.querySelector('h1').textContent = title
  caption.classList.add('show')
}

function updateCamera(t) {
  if (t < 12) {
    const p = ease(clamp01(t / 12))
    camera.position.set(lerp(25, 12, p), lerp(18, 10, p), lerp(58, 48, p))
    camera.lookAt(0, 5, lerp(42, 34, p))
  } else if (t < 24) {
    const p = ease(clamp01((t - 12) / 12))
    camera.position.set(lerp(12, -14, p), lerp(10, 14, p), lerp(48, 20, p))
    camera.lookAt(0, 5, lerp(34, 15, p))
  } else if (t < 42) {
    const p = ease(clamp01((t - 24) / 18))
    camera.position.set(lerp(-14, 18, p), lerp(14, 9, p), lerp(20, -35, p))
    camera.lookAt(0, 6, lerp(15, -42, p))
  } else {
    const p = ease(clamp01((t - 42) / 18))
    camera.position.set(lerp(18, 0, p), lerp(9, 16, p), lerp(-35, -44, p))
    camera.lookAt(0, 5, lerp(-42, -53, p))
  }
}

function updateHero(t) {
  let z
  let x = 0
  if (t < 12) z = lerp(42, 34, ease(clamp01(t / 12)))
  else if (t < 24) z = lerp(34, 10, ease(clamp01((t - 12) / 12)))
  else z = lerp(10, -45, ease(clamp01((t - 24) / 36)))
  if (t > 24) x = Math.sin(clamp01((t - 24) / 36) * Math.PI * 2) * 4
  hero.position.set(x, Math.abs(Math.sin(t * 4)) * .18, z)
  hero.rotation.y = Math.sin(t * .35) * .12

  const walk = Math.sin(t * 6) * .25
  if (hero.userData.leftArm) hero.userData.leftArm.rotation.x = walk
  if (hero.userData.rightArm) hero.userData.rightArm.rotation.x = -walk
  if (hero.userData.leftLeg) hero.userData.leftLeg.rotation.x = -walk
  if (hero.userData.rightLeg) hero.userData.rightLeg.rotation.x = walk
}

function update(t) {
  updateCamera(t)
  updateHero(t)
  star.rotation.y = t * .9
  star.position.y = 10 + Math.sin(t * 2) * .6
  portal.glow.material.opacity = .72 + Math.sin(t * 2.5) * .16
  stars.rotation.y = t * .015
  stars.material.opacity = t > 42 ? .35 + Math.sin(t * 3) * .2 : .9

  if (t < 12) setChapterOnce(1, 'CHAPTER 01', 'THE AWAKENING')
  else if (t < 24) setChapterOnce(2, 'CHAPTER 02', 'THE LONG ROAD')
  else if (t < 42) setChapterOnce(3, 'CHAPTER 03', 'STARFRUIT VALLEY')
  else setChapterOnce(4, 'FINAL CHAPTER', 'BEYOND THE GATE')
}

let lastChapter = 0
function setChapterOnce(chapter, eyebrow, title) {
  if (lastChapter !== chapter) {
    lastChapter = chapter
    setCaption(eyebrow, title)
  }
}

function formatTime(v) {
  const s = Math.floor(v)
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function animate(timestamp) {
  requestAnimationFrame(animate)
  const dt = Math.min((timestamp - lastTimestamp) / 1000 || 0, .05)
  lastTimestamp = timestamp
  if (playing) elapsed = Math.min(duration, elapsed + dt)
  update(elapsed)
  document.querySelector('#progress').style.width = `${elapsed / duration * 100}%`
  document.querySelector('#time').textContent = formatTime(elapsed)
  renderer.render(scene, camera)
}
requestAnimationFrame(animate)

document.querySelector('#play').addEventListener('click', (event) => {
  if (elapsed >= duration) elapsed = 0
  playing = !playing
  event.currentTarget.textContent = playing ? 'Ⅱ' : '▶'
})

document.querySelector('#record').addEventListener('click', async (event) => {
  if (mediaRecorder?.state === 'recording') {
    mediaRecorder.stop()
    return
  }
  const stream = canvas.captureStream(30)
  const options = { mimeType: 'video/webm;codecs=vp9' }
  mediaRecorder = new MediaRecorder(stream, options)
  chunks = []
  mediaRecorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
  mediaRecorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'blockverse-the-lost-star.webm'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
    event.currentTarget.classList.remove('active')
  }
  elapsed = 0
  playing = true
  mediaRecorder.start()
  event.currentTarget.classList.add('active')
  setTimeout(() => {
    if (mediaRecorder?.state === 'recording') mediaRecorder.stop()
  }, duration * 1000)
})
