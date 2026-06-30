import { Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, ContactShadows, OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function Bone({ color = "#C86A4C", position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <capsuleGeometry args={[0.35, 0.7, 8, 16]} />
        <meshStandardMaterial color={color} roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.55, 0]} castShadow>
        <sphereGeometry args={[0.25, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, 0.55, 0.25]} castShadow>
        <sphereGeometry args={[0.25, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.55, 0]} castShadow>
        <sphereGeometry args={[0.25, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
      <mesh position={[0, -0.55, 0.25]} castShadow>
        <sphereGeometry args={[0.25, 24, 24]} />
        <meshStandardMaterial color={color} roughness={0.55} />
      </mesh>
    </group>
  );
}

function Ball({ color = "#2A4D3E", position = [0, 0, 0] }) {
  return (
    <mesh position={position} castShadow receiveShadow>
      <sphereGeometry args={[0.55, 48, 48]} />
      <meshStandardMaterial color={color} roughness={0.7} metalness={0.02} />
    </mesh>
  );
}

function Bowl({ color = "#1C1C1C", position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <cylinderGeometry args={[0.85, 0.6, 0.5, 48, 1, true]} />
        <meshStandardMaterial color={color} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.24, 0]}>
        <cylinderGeometry args={[0.6, 0.6, 0.02, 48]} />
        <meshStandardMaterial color={color} roughness={0.8} />
      </mesh>
    </group>
  );
}

function Collar({ color = "#5C4033", position = [0, 0, 0] }) {
  return (
    <group position={position} rotation={[Math.PI / 2.5, 0, 0]}>
      <mesh castShadow>
        <torusGeometry args={[0.6, 0.09, 24, 64]} />
        <meshStandardMaterial color={color} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.62, 0]} castShadow>
        <boxGeometry args={[0.25, 0.18, 0.08]} />
        <meshStandardMaterial color="#B08D57" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  );
}

function Brush({ color = "#5C4033", position = [0, 0, 0] }) {
  return (
    <group position={position} rotation={[0, 0, -0.5]}>
      <mesh castShadow>
        <cylinderGeometry args={[0.08, 0.1, 1.1, 16]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.65, 0]} castShadow>
        <boxGeometry args={[0.55, 0.18, 0.32]} />
        <meshStandardMaterial color={color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.78, 0]}>
        <boxGeometry args={[0.5, 0.12, 0.28]} />
        <meshStandardMaterial color="#E8E0D2" roughness={0.9} />
      </mesh>
    </group>
  );
}

function Bed({ color = "#EFEBE4", position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow>
        <torusGeometry args={[0.85, 0.28, 24, 64]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.05, 0]} castShadow>
        <cylinderGeometry args={[0.8, 0.8, 0.12, 48]} />
        <meshStandardMaterial color={color} roughness={0.95} />
      </mesh>
    </group>
  );
}

const MODELS = { bone: Bone, ball: Ball, bowl: Bowl, collar: Collar, brush: Brush, bed: Bed };

function FloatingObject({ Component, position, color, speed = 1, rot = 0.3 }) {
  return (
    <Float speed={speed} rotationIntensity={rot} floatIntensity={1.2}>
      <Component position={position} color={color} />
    </Float>
  );
}

function SpinningGroup({ children }) {
  const ref = useRef();
  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.08;
  });
  return <group ref={ref}>{children}</group>;
}

export function HeroScene() {
  return (
    <div className="absolute inset-0" data-testid="hero-3d-scene">
      <Canvas shadows camera={{ position: [0, 0.5, 6], fov: 38 }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[4, 6, 4]} intensity={1.1} castShadow shadow-mapSize={[1024, 1024]} />
          <Environment preset="studio" />
          <SpinningGroup>
            <FloatingObject Component={Bone} position={[-2.4, 0.6, 0]} color="#C86A4C" speed={1.3} />
            <FloatingObject Component={Ball} position={[2.2, -0.4, -0.5]} color="#2A4D3E" speed={1.1} />
            <FloatingObject Component={Bowl} position={[0.3, 1.1, -1]} color="#1C1C1C" speed={0.9} />
            <FloatingObject Component={Collar} position={[-1.6, -0.9, 0.3]} color="#5C4033" speed={1.2} />
            <FloatingObject Component={Bed} position={[1.7, 0.9, -0.8]} color="#EFEBE4" speed={0.8} />
            <FloatingObject Component={Brush} position={[0, -1.1, 0.2]} color="#5C4033" speed={1.0} />
          </SpinningGroup>
          <ContactShadows position={[0, -1.6, 0]} opacity={0.35} blur={3} far={4} />
        </Suspense>
      </Canvas>
    </div>
  );
}

export function Product3DViewer({ modelType = "bowl", color = "#2A4D3E" }) {
  const Model = MODELS[modelType] || Bowl;
  return (
    <div className="w-full h-[460px] md:h-[560px] relative" data-testid="product-3d-viewer">
      <Canvas shadows camera={{ position: [0, 0.6, 3.4], fov: 35 }} dpr={[1, 2]}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[3, 5, 3]} intensity={1.2} castShadow />
          <Environment preset="studio" />
          <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.6}>
            <Model color={color} position={[0, 0, 0]} />
          </Float>
          <ContactShadows position={[0, -1.1, 0]} opacity={0.4} blur={2.5} far={3} />
          <OrbitControls enableZoom enablePan={false} minDistance={2.2} maxDistance={6} autoRotate autoRotateSpeed={0.6} />
        </Suspense>
      </Canvas>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 glass px-4 py-2 rounded-full text-xs label-eyebrow">
        drag · zoom · rotate
      </div>
    </div>
  );
}
