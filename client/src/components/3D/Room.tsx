import React, { useMemo, useRef } from 'react';
import { Float, Html, Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoomProps {
  width?: number;
  height?: number;
  depth?: number;
}

const glassMaterial = {
  transparent: true,
  opacity: 0.34,
  roughness: 0.18,
  metalness: 0.35,
};

function GlowOrb({ position, color, scale = 1 }: { position: [number, number, number]; color: string; scale?: number }) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ref.current) return;
    const pulse = 1 + Math.sin(clock.elapsedTime * 1.6 + position[0]) * 0.08;
    ref.current.scale.setScalar(scale * pulse);
  });

  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[0.55, 32, 32]} />
      <meshStandardMaterial color={color} emissive={color} emissiveIntensity={1.9} transparent opacity={0.72} />
      <pointLight color={color} intensity={2.2} distance={8} />
    </mesh>
  );
}

function PaintRiver() {
  const groupRef = useRef<THREE.Group>(null);
  const drops = useMemo(() => {
    return Array.from({ length: 34 }, (_, index) => ({
      x: -4.5 + index * 0.28,
      z: -2.1 + Math.sin(index * 0.7) * 0.38,
      y: 0.08 + Math.sin(index * 0.3) * 0.03,
      color: ['#00e7ff', '#ff5ec4', '#b76cff', '#ffe08a'][index % 4],
      size: 0.18 + Math.random() * 0.22,
    }));
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.9) * 0.035;
  });

  return (
    <group ref={groupRef}>
      {drops.map((drop, index) => (
        <mesh key={index} position={[drop.x, drop.y, drop.z]} scale={[1.8, 0.16, 0.8]}>
          <sphereGeometry args={[drop.size, 18, 10]} />
          <meshStandardMaterial color={drop.color} emissive={drop.color} emissiveIntensity={0.52} roughness={0.2} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

function FloatingFragments() {
  const pieces = useMemo(() => {
    return Array.from({ length: 26 }, (_, index) => ({
      position: [
        -4.8 + Math.random() * 9.6,
        1.4 + Math.random() * 4.4,
        -4.6 + Math.random() * 7.4,
      ] as [number, number, number],
      rotation: [Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI] as [number, number, number],
      scale: 0.18 + Math.random() * 0.38,
      color: ['#c6f7ff', '#ffd1f2', '#cab6ff', '#fff1a8', '#8af4ff'][index % 5],
    }));
  }, []);

  return (
    <group>
      {pieces.map((piece, index) => (
        <Float key={index} speed={1.1 + (index % 5) * 0.15} rotationIntensity={0.8} floatIntensity={0.7}>
          <mesh position={piece.position} rotation={piece.rotation} scale={piece.scale}>
            {index % 3 === 0 ? <tetrahedronGeometry args={[1, 0]} /> : <icosahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial color={piece.color} emissive={piece.color} emissiveIntensity={0.28} roughness={0.42} metalness={0.25} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function DreamStage() {
  return (
    <group position={[0, 0.18, -2.25]}>
      <mesh position={[0, 0, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.4, 0.35, 8]} />
        <meshStandardMaterial color="#39275f" emissive="#8c55ff" emissiveIntensity={0.18} roughness={0.35} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <cylinderGeometry args={[2.3, 2.75, 0.18, 8]} />
        <meshStandardMaterial color="#171a46" emissive="#00e7ff" emissiveIntensity={0.16} roughness={0.34} metalness={0.22} />
      </mesh>
      <Float speed={1.2} floatIntensity={0.45} rotationIntensity={0.2}>
        <mesh position={[0, 1.55, 0]}>
          <sphereGeometry args={[1.1, 40, 22]} />
          <meshStandardMaterial color="#f3b3ff" emissive="#d76dff" emissiveIntensity={0.8} transparent opacity={0.78} roughness={0.2} metalness={0.1} />
        </mesh>
      </Float>
      <Float speed={1.8} floatIntensity={0.3} rotationIntensity={0.8}>
        <mesh position={[0, 1.55, 0]} rotation={[0.95, 0.2, 0.4]}>
          <torusGeometry args={[1.58, 0.035, 10, 96]} />
          <meshStandardMaterial color="#00e7ff" emissive="#00e7ff" emissiveIntensity={1.15} />
        </mesh>
      </Float>
      <Sparkles count={80} scale={[5, 3, 5]} size={3.3} speed={0.55} color="#dff9ff" opacity={0.74} />
    </group>
  );
}

function ArtworkPortalWall({ depth, height }: { depth: number; height: number }) {
  return (
    <group position={[0, height / 2, -depth / 2 + 0.04]}>
      <mesh position={[0, 0.4, 0.02]}>
        <boxGeometry args={[5.3, 3.45, 0.16]} />
        <meshStandardMaterial color="#10163e" emissive="#6736ff" emissiveIntensity={0.2} roughness={0.28} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.4, 0.13]}>
        <planeGeometry args={[4.85, 3.0]} />
        <meshStandardMaterial
          color="#ffffff"
          emissive="#b85cff"
          emissiveIntensity={0.42}
          transparent
          opacity={0.86}
          roughness={0.12}
          metalness={0.04}
        />
      </mesh>
      <mesh position={[0, 0.4, 0.16]}>
        <torusGeometry args={[1.58, 0.045, 16, 96]} />
        <meshStandardMaterial color="#00e7ff" emissive="#00e7ff" emissiveIntensity={1.3} transparent opacity={0.96} />
      </mesh>
      <Html position={[0, -1.58, 0.25]} center distanceFactor={10} className="pointer-events-none select-none">
        <div className="rounded-full border border-cyan-100/30 bg-black/35 px-3 py-1 text-[10px] font-bold tracking-[0.24em] text-cyan-100 shadow-[0_0_24px_rgba(0,231,255,0.35)] backdrop-blur-md">
          TOUCH THE DREAM FRAME
        </div>
      </Html>
      <pointLight position={[-1.9, 1.8, 1.2]} color="#00e7ff" intensity={2.0} distance={6} />
      <pointLight position={[1.9, 1.7, 1.1]} color="#ff5ec4" intensity={1.8} distance={6} />
    </group>
  );
}

function RoomShell({ width, height, depth }: { width: number; height: number; depth: number }) {
  return (
    <group>
      <mesh position={[0, -0.03, 0]} receiveShadow rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#101631" emissive="#161d55" emissiveIntensity={0.23} roughness={0.28} metalness={0.08} />
      </mesh>
      <gridHelper args={[width, 20, '#3af2ff', '#343072']} position={[0, 0.012, 0]} />

      <mesh position={[0, height, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#090d22" emissive="#5f35bf" emissiveIntensity={0.15} side={THREE.DoubleSide} />
      </mesh>

      <mesh position={[0, height / 2, -depth / 2]} receiveShadow>
        <boxGeometry args={[width, height, 0.18]} />
        <meshPhysicalMaterial color="#111536" emissive="#39277d" emissiveIntensity={0.16} {...glassMaterial} transmission={0.12} />
      </mesh>
      <mesh position={[-width / 2, height / 2, 0]} receiveShadow>
        <boxGeometry args={[0.18, height, depth]} />
        <meshPhysicalMaterial color="#121b3c" emissive="#005d77" emissiveIntensity={0.14} {...glassMaterial} transmission={0.12} />
      </mesh>
      <mesh position={[width / 2, height / 2, 0]} receiveShadow>
        <boxGeometry args={[0.18, height, depth]} />
        <meshPhysicalMaterial color="#20123d" emissive="#811c77" emissiveIntensity={0.14} {...glassMaterial} transmission={0.12} />
      </mesh>

      <mesh position={[0, height / 2, depth / 2]} receiveShadow>
        <boxGeometry args={[width, height, 0.18]} />
        <meshPhysicalMaterial color="#0b102e" emissive="#00e7ff" emissiveIntensity={0.07} transparent opacity={0.14} roughness={0.1} metalness={0.2} />
      </mesh>
    </group>
  );
}

function CloudSculptures() {
  const cloudPositions: [number, number, number][] = [
    [-3.9, 2.15, -2.9],
    [3.75, 2.55, -1.4],
    [-2.8, 3.45, 1.9],
  ];

  return (
    <group>
      {cloudPositions.map((position, index) => (
        <Float key={index} speed={0.7 + index * 0.22} floatIntensity={0.55} rotationIntensity={0.15}>
          <group position={position}>
            {[0, 1, 2, 3].map((part) => (
              <mesh key={part} position={[(part - 1.5) * 0.32, Math.sin(part) * 0.12, Math.cos(part) * 0.18]} scale={[0.85, 0.42, 0.52]}>
                <sphereGeometry args={[0.42, 22, 14]} />
                <meshStandardMaterial color={index % 2 === 0 ? '#dff9ff' : '#ffd6fa'} emissive={index % 2 === 0 ? '#7feeff' : '#ff9feb'} emissiveIntensity={0.23} transparent opacity={0.76} roughness={0.35} />
              </mesh>
            ))}
          </group>
        </Float>
      ))}
    </group>
  );
}

export default function Room({ width = 13.5, height = 7.4, depth = 14 }: RoomProps) {
  return (
    <group>
      <RoomShell width={width} height={height} depth={depth} />
      <ArtworkPortalWall depth={depth} height={height} />
      <DreamStage />
      <PaintRiver />
      <FloatingFragments />
      <CloudSculptures />

      <GlowOrb position={[-4.6, 1.1, -4.6]} color="#00e7ff" scale={0.72} />
      <GlowOrb position={[4.6, 1.25, -4.4]} color="#ff5ec4" scale={0.62} />
      <GlowOrb position={[-4.8, 5.7, 2.8]} color="#ffe08a" scale={0.42} />
      <GlowOrb position={[4.9, 5.3, 3.2]} color="#b76cff" scale={0.48} />

      <Sparkles count={130} scale={[12, 7, 12]} size={2.2} speed={0.36} color="#ffffff" opacity={0.62} />
    </group>
  );
}
