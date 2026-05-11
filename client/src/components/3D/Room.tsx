import React, { useMemo, useRef } from 'react';
import { Float, Html, Sparkles } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ARTWORK_FRAME_ANCHORS, ARTWORK_FRAME_CENTER } from './artworkFrameAnchors';

interface RoomProps {
  width?: number;
  height?: number;
  depth?: number;
  accentColors?: string[];
}

const glassMaterial = {
  transparent: true,
  opacity: 0.34,
  roughness: 0.18,
  metalness: 0.35,
};

const palette = ['#00e7ff', '#ff5ec4', '#b76cff', '#ffe08a', '#8af4ff'];

export { ARTWORK_FRAME_ANCHORS, ARTWORK_FRAME_CENTER };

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
    return Array.from({ length: 58 }, (_, index) => ({
      x: -5.8 + index * 0.21,
      z: -2.35 + Math.sin(index * 0.72) * 0.42,
      y: 0.075 + Math.sin(index * 0.31) * 0.035,
      color: palette[index % palette.length],
      size: 0.16 + ((index * 13) % 9) * 0.025,
      stretch: 1.25 + ((index * 7) % 5) * 0.28,
    }));
  }, []);

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.position.y = Math.sin(clock.elapsedTime * 0.9) * 0.035;
    groupRef.current.rotation.z = Math.sin(clock.elapsedTime * 0.35) * 0.012;
  });

  return (
    <group ref={groupRef}>
      {drops.map((drop, index) => (
        <mesh key={index} position={[drop.x, drop.y, drop.z]} scale={[drop.stretch, 0.13, 0.72]}>
          <sphereGeometry args={[drop.size, 18, 10]} />
          <meshStandardMaterial color={drop.color} emissive={drop.color} emissiveIntensity={0.58} roughness={0.18} metalness={0.05} />
        </mesh>
      ))}
      <mesh position={[0.2, 0.055, -2.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[9.4, 1.25, 18, 2]} />
        <meshStandardMaterial color="#1e1555" emissive="#b76cff" emissiveIntensity={0.2} transparent opacity={0.22} />
      </mesh>
    </group>
  );
}

