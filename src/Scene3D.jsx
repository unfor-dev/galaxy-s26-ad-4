import { useRef, useEffect } from 'react'
import { useThree, useFrame } from '@react-three/fiber'
import { gsap } from 'gsap'
import * as THREE from 'three'
import PhoneModel from './PhoneModel'
import { Particles } from './Particles'

// ═══════════════════════════════════════════════════════════
//   TUNED CONSTANTS
// ═══════════════════════════════════════════════════════════
const PHONE_IDLE = {
  pos:   { x: 0.03, y: 0.01, z: 0.16 },
  rot:   { x: 0,    y: 0,    z: 0 },
  scale: 7.5,
}

const CAMERA_FOV = 45
const CAMERA_POS = [0, 0, 4.2]

const LIGHTING = {
  ambient:   3.1,
  dirMain:   2.5,
  dirLeft:   2.25,
  dirBottom: 1.875,
  dirBack:   1.5,
  color:     '#ffffff',
}

const MATERIAL_COLORS = {
  body:      '#6c5aa0',
  frame:     '#9480d1',
  camRing:   '#a48de3',
  camIsland: '#60518d',
  antenna:   '#8855ba',
}

const MATERIAL_FINISH = {
  bodyMetalness: 0.40, bodyRoughness: 0.46,
  bodyClearcoat: 0.60, bodyClearcoatRoughness: 0.42,
  frameMetalness: 1.00, frameRoughness: 1.00,
  camRingMetalness: 0.69, camRingRoughness: 0.41,
  camCaseMetalness: 0.72, camCaseRoughness: 0.42,
}

const DISPLAY = {
  displayOn: true,
  displayIntensity: 0,
  displayMetalness: 0.58,
  displayRoughness: 0,
  displayTint: '#ffffff',
}

const PARTICLES = {
  show: true, count: 420, spreadX: 3.2, height: 6.5,
  riseSpeed: 1.20, size: 0.05, opacity: 0.60,
  zNear: -3.9, zFar: -5.0, color: '#c9a8ff',
}

const IDLE = {
  rotateSpeed: 0.35,
  floatAmp:    0.03,
  floatSpeed:  0.60,
  dragSensX:   0.01,
  dragClampDeg: 41,
}

// ═══════════════════════════════════════════════════════════
//   CINEMATIC REVEAL (5.0s total)
// ═══════════════════════════════════════════════════════════
const P1 = {
  start: { x: 0.03, y: 2.36, z: 0.16, rx: 0,    ry: 0,    rz: 0,    s: 7.5  },
  end:   { x: 0.03, y: 0.21, z: 0.16, rx: -0.1, ry: 3.00, rz: 0.39, s: 5.7  },
  dur:   1.8,
  ease:  'sine.inOut',
}

const P2 = {
  end:  { x: 0.03, y: 0.19, z: 0.16, rx: -0.8, ry: -0.5, rz: 0.00, s: 13.4 },
  dur:  3.2,
  ease: 'sine.inOut',
  at:   P1.dur,
}

const IDLE_TRANSITION_DUR = 1.4

