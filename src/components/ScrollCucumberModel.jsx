import { Suspense, useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Center, ContactShadows, Environment, Html, useGLTF } from '@react-three/drei'
import * as THREE from 'three'

function CucumberMesh({ motionRef, dragRef }) {
  const { scene } = useGLTF('/green_cucumber_low_poly_10k_13mb_2k.glb')
  const modelRef = useRef(null)
  const clonedScene = useMemo(() => {
    const cloned = scene.clone()

    cloned.traverse((object) => {
      if (!object.isMesh || !object.material) {
        return
      }

      const sourceMaterial = object.material
      const material = new THREE.MeshStandardMaterial({
        map: sourceMaterial.map ?? null,
        normalMap: sourceMaterial.normalMap ?? null,
        aoMap: sourceMaterial.aoMap ?? null,
        roughnessMap: sourceMaterial.roughnessMap ?? null,
        metalnessMap: sourceMaterial.metalnessMap ?? null,
        color: '#6aa53b',
        roughness: 0.82,
        metalness: 0.02,
        side: THREE.DoubleSide,
      })

      if (material.map) {
        material.map.colorSpace = THREE.SRGBColorSpace
      }

      if (material.aoMap) {
        material.aoMap.channel = 1
      }

      material.normalScale.set(0.85, 0.85)
      material.envMapIntensity = 0.18
      material.emissive = new THREE.Color('#274515')
      material.emissiveIntensity = 0.04

      object.material = material
      object.castShadow = false
      object.receiveShadow = false
    })

    return cloned
  }, [scene])

  useFrame((_, delta) => {
    if (!modelRef.current) {
      return
    }

    const smoothing = 1 - Math.exp(-4.8 * delta)
    const motion = motionRef.current
    const drag = dragRef.current

    drag.rotationX = THREE.MathUtils.lerp(drag.rotationX, drag.targetRotationX, smoothing)
    drag.rotationY = THREE.MathUtils.lerp(drag.rotationY, drag.targetRotationY, smoothing)

    modelRef.current.rotation.x = THREE.MathUtils.lerp(
      modelRef.current.rotation.x,
      motion.rotationX + drag.rotationX,
      smoothing,
    )
    modelRef.current.rotation.y = THREE.MathUtils.lerp(
      modelRef.current.rotation.y,
      motion.rotationY + drag.rotationY,
      smoothing,
    )
    modelRef.current.rotation.z = THREE.MathUtils.lerp(
      modelRef.current.rotation.z,
      motion.rotationZ,
      smoothing,
    )
    modelRef.current.position.x = THREE.MathUtils.lerp(
      modelRef.current.position.x,
      motion.positionX,
      smoothing,
    )
    modelRef.current.position.y = THREE.MathUtils.lerp(
      modelRef.current.position.y,
      motion.positionY,
      smoothing,
    )
    modelRef.current.scale.setScalar(
      THREE.MathUtils.lerp(modelRef.current.scale.x, motion.scale, smoothing),
    )
  })

  return (
    <group ref={modelRef}>
      <group rotation={[0, 0, Math.PI / 2]}>
        <Center>
          <primitive object={clonedScene} />
        </Center>
      </group>
    </group>
  )
}

function Loader() {
  return (
    <Html center>
      <div className="home-vegetable-loader"></div>
    </Html>
  )
}

function ScrollCucumberModel({ motionRef }) {
  const shellRef = useRef(null)
  const dragRef = useRef({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    baseRotationX: 0,
    baseRotationY: 0,
    rotationX: 0,
    rotationY: 0,
    targetRotationX: 0,
    targetRotationY: 0,
  })

  const setDraggingState = (isDragging) => {
    if (!shellRef.current) {
      return
    }

    shellRef.current.dataset.dragging = isDragging ? 'true' : 'false'
  }

  const handlePointerDown = (event) => {
    const drag = dragRef.current

    drag.active = true
    drag.pointerId = event.pointerId
    drag.startX = event.clientX
    drag.startY = event.clientY
    drag.baseRotationX = drag.targetRotationX
    drag.baseRotationY = drag.targetRotationY

    event.currentTarget.setPointerCapture(event.pointerId)
    setDraggingState(true)
  }

  const handlePointerMove = (event) => {
    const drag = dragRef.current
    if (!drag.active || drag.pointerId !== event.pointerId) {
      return
    }

    const deltaX = event.clientX - drag.startX
    const deltaY = event.clientY - drag.startY

    drag.targetRotationY = THREE.MathUtils.clamp(
      drag.baseRotationY + deltaX * 0.012,
      -Math.PI * 1.1,
      Math.PI * 1.1,
    )
    drag.targetRotationX = THREE.MathUtils.clamp(
      drag.baseRotationX + deltaY * 0.006,
      -0.9,
      0.9,
    )
  }

  const handlePointerUp = (event) => {
    const drag = dragRef.current
    if (drag.pointerId !== event.pointerId) {
      return
    }

    drag.active = false
    drag.pointerId = null
    event.currentTarget.releasePointerCapture(event.pointerId)
    setDraggingState(false)
  }

  return (
    <div
      ref={shellRef}
      className="home-r3f-shell home-r3f-shell-draggable"
      aria-hidden="true"
      data-dragging="false"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0.08, 10.6], fov: 17, near: 0.001, far: 100 }}
        gl={{ alpha: true, antialias: true }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0)
          scene.background = null
        }}
      >
        <ambientLight intensity={0.95} />
        <hemisphereLight intensity={0.5} groundColor="#7fa557" color="#f8fff0" />
        <directionalLight position={[4.2, 4.8, 7]} intensity={1.18} color="#fff6e0" />
        <directionalLight position={[-4.6, 1.4, 4.6]} intensity={0.4} color="#cfe8ae" />
        <pointLight position={[0, -1.2, 5.4]} intensity={0.22} color="#f6efcf" />
        <Suspense fallback={<Loader />}>
          <Environment preset="studio" />
          <CucumberMesh motionRef={motionRef} dragRef={dragRef} />
          <ContactShadows
            position={[0, -2.35, 0]}
            opacity={0.16}
            scale={6.1}
            blur={2.6}
            far={5.8}
            color="#5d6b3c"
          />
        </Suspense>
      </Canvas>
    </div>
  )
}

useGLTF.preload('/green_cucumber_low_poly_10k_13mb_2k.glb')

export default ScrollCucumberModel