function FloatingFragments() {
  const pieces = useMemo(() => {
    return Array.from({ length: 42 }, (_, index) => ({
      position: [
        -5.6 + ((index * 1.73) % 11.2),
        1.25 + ((index * 0.91) % 4.9),
        -5.2 + ((index * 1.41) % 8.6),
      ] as [number, number, number],
      rotation: [index * 0.21, index * 0.37, index * 0.13] as [number, number, number],
      scale: 0.16 + (index % 7) * 0.045,
      color: palette[index % palette.length],
    }));
  }, []);

  return (
    <group>
      {pieces.map((piece, index) => (
        <Float key={index} speed={0.9 + (index % 6) * 0.13} rotationIntensity={0.8} floatIntensity={0.75}>
          <mesh position={piece.position} rotation={piece.rotation} scale={piece.scale}>
            {index % 3 === 0 ? <tetrahedronGeometry args={[1, 0]} /> : index % 3 === 1 ? <octahedronGeometry args={[1, 0]} /> : <icosahedronGeometry args={[1, 0]} />}
            <meshStandardMaterial color={piece.color} emissive={piece.color} emissiveIntensity={0.32} roughness={0.42} metalness={0.25} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function DreamStage() {
  const stageRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!stageRef.current) return;
    stageRef.current.rotation.y = Math.sin(clock.elapsedTime * 0.18) * 0.025;
  });

  return (
    <group ref={stageRef} position={[0, 0.18, -2.25]}>
      <mesh position={[0, 0, 0]} receiveShadow>
        <cylinderGeometry args={[2.8, 3.45, 0.35, 8]} />
        <meshStandardMaterial color="#39275f" emissive="#8c55ff" emissiveIntensity={0.18} roughness={0.35} metalness={0.18} />
      </mesh>
      <mesh position={[0, 0.22, 0]} receiveShadow>
        <cylinderGeometry args={[2.25, 2.8, 0.18, 8]} />
        <meshStandardMaterial color="#171a46" emissive="#00e7ff" emissiveIntensity={0.16} roughness={0.34} metalness={0.22} />
      </mesh>
      <Float speed={1.2} floatIntensity={0.45} rotationIntensity={0.2}>
        <mesh position={[0, 1.55, 0]}>
          <sphereGeometry args={[1.1, 40, 22]} />
          <meshStandardMaterial color="#f3b3ff" emissive="#d76dff" emissiveIntensity={0.82} transparent opacity={0.78} roughness={0.2} metalness={0.1} />
        </mesh>
      </Float>
      <Float speed={1.8} floatIntensity={0.3} rotationIntensity={0.8}>
        <mesh position={[0, 1.55, 0]} rotation={[0.95, 0.2, 0.4]}>
          <torusGeometry args={[1.58, 0.035, 10, 96]} />
          <meshStandardMaterial color="#00e7ff" emissive="#00e7ff" emissiveIntensity={1.15} />
        </mesh>
      </Float>
      <Float speed={1.3} floatIntensity={0.22} rotationIntensity={0.55}>
        <mesh position={[0, 1.56, 0]} rotation={[1.35, 0.7, -0.2]}>
          <torusGeometry args={[1.95, 0.025, 8, 96]} />
          <meshStandardMaterial color="#ffe08a" emissive="#ffe08a" emissiveIntensity={0.88} transparent opacity={0.8} />
        </mesh>
      </Float>
      <Sparkles count={110} scale={[5.4, 3.2, 5.4]} size={3.2} speed={0.55} color="#dff9ff" opacity={0.74} />
    </group>
  );
}

export function ArtworkPortalWall({ depth, height }: { depth: number; height: number }) {
  return (
    <group position={[0, height / 2, -depth / 2 + 0.04]}>
      <mesh position={[0, 0.4, 0.02]}>
        <boxGeometry args={[5.7, 3.75, 0.16]} />
        <meshStandardMaterial color="#10163e" emissive="#6736ff" emissiveIntensity={0.23} roughness={0.28} metalness={0.25} />
      </mesh>
      <mesh position={[0, 0.4, 0.13]}>
        <planeGeometry args={[5.08, 3.16]} />
        <meshStandardMaterial color="#ffffff" emissive="#b85cff" emissiveIntensity={0.44} transparent opacity={0.86} roughness={0.12} metalness={0.04} />
      </mesh>
      <mesh position={[-1.1, 0.55, 0.17]} rotation={[0, 0, -0.26]}>
        <planeGeometry args={[2.8, 0.55]} />
        <meshStandardMaterial color="#00e7ff" emissive="#00e7ff" emissiveIntensity={0.78} transparent opacity={0.52} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[1.1, 0.05, 0.18]} rotation={[0, 0, 0.18]}>
        <planeGeometry args={[2.9, 0.62]} />
        <meshStandardMaterial color="#ff5ec4" emissive="#ff5ec4" emissiveIntensity={0.72} transparent opacity={0.45} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.4, 0.2]}>
        <torusGeometry args={[1.68, 0.045, 16, 96]} />
        <meshStandardMaterial color="#00e7ff" emissive="#00e7ff" emissiveIntensity={1.35} transparent opacity={0.96} />
      </mesh>
      <Html position={[0, -1.68, 0.25]} center distanceFactor={10} className="pointer-events-none select-none">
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
  const ribs = useMemo(() => Array.from({ length: 7 }, (_, index) => -depth / 2 + 1.3 + index * 1.85), [depth]);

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

      {ribs.map((z, index) => (
        <group key={z}>
          <mesh position={[-width / 2 + 0.15, height / 2, z]}>
            <boxGeometry args={[0.12, height, 0.055]} />
            <meshStandardMaterial color="#3cecff" emissive="#3cecff" emissiveIntensity={index % 2 ? 0.32 : 0.52} transparent opacity={0.62} />
          </mesh>
          <mesh position={[width / 2 - 0.15, height / 2, z]}>
            <boxGeometry args={[0.12, height, 0.055]} />
            <meshStandardMaterial color="#ff7ae8" emissive="#ff7ae8" emissiveIntensity={index % 2 ? 0.42 : 0.28} transparent opacity={0.54} />
          </mesh>
          <mesh position={[0, height - 0.16, z]}>
            <boxGeometry args={[width - 0.3, 0.075, 0.075]} />
            <meshStandardMaterial color={index % 2 ? '#b76cff' : '#00e7ff'} emissive={index % 2 ? '#b76cff' : '#00e7ff'} emissiveIntensity={0.34} transparent opacity={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function CloudSculptures() {
  const cloudPositions: [number, number, number][] = [
    [-3.9, 2.15, -2.9],
    [3.75, 2.55, -1.4],
    [-2.8, 3.45, 1.9],
    [2.6, 4.1, 2.9],
  ];

  return (
    <group>
      {cloudPositions.map((position, index) => (
        <Float key={index} speed={0.7 + index * 0.18} floatIntensity={0.55} rotationIntensity={0.15}>
          <group position={position}>
            {[0, 1, 2, 3, 4].map((part) => (
              <mesh key={part} position={[(part - 1.8) * 0.28, Math.sin(part) * 0.12, Math.cos(part) * 0.18]} scale={[0.85, 0.42, 0.52]}>
                <sphereGeometry args={[0.42, 22, 14]} />
                <meshStandardMaterial color={index % 2 === 0 ? '#dff9ff' : '#ffd6fa'} emissive={index % 2 === 0 ? '#7feeff' : '#ff9feb'} emissiveIntensity={0.24} transparent opacity={0.74} roughness={0.35} />
              </mesh>
            ))}
          </group>
        </Float>
      ))}
    </group>
  );
}

function MiniatureDoorways() {
  const doors = [
    { x: -5.65, z: -1.4, color: '#00e7ff', label: 'MOON ROOM' },
    { x: 5.65, z: 1.0, color: '#ff5ec4', label: 'PINK FOG' },
    { x: -5.65, z: 3.45, color: '#ffe08a', label: 'GOLD DUST' },
  ];

  return (
    <group>
      {doors.map((door, index) => (
        <group key={door.label} position={[door.x, 1.15, door.z]} rotation={[0, door.x < 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
          <mesh>
            <boxGeometry args={[1.05, 2.15, 0.18]} />
            <meshStandardMaterial color="#0c1231" emissive={door.color} emissiveIntensity={0.18} roughness={0.22} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.18, 0.11]}>
            <planeGeometry args={[0.74, 1.45]} />
            <meshStandardMaterial color={door.color} emissive={door.color} emissiveIntensity={0.9} transparent opacity={0.32} side={THREE.DoubleSide} />
          </mesh>
          <Html position={[0, -1.25, 0.18]} center distanceFactor={9} className="pointer-events-none select-none">
            <div className="rounded-full border border-white/15 bg-black/30 px-2 py-1 text-[8px] font-black tracking-[0.2em] text-white/75 backdrop-blur-md">
              {door.label}
            </div>
          </Html>
          <pointLight color={door.color} intensity={1.0 + index * 0.18} distance={4} position={[0, 0.65, 0.8]} />
        </group>
      ))}
    </group>
  );
}

function FloatingStaircase() {
  const steps = useMemo(() => Array.from({ length: 11 }, (_, index) => ({
    position: [-4.3 + index * 0.44, 0.28 + index * 0.14, 2.85 + Math.sin(index * 0.7) * 0.28] as [number, number, number],
    rotation: [0.03, -0.32 + index * 0.035, 0.06] as [number, number, number],
    color: index % 2 ? '#17275b' : '#2e1d63',
  })), []);

  return (
    <group>
      {steps.map((step, index) => (
        <Float key={index} speed={0.55 + index * 0.025} floatIntensity={0.08} rotationIntensity={0.06}>
          <mesh position={step.position} rotation={step.rotation} receiveShadow castShadow>
            <boxGeometry args={[0.68, 0.16, 0.72]} />
            <meshStandardMaterial color={step.color} emissive={palette[index % palette.length]} emissiveIntensity={0.12} roughness={0.28} metalness={0.2} />
          </mesh>
        </Float>
      ))}
    </group>
  );
}

function MemoryPedestals() {
  const pedestals = [
    { position: [-3.7, 0.45, -4.5] as [number, number, number], color: '#00e7ff', title: 'Line becomes river' },
    { position: [3.45, 0.45, -3.8] as [number, number, number], color: '#ff5ec4', title: 'Color becomes cloud' },
    { position: [3.9, 0.45, 3.45] as [number, number, number], color: '#ffe08a', title: 'Note becomes planet' },
  ];

  return (
    <group>
      {pedestals.map((item, index) => (
        <group key={item.title} position={item.position}>
          <mesh receiveShadow castShadow>
            <cylinderGeometry args={[0.62, 0.78, 0.9, 6]} />
            <meshStandardMaterial color="#181d48" emissive={item.color} emissiveIntensity={0.15} roughness={0.32} metalness={0.24} />
          </mesh>
          <Float speed={1 + index * 0.2} floatIntensity={0.24} rotationIntensity={0.48}>
            <mesh position={[0, 0.92, 0]}>
              {index === 0 ? <torusKnotGeometry args={[0.28, 0.07, 56, 8]} /> : index === 1 ? <dodecahedronGeometry args={[0.38, 0]} /> : <sphereGeometry args={[0.36, 22, 14]} />}
              <meshStandardMaterial color={item.color} emissive={item.color} emissiveIntensity={0.75} roughness={0.18} metalness={0.16} />
            </mesh>
          </Float>
          <Html position={[0, 1.45, 0]} center distanceFactor={9} className="pointer-events-none select-none">
            <div className="max-w-[110px] rounded-2xl border border-white/15 bg-black/28 px-2 py-1 text-center text-[9px] font-bold leading-tight text-white/78 shadow-[0_0_22px_rgba(0,0,0,0.25)] backdrop-blur-md">
              {item.title}
            </div>
          </Html>
        </group>
      ))}
    </group>
  );
}

function ThemeAccentLayer({ colors }: { colors: string[] }) {
  const resolved = colors.length >= 3 ? colors : palette;

  return (
    <group>
      {resolved.slice(0, 5).map((color, index) => (
        <group key={`${color}-${index}`} position={[-4.8 + index * 2.4, 0.18, -5.72]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.32 + index * 0.025, 0.48 + index * 0.025, 42]} />
            <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.72} transparent opacity={0.58} side={THREE.DoubleSide} />
          </mesh>
          <pointLight color={color} intensity={0.75} distance={4.5} position={[0, 0.88, 0.15]} />
        </group>
      ))}
      <mesh position={[0, 0.045, 0.15]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.4, 0.08]} />
        <meshStandardMaterial color={resolved[0]} emissive={resolved[0]} emissiveIntensity={1.15} transparent opacity={0.52} />
      </mesh>
      <mesh position={[0, 3.96, -6.86]}>
        <planeGeometry args={[7.8, 0.08]} />
        <meshStandardMaterial color={resolved[1] ?? resolved[0]} emissive={resolved[1] ?? resolved[0]} emissiveIntensity={1.2} transparent opacity={0.6} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function MirrorPond() {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.22) * 0.04;
  });

  return (
    <mesh ref={ref} position={[0, 0.032, 2.75]} rotation={[-Math.PI / 2, 0, 0]}>
      <circleGeometry args={[2.35, 64]} />
      <meshPhysicalMaterial color="#07162d" emissive="#00e7ff" emissiveIntensity={0.18} transparent opacity={0.46} roughness={0.02} metalness={0.15} transmission={0.24} />
    </mesh>
  );
}

export default function Room({ width = 13.5, height = 7.4, depth = 14, accentColors = palette }: RoomProps) {
  return (
    <group>
      <RoomShell width={width} height={height} depth={depth} />
      <ArtworkPortalWall depth={depth} height={height} />
      <DreamStage />
      <PaintRiver />
      <FloatingFragments />
      <CloudSculptures />
      <MiniatureDoorways />
      <FloatingStaircase />
      <MemoryPedestals />
      <MirrorPond />
      <ThemeAccentLayer colors={accentColors} />

      <GlowOrb position={[-4.6, 1.1, -4.6]} color={accentColors[0] ?? "#00e7ff"} scale={0.72} />
      <GlowOrb position={[4.6, 1.25, -4.4]} color={accentColors[1] ?? "#ff5ec4"} scale={0.62} />
      <GlowOrb position={[-4.8, 5.7, 2.8]} color={accentColors[2] ?? "#ffe08a"} scale={0.42} />
      <GlowOrb position={[4.9, 5.3, 3.2]} color={accentColors[3] ?? "#b76cff"} scale={0.48} />
      <GlowOrb position={[0, 5.85, -1.2]} color={accentColors[4] ?? "#8af4ff"} scale={0.34} />

      <Sparkles count={190} scale={[12, 7, 12]} size={2.1} speed={0.36} color="#ffffff" opacity={0.62} />
    </group>
  );
}
