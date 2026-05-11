import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface RoomProps {
  width?: number;
  height?: number;
  depth?: number;
}

export default function Room({ width = 12, height = 8, depth = 12 }: RoomProps) {
  const floorRef = useRef<THREE.Mesh>(null);
  const ceilingRef = useRef<THREE.Mesh>(null);

  // 약간의 애니메이션 (선택사항)
  useFrame(({ clock }) => {
    if (floorRef.current) {
      // 바닥에 미묘한 움직임
      (floorRef.current.material as THREE.MeshStandardMaterial).emissiveIntensity =
        Math.sin(clock.elapsedTime * 0.5) * 0.1 + 0.1;
    }
  });

  return (
    <group>
      {/* 바닥 */}
      <mesh ref={floorRef} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          color="#1a1f3a"
          roughness={0.8}
          metalness={0}
          emissive="#00f0ff"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* 천장 */}
      <mesh ref={ceilingRef} position={[0, height, 0]} rotation={[Math.PI, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial
          color="#0a0e27"
          roughness={0.9}
          metalness={0}
          emissive="#b537f2"
          emissiveIntensity={0.05}
        />
      </mesh>

      {/* 앞 벽 */}
      <mesh position={[0, height / 2, -depth / 2]} receiveShadow castShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color="#1a1f3a"
          roughness={0.7}
          metalness={0.1}
          emissive="#00f0ff"
          emissiveIntensity={0.05}
        />
      </mesh>

      {/* 뒤 벽 */}
      <mesh position={[0, height / 2, depth / 2]} receiveShadow castShadow>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial
          color="#0a0e27"
          roughness={0.7}
          metalness={0.1}
          emissive="#ff006e"
          emissiveIntensity={0.03}
        />
      </mesh>

      {/* 왼쪽 벽 */}
      <mesh position={[-width / 2, height / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow castShadow>
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial
          color="#1a1f3a"
          roughness={0.7}
          metalness={0.1}
          emissive="#b537f2"
          emissiveIntensity={0.04}
        />
      </mesh>

      {/* 오른쪽 벽 */}
      <mesh position={[width / 2, height / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow castShadow>
        <planeGeometry args={[depth, height]} />
        <meshStandardMaterial
          color="#2a2f4a"
          roughness={0.7}
          metalness={0.1}
          emissive="#00f0ff"
          emissiveIntensity={0.04}
        />
      </mesh>

      {/* 코너 장식 (선택사항) */}
      <CornerDecorations width={width} height={height} depth={depth} />
    </group>
  );
}

// 코너 장식
function CornerDecorations({ width, height, depth }: { width: number; height: number; depth: number }) {
  return (
    <group>
      {/* 4개 코너에 발광하는 큐브 */}
      {[
        [-width / 2 + 0.5, height - 0.5, -depth / 2 + 0.5],
        [width / 2 - 0.5, height - 0.5, -depth / 2 + 0.5],
        [-width / 2 + 0.5, height - 0.5, depth / 2 - 0.5],
        [width / 2 - 0.5, height - 0.5, depth / 2 - 0.5],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial
            color={i % 2 === 0 ? '#00f0ff' : '#ff006e'}
            emissive={i % 2 === 0 ? '#00f0ff' : '#ff006e'}
            emissiveIntensity={0.8}
            metalness={0.9}
            roughness={0.1}
          />
          <pointLight intensity={1} color={i % 2 === 0 ? '#00f0ff' : '#ff006e'} />
        </mesh>
      ))}
    </group>
  );
}
