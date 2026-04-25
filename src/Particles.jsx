import { useRef, useMemo, useEffect } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { gsap } from 'gsap'

/**
 * Bubble-like particles rising BEHIND the phone model.
 * Hot-path is alloc-free: no new Color/Vector in useFrame.
 * Stays behind model via:
 *   - z positions fixed at -2..-5 (far behind phone at z = -0.3)
 *   - renderOrder: -1  (drawn first)
 *   - depthWrite: false + AdditiveBlending
 */
export function Particles({
  color = '#c9a8ff',
  show = true,
  count = 420,
  spreadX = 3.2,
  height = 6,
  riseSpeed = 1.0,
  size = 0.05,
  opacity = 0.55,
  zNear = -2.0,
  zFar  = -5.0,
}) {
  const ref = useRef()
  const curColRef = useRef(new THREE.Color(color))
  const tgtColRef = useRef(new THREE.Color(color))
  const targetOpacityRef = useRef(0)

  const halfH = height * 0.5

  // Fade in/out when show or opacity toggles
  useEffect(() => {
    const mat = ref.current?.material
    if (!mat) return
    const target = show ? opacity : 0
    targetOpacityRef.current = target
    gsap.to(mat, {
      opacity: target,
      duration: show ? 1.8 : 0.4,
      ease: show ? 'power2.out' : 'power2.in',
    })
  }, [show, opacity])

  // Static per-particle buffers (re-allocate if count changes)
  const { pos, spd, pha } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const spd = new Float32Array(count)
    const pha = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * spreadX
      pos[i * 3 + 1] = (Math.random() - 0.5) * height - 1
      pos[i * 3 + 2] = zNear + Math.random() * (zFar - zNear)
      spd[i] = 0.15 + Math.random() * 0.35
      pha[i] = Math.random() * Math.PI * 2
    }
    return { pos, spd, pha }
  }, [count, spreadX, height, zNear, zFar])

  // Live-update size when prop changes
  useEffect(() => {
    const mat = ref.current?.material
    if (mat) mat.size = size
  }, [size])

  // Target color swap (smoothly lerped in useFrame)
  useEffect(() => { tgtColRef.current.set(color) }, [color])

  useFrame((state) => {
    const pts = ref.current
    if (!pts) return
    const p = pts.geometry.attributes.position.array
    const t = state.clock.elapsedTime

    // Smooth color blend toward target (reuses cached colors)
    curColRef.current.lerp(tgtColRef.current, 0.02)
    pts.material.color.copy(curColRef.current)

    // Position updates — single pass, minimal work
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      p[i3 + 1] += spd[i] * 0.004 * riseSpeed
      p[i3]     += Math.sin(t * 0.3 + pha[i]) * 0.0006

      if (p[i3 + 1] > halfH) {
        p[i3 + 1] = -halfH - Math.random() * 0.5
        p[i3]     = (Math.random() - 0.5) * spreadX
        p[i3 + 2] = zNear + Math.random() * (zFar - zNear)
      }
    }
    pts.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={ref} renderOrder={-1} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={pos} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial
        size={size}
        color={color}
        transparent
        opacity={0}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export default Particles