// ═══════════════════════════════════════════════════════════
export default function Scene3D({ phase, onLoaded, onCinematicEnd }) {
  const groupRef       = useRef()
  const isDraggingRef  = useRef(false)
  const idleReadyRef   = useRef(false)
  const hasInteractedRef = useRef(false)
  const floatRef       = useRef(0)
  const tlRef          = useRef(null)
  const { camera, gl } = useThree()

  // ── Setup: transparent bg, locked camera ──
  useEffect(() => { gl.setClearColor(0x000000, 0) }, [gl])

  useEffect(() => {
    camera.position.set(...CAMERA_POS)
    camera.fov = CAMERA_FOV
    camera.updateProjectionMatrix()
    camera.lookAt(0, 0, 0)
  }, [camera])

  // ── Cinematic reveal ──
  useEffect(() => {
    if (phase !== 'reveal') return
    const g = groupRef.current
    if (!g) return

    idleReadyRef.current = false
    g.visible = true

    // Start pose
    g.scale.setScalar(P1.start.s)
    g.position.set(P1.start.x, P1.start.y, P1.start.z)
    g.rotation.set(P1.start.rx, P1.start.ry, P1.start.rz)

    const tl = gsap.timeline({
      defaults: { ease: 'sine.inOut' },
      onComplete: () => onCinematicEnd?.(),
    })
    tlRef.current = tl

    // Phase 1 — drop-in
    tl.to(g.position, { x: P1.end.x,  y: P1.end.y,  z: P1.end.z,  duration: P1.dur, ease: P1.ease }, 0)
    tl.to(g.rotation, { x: P1.end.rx, y: P1.end.ry, z: P1.end.rz, duration: P1.dur, ease: P1.ease }, 0)
    tl.to(g.scale,    { x: P1.end.s,  y: P1.end.s,  z: P1.end.s,  duration: P1.dur, ease: P1.ease }, 0)

    // Phase 2 — close-up
    tl.to(g.position, { x: P2.end.x,  y: P2.end.y,  z: P2.end.z,  duration: P2.dur, ease: P2.ease }, P2.at)
    tl.to(g.rotation, { x: P2.end.rx, y: P2.end.ry, z: P2.end.rz, duration: P2.dur, ease: P2.ease }, P2.at)
    tl.to(g.scale,    { x: P2.end.s,  y: P2.end.s,  z: P2.end.s,  duration: P2.dur, ease: P2.ease }, P2.at)

    return () => { tlRef.current?.kill() }
  }, [phase, onCinematicEnd])

  // ── Idle transition (smoothly land on idle pose) ──
  useEffect(() => {
    if (phase !== 'ui') return
    const g = groupRef.current
    if (!g) return

    idleReadyRef.current = false
    floatRef.current = 0

    const tl = gsap.timeline({
      onComplete: () => {
        g.position.y = PHONE_IDLE.pos.y
        idleReadyRef.current = true
      },
    })
    tl.to(g.position, {
      x: PHONE_IDLE.pos.x, y: PHONE_IDLE.pos.y, z: PHONE_IDLE.pos.z,
      duration: IDLE_TRANSITION_DUR, ease: 'power2.inOut',
    }, 0)
    tl.to(g.rotation, {
      x: PHONE_IDLE.rot.x, y: PHONE_IDLE.rot.y, z: PHONE_IDLE.rot.z,
      duration: IDLE_TRANSITION_DUR, ease: 'power2.inOut',
    }, 0)
    tl.to(g.scale, {
      x: PHONE_IDLE.scale, y: PHONE_IDLE.scale, z: PHONE_IDLE.scale,
      duration: IDLE_TRANSITION_DUR, ease: 'power2.inOut',
    }, 0)

    return () => { tl.kill(); idleReadyRef.current = false }
  }, [phase])

  // ── Auto-rotate + float (only after idle transition) ──
  useFrame((_, delta) => {
    if (phase !== 'ui' || !groupRef.current) return
    if (!idleReadyRef.current) return
    if (isDraggingRef.current) return

    floatRef.current += delta
    const g = groupRef.current

    g.position.x = PHONE_IDLE.pos.x
    g.position.y = PHONE_IDLE.pos.y + Math.sin(floatRef.current * IDLE.floatSpeed) * IDLE.floatAmp
    g.position.z = PHONE_IDLE.pos.z

    // Before user interacts: reset X/Z tilt to idle.
    // After: keep whatever angle they left it.
    if (!hasInteractedRef.current) {
      g.rotation.x = PHONE_IDLE.rot.x
      g.rotation.z = PHONE_IDLE.rot.z
    }
    // Y: always auto-rotate (additive — preserves drag)
    g.rotation.y += delta * IDLE.rotateSpeed
  })

  // ── Drag-to-rotate (X free 360°, Y clamped ±dragClamp°) ──
  useEffect(() => {
    if (phase !== 'ui') return
    const canvas = gl.domElement
    const CLAMP = (IDLE.dragClampDeg * Math.PI) / 180
    let lastX = 0, lastY = 0

    const onDown = (e) => {
      isDraggingRef.current = true
      hasInteractedRef.current = true
      lastX = e.clientX; lastY = e.clientY
      canvas.setPointerCapture?.(e.pointerId)
    }
    const onMove = (e) => {
      if (!isDraggingRef.current || !groupRef.current) return
      const dx = e.clientX - lastX
      const dy = e.clientY - lastY
      lastX = e.clientX; lastY = e.clientY
      groupRef.current.rotation.y += dx * IDLE.dragSensX
      groupRef.current.rotation.x = THREE.MathUtils.clamp(
        groupRef.current.rotation.x + dy * IDLE.dragSensX * 0.8,
        -CLAMP, CLAMP
      )
    }
    const onUp = (e) => {
      isDraggingRef.current = false
      canvas.releasePointerCapture?.(e.pointerId)
    }

    canvas.style.touchAction = 'none'
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('pointerleave', onUp)

    return () => {
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onUp)
      canvas.style.touchAction = ''
    }
  }, [phase, gl])

  return (
    <>
      <ambientLight intensity={LIGHTING.ambient} color={LIGHTING.color} />
      <directionalLight position={[5, 5, 5]}   intensity={LIGHTING.dirMain}   color={LIGHTING.color} />
      <directionalLight position={[-5, 5, 5]}  intensity={LIGHTING.dirLeft}   color={LIGHTING.color} />
      <directionalLight position={[0, -5, 5]}  intensity={LIGHTING.dirBottom} color={LIGHTING.color} />
      <directionalLight position={[0, 5, -5]}  intensity={LIGHTING.dirBack}   color={LIGHTING.color} />

      <Particles {...PARTICLES} />

      <group ref={groupRef} visible={false}>
        <PhoneModel
          colors={MATERIAL_COLORS}
          finish={MATERIAL_FINISH}
          display={DISPLAY}
          onLoaded={onLoaded}
        />
      </group>
    </>
  )
}
