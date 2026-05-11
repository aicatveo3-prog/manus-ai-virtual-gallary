import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export default function ParticleSystem() {
  const pointsRef = useRef<THREE.Points>(null);
  const particleCount = 300;

  // 파티클 생성
  const particles = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    // 파티클 색상 팔레트
    const colorPalette = [
      [0, 240, 255],    // 시안
      [255, 0, 110],    // 핑크
      [181, 55, 242],   // 자주색
      [255, 214, 10],   // 금색
    ];

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // 위치 (방 전체에 분산)
      positions[i3] = (Math.random() - 0.5) * 20;
      positions[i3 + 1] = Math.random() * 10;
      positions[i3 + 2] = (Math.random() - 0.5) * 20;

      // 속도 (천천히 떠다니는 효과)
      velocities[i3] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.02;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.02;

      // 색상
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i3] = color[0] / 255;
      colors[i3 + 1] = color[1] / 255;
      colors[i3 + 2] = color[2] / 255;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    return { geometry, positions, velocities };
  }, []);

  // 파티클 애니메이션
  useFrame(({ clock }) => {
    if (!pointsRef.current) return;

    const positions = particles.geometry.attributes.position.array as Float32Array;
    const velocities = particles.geometry.attributes.velocity.array as Float32Array;
    const time = clock.elapsedTime;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // 위치 업데이트
      positions[i3] += velocities[i3];
      positions[i3 + 1] += velocities[i3 + 1];
      positions[i3 + 2] += velocities[i3 + 2];

      // 사인파 움직임 추가 (더 자연스러운 떠다니는 효과)
      positions[i3] += Math.sin(time + i) * 0.001;
      positions[i3 + 1] += Math.cos(time + i) * 0.001;
      positions[i3 + 2] += Math.sin(time + i * 0.5) * 0.001;

      // 경계 밖으로 나가면 리셋
      if (positions[i3 + 1] < -2 || positions[i3 + 1] > 12) {
        positions[i3] = (Math.random() - 0.5) * 20;
        positions[i3 + 1] = Math.random() * 10;
        positions[i3 + 2] = (Math.random() - 0.5) * 20;
      }

      if (Math.abs(positions[i3]) > 12) {
        positions[i3] = (Math.random() - 0.5) * 20;
      }

      if (Math.abs(positions[i3 + 2]) > 12) {
        positions[i3 + 2] = (Math.random() - 0.5) * 20;
      }
    }

    particles.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <primitive object={particles.geometry} attach="geometry" />
      <pointsMaterial
        size={0.08}
        sizeAttenuation={true}
        transparent
        opacity={0.7}
        vertexColors
      />
    </points>
  );
}
