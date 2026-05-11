import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export default function Avatar() {
  const groupRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Mesh>(null);
  const { camera } = useThree();
  const [keys, setKeys] = useState<Record<string, boolean>>({});
  const velocityRef = useRef(new THREE.Vector3());

  const speed = 0.15;
  const acceleration = 0.02;
  const friction = 0.92;

  // 키보드 이벤트
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      setKeys((prev) => ({ ...prev, [e.key.toLowerCase()]: true }));
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      setKeys((prev) => ({ ...prev, [e.key.toLowerCase()]: false }));
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  // 아바타 이동 및 카메라 따라가기
  useFrame(() => {
    if (!groupRef.current) return;

    // 카메라 방향 계산
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0;
    cameraDirection.normalize();

    // 우측 벡터
    const right = new THREE.Vector3();
    right.crossVectors(camera.up, cameraDirection).normalize();

    // 이동 방향 계산
    const moveDirection = new THREE.Vector3();

    if (keys['w']) moveDirection.addScaledVector(cameraDirection, speed);
    if (keys['s']) moveDirection.addScaledVector(cameraDirection, -speed);
    if (keys['a']) moveDirection.addScaledVector(right, -speed);
    if (keys['d']) moveDirection.addScaledVector(right, speed);

    // 가속도 적용
    velocityRef.current.add(moveDirection);
    velocityRef.current.multiplyScalar(friction);

    // 위치 업데이트
    groupRef.current.position.add(velocityRef.current);

    // 경계 설정 (방 안에만 머물기)
    const boundary = 5.5;
    groupRef.current.position.x = Math.max(-boundary, Math.min(boundary, groupRef.current.position.x));
    groupRef.current.position.z = Math.max(-boundary, Math.min(boundary, groupRef.current.position.z));

    // 카메라 따라가기
    camera.position.copy(groupRef.current.position);
    camera.position.y += 1.6; // 눈 높이

    // 바디 미묘한 흔들림
    if (bodyRef.current) {
      bodyRef.current.rotation.z = Math.sin(Date.now() * 0.001) * 0.02;
    }
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 바디 (캡슐 형태) */}
      <mesh ref={bodyRef} position={[0, 0.8, 0]} castShadow>
        <capsuleGeometry args={[0.3, 1.6, 4, 8]} />
        <meshStandardMaterial
          color="#FF6B9D"
          metalness={0.3}
          roughness={0.6}
          emissive="#FF6B9D"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* 머리 */}
      <mesh position={[0, 1.8, 0]} castShadow>
        <sphereGeometry args={[0.35, 16, 16]} />
        <meshStandardMaterial
          color="#FFB6C1"
          metalness={0.2}
          roughness={0.7}
          emissive="#FFB6C1"
          emissiveIntensity={0.1}
        />
      </mesh>

      {/* 눈 (시안 색상) */}
      <mesh position={[-0.12, 1.95, 0.3]} castShadow>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00f0ff"
          emissiveIntensity={0.8}
          metalness={0.9}
        />
      </mesh>

      <mesh position={[0.12, 1.95, 0.3]} castShadow>
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00f0ff"
          emissiveIntensity={0.8}
          metalness={0.9}
        />
      </mesh>

      {/* 왼쪽 팔 */}
      <mesh position={[-0.5, 1.2, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.8, 4, 8]} />
        <meshStandardMaterial
          color="#FF6B9D"
          metalness={0.2}
          roughness={0.6}
        />
      </mesh>

      {/* 오른쪽 팔 */}
      <mesh position={[0.5, 1.2, 0]} castShadow>
        <capsuleGeometry args={[0.12, 0.8, 4, 8]} />
        <meshStandardMaterial
          color="#FF6B9D"
          metalness={0.2}
          roughness={0.6}
        />
      </mesh>

      {/* 왼쪽 다리 */}
      <mesh position={[-0.2, 0.3, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.6, 4, 8]} />
        <meshStandardMaterial
          color="#FF6B9D"
          metalness={0.2}
          roughness={0.6}
        />
      </mesh>

      {/* 오른쪽 다리 */}
      <mesh position={[0.2, 0.3, 0]} castShadow>
        <capsuleGeometry args={[0.15, 0.6, 4, 8]} />
        <meshStandardMaterial
          color="#FF6B9D"
          metalness={0.2}
          roughness={0.6}
        />
      </mesh>

      {/* 아바타 주변 빛 */}
      <pointLight position={[0, 1.6, 0]} intensity={0.5} color="#FF6B9D" distance={3} />
    </group>
  );
}
