import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const MODEL_URL = '/models/galaxy-s26-plus-cobalt-violet-cp.glb'

// Factories take color + finish props so all properties are live-tunable
const mkBody = (c, f) => new THREE.MeshPhysicalMaterial({
  color: c,
  metalness: f.bodyMetalness,
  roughness: f.bodyRoughness,
  clearcoat: f.bodyClearcoat,
  clearcoatRoughness: f.bodyClearcoatRoughness,
})
const mkFrame    = (c, f) => new THREE.MeshStandardMaterial({ color: c, metalness: f.frameMetalness, roughness: f.frameRoughness })
const mkCamRing  = (c, f) => new THREE.MeshStandardMaterial({ color: c, metalness: f.camRingMetalness, roughness: f.camRingRoughness })
const mkCamFrame = (c, f) => new THREE.MeshStandardMaterial({ color: c, metalness: 0.3, roughness: 0.65 })
const mkCamCase  = (c, f) => new THREE.MeshStandardMaterial({ color: c, metalness: f.camCaseMetalness, roughness: f.camCaseRoughness })
const mkLogo     = (c, f) => new THREE.MeshStandardMaterial({ color: c, metalness: f.frameMetalness * 0.9, roughness: 0.55 })
const mkLens     = () => new THREE.MeshStandardMaterial({ color: 0x050508, metalness: 0.3, roughness: 0.2 })
const mkFlash    = () => new THREE.MeshStandardMaterial({ color: 0x1A1A20, metalness: 0.4, roughness: 0.5 })
const mkHole     = () => new THREE.MeshStandardMaterial({
  color: 0x08080A, metalness: 0.3, roughness: 0.8, side: THREE.DoubleSide,
})
const mkFrontGlass = () => new THREE.MeshPhysicalMaterial({
  color: 0x0A0A12, metalness: 0, roughness: 0.15, transmission: 0.05,
})
const mkDisplay = (tex, d) => new THREE.MeshStandardMaterial({
  map: tex,
  emissive: new THREE.Color(d.displayTint),
  emissiveMap: tex,
  emissiveIntensity: d.displayOn ? d.displayIntensity : 0,
  metalness: d.displayMetalness,
  roughness: d.displayRoughness,
})

