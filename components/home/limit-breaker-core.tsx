'use client'

import { useMemo, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

const VOLT = '#c8ff3d'
const PLASMA = '#4fd6ff'

function Core() {
  const outer = useRef<THREE.Mesh>(null)
  const inner = useRef<THREE.Mesh>(null)
  useFrame((state, delta) => {
    if (outer.current) {
      outer.current.rotation.x += delta * 0.12
      outer.current.rotation.y += delta * 0.18
    }
    if (inner.current) {
      inner.current.rotation.y -= delta * 0.4
      const s = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.04
      inner.current.scale.setScalar(s)
    }
  })
  return (
    <group>
      <mesh ref={outer}>
        <icosahedronGeometry args={[1.6, 1]} />
        <meshBasicMaterial color={VOLT} wireframe transparent opacity={0.55} />
      </mesh>
      <mesh ref={inner}>
        <icosahedronGeometry args={[0.85, 0]} />
        <meshStandardMaterial color={VOLT} emissive={VOLT} emissiveIntensity={0.9} flatShading metalness={0.4} roughness={0.25} />
      </mesh>
    </group>
  )
}

function Rings() {
  const group = useRef<THREE.Group>(null)
  useFrame((_, delta) => {
    if (group.current) group.current.rotation.z += delta * 0.08
  })
  return (
    <group ref={group}>
      {[2.3, 2.75, 3.2].map((r, i) => (
        <mesh key={r} rotation={[Math.PI / 2.4 + i * 0.25, i * 0.6, 0]}>
          <torusGeometry args={[r, 0.008, 8, 160]} />
          <meshBasicMaterial color={i === 1 ? PLASMA : VOLT} transparent opacity={0.6 - i * 0.12} />
        </mesh>
      ))}
    </group>
  )
}

function Particles({ count = 900 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3)
    let seed = 7
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return seed / 2147483647
    }
    for (let i = 0; i < count; i++) {
      const r = 3.5 + rand() * 5
      const theta = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      arr[i * 3 + 2] = r * Math.cos(phi)
    }
    return arr
  }, [count])
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.03
  })
  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color={PLASMA} size={0.025} sizeAttenuation transparent opacity={0.8} />
    </points>
  )
}

function Rig() {
  useFrame((state) => {
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, state.pointer.x * 0.8, 0.04)
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, state.pointer.y * 0.5, 0.04)
    state.camera.lookAt(0, 0, 0)
  })
  return null
}

export default function LimitBreakerCore() {
  return (
    <Canvas camera={{ position: [0, 0, 7], fov: 45 }} dpr={[1, 1.75]} gl={{ antialias: true, alpha: true }}>
      <ambientLight intensity={0.4} />
      <pointLight position={[4, 4, 4]} intensity={40} color={PLASMA} />
      <pointLight position={[-4, -2, 2]} intensity={25} color={VOLT} />
      <Float speed={1.4} rotationIntensity={0.3} floatIntensity={0.6}>
        <Core />
        <Rings />
      </Float>
      <Particles />
      <Rig />
    </Canvas>
  )
}