export default function PhoneModel({ colors, finish, display, onLoaded }) {
  const { nodes, materials } = useGLTF(MODEL_URL, true)

  const pack = useMemo(() => ({
    body:       mkBody(colors.body, finish),
    frame:      mkFrame(colors.frame, finish),
    antenna:    mkFrame(colors.antenna, finish),
    camRing:    mkCamRing(colors.camRing, finish),
    camFrame:   mkCamFrame(colors.camIsland, finish),
    camCase:    mkCamCase(colors.camIsland, finish),
    camBody:    mkCamCase(colors.camIsland, finish),
    camLens:    mkLens(),
    flashGlass: mkFlash(),
    logo:       mkLogo(colors.frame, finish),
    hole:       mkHole(),
    frontGlass: mkFrontGlass(),
    display:    mkDisplay(materials.Display_Activearea?.emissiveMap, display),
  }), [
    colors.body, colors.frame, colors.antenna, colors.camRing, colors.camIsland,
    finish.bodyMetalness, finish.bodyRoughness, finish.bodyClearcoat, finish.bodyClearcoatRoughness,
    finish.frameMetalness, finish.frameRoughness,
    finish.camRingMetalness, finish.camRingRoughness,
    finish.camCaseMetalness, finish.camCaseRoughness,
    display.displayOn, display.displayIntensity, display.displayMetalness, display.displayRoughness, display.displayTint,
    materials,
  ])

  const glassMat = useMemo(() => new THREE.MeshPhysicalMaterial({
    color: 0x050508,
    metalness: 1, roughness: 5,
    transmission: 2, thickness: 1,
    transparent: true, opacity: 0.78, ior: 1.5,
  }), [])

  // Center model on origin for clean rotation pivot
  const center = useMemo(() => {
    const tmp = new THREE.Group()
    Object.values(nodes).forEach((n) => { if (n.isMesh) tmp.add(n.clone()) })
    const box = new THREE.Box3().setFromObject(tmp)
    const c = box.getCenter(new THREE.Vector3())
    return [-c.x, -c.y, -c.z]
  }, [nodes])

  useEffect(() => { onLoaded?.() }, [onLoaded])

  return (
    <group position={center} dispose={null}>
      {/* ===== Display + Front Glass ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_Display_Activearea.geometry} material={pack.display} position={[0, 0, 0.003]} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Front_Bezel.geometry} material={pack.frontGlass} position={[0, 0, 0.003]} scale={0.01} />

      {/* ===== Back Body ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_Backcover_Glass_In.geometry} material={pack.body} position={[0, 0, -0.003]} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Backcover_Glass.geometry} material={pack.body} position={[0, 0, -0.004]} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Rearcase.geometry} material={pack.body} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Rearcase_Hole.geometry} material={pack.body} scale={0.01} />

      {/* ===== Frame + Antenna ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_Rearcase_light.geometry} material={pack.frame} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Antenna_Plastic_light.geometry} material={pack.frame} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Antenna_Plastic.geometry} material={pack.antenna} scale={0.01} />

      {/* ===== Samsung Logo ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_Samsung_Logo.geometry} material={pack.logo} position={[0, -0.048, -0.0042]} rotation={[Math.PI / 2, 0, 0]} scale={0.01} />

      {/* ===== Camera Rings ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Ring.geometry} material={pack.camRing} position={[0.024, 0.0496, -0.007]} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Frame.geometry} material={pack.camRing} position={[0.024, 0.066, -0.007]} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Frame_Edge.geometry} material={pack.camRing} position={[0.024, 0.066, -0.007]} scale={0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Frame_Inside.geometry} material={pack.camRing} position={[0.024, 0.066, -0.007]} scale={0.01} />

      {/* ===== Camera Island ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Frame_2.geometry} material={pack.camFrame} position={[0.024, 0.066, -0.007]} scale={0.01} />

      {/* ===== Camera Cases ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Case.geometry}      material={pack.camCase} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Case_2.geometry}    material={pack.camCase} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Case_3.geometry}    material={pack.camCase} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Case_Side.geometry}   material={pack.camCase} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Case_Side_2.geometry} material={pack.camCase} position={[0.024, 0.049, -0.007]} rotation={[Math.PI, 0, Math.PI]} scale={-0.01} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Case_Side_3.geometry} material={pack.camCase} position={[0.016, 0.078, 0]} scale={[0.006, 0.01, 0.006]} />
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Body.geometry} material={pack.camBody} position={[0.0242, 0.0497, -0.005]} scale={0.01} />

      {/* ===== Camera Lenses ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Lense.geometry} material={pack.camLens} position={[0.02414, 0.04965, -0.005]} scale={0.001} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Flash.geometry}          material={pack.camLens} position={[0.0245, 0.0494, -0.005]} scale={0.001} />

      {/* ===== Camera Glass Covers ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_BackCam_Glass.geometry}  material={glassMat} position={[0.024, 0.0658, -0.007]}   scale={0.00125} />
      <mesh castShadow receiveShadow geometry={nodes.M2_FrontCam_Glass.geometry} material={glassMat} position={[0.01899, 0.06716, -0.00665]} scale={0.001} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Flash_Glass.geometry}    material={glassMat} position={[0.0211, 0.06384, -0.007]}  scale={0.001} />

      {/* ===== Holes (USB-C, speakers, flash) ===== */}
      <mesh castShadow receiveShadow geometry={nodes.M2_USB_1.geometry}    material={pack.hole} position={[0, -0.076, 0]} scale={0.001} />
      <mesh castShadow receiveShadow geometry={nodes.M2_USB_2.geometry}    material={pack.hole} position={[0, -0.076, 0]} scale={0.001} />
      <mesh castShadow receiveShadow geometry={nodes.M2_Blackhole.geometry} material={pack.hole} position={[0.016, 0.078, 0]} scale={[0.006, 0.01, 0.006]} />
    </group>
  )
}

useGLTF.preload(MODEL_URL, true)
