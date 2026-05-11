import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PortalProps {
  position: [number, number, number];
}

export default function Portal({ position }: PortalProps) {
  const torusRef = useRef<THREE.Mesh>(null);
  const planeRef = useRef<THREE.Mesh>(null);

  // 포탈 회전 및 애니메이션
  useFrame(({ clock }) => {
    if (torusRef.current) {
      torusRef.current.rotation.y = clock.elapsedTime * 0.5;
      torusRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.3;
    }

    if (planeRef.current && planeRef.current.material instanceof THREE.ShaderMaterial) {
      planeRef.current.material.uniforms.time.value = clock.elapsedTime;
    }
  });

  return (
    <group position={position}>
      {/* 포탈 링 */}
      <mesh ref={torusRef} castShadow>
        <torusGeometry args={[1.2, 0.4, 16, 100]} />
        <meshStandardMaterial
          color="#00f0ff"
          emissive="#00f0ff"
          emissiveIntensity={0.8}
          metalness={0.9}
          roughness={0.1}
        />
      </mesh>

      {/* 포탈 중심 (쉐이더 기반) */}
      <mesh ref={planeRef} position={[0, 0, 0.05]}>
        <planeGeometry args={[2, 2]} />
        <shaderMaterial
          uniforms={{
            time: { value: 0 },
          }}
          vertexShader={`
            varying vec2 vUv;
            void main() {
              vUv = uv;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `}
          fragmentShader={`
            uniform float time;
            varying vec2 vUv;
            
            void main() {
              vec2 center = vec2(0.5);
              float dist = distance(vUv, center);
              float angle = atan(vUv.y - center.y, vUv.x - center.x);
              
              // 소용돌이 효과
              float spiral = sin(dist * 15.0 - time * 2.0 + angle * 3.0) * 0.5 + 0.5;
              float ring = sin(dist * 20.0 - time) * 0.5 + 0.5;
              
              // 색상 그라디언트
              vec3 color = mix(
                vec3(0.0, 1.0, 1.0),  // 시안
                vec3(1.0, 0.0, 0.5),  // 핑크
                sin(angle + time) * 0.5 + 0.5
              );
              
              // 중심에서 멀어질수록 투명
              float alpha = (1.0 - dist) * (spiral + ring) * 0.8;
              
              gl_FragColor = vec4(color, alpha);
            }
          `}
          transparent
        />
      </mesh>

      {/* 포탈 조명 */}
      <pointLight position={[0, 0, 0.5]} intensity={2} color="#00f0ff" distance={5} />
      <pointLight position={[0, 0, -0.5]} intensity={1.5} color="#ff006e" distance={4} />

      {/* 포탈 주변 파티클 */}
      <PortalParticles />
    </group>
  );
}

// 포탈 주변 파티클
function PortalParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 50;

  const particles = useRef({
    geometry: new THREE.BufferGeometry(),
    positions: new Float32Array(particleCount * 3),
    velocities: new Float32Array(particleCount * 3),
  }).current;

  // 파티클 초기화
  React.useMemo(() => {
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 1.5;

      particles.positions[i3] = Math.cos(angle) * radius;
      particles.positions[i3 + 1] = Math.sin(angle) * radius;
      particles.positions[i3 + 2] = (Math.random() - 0.5) * 0.5;

      particles.velocities[i3] = Math.cos(angle) * 0.02;
      particles.velocities[i3 + 1] = Math.sin(angle) * 0.02;
      particles.velocities[i3 + 2] = (Math.random() - 0.5) * 0.01;
    }

    particles.geometry.setAttribute('position', new THREE.BufferAttribute(particles.positions, 3));
    particles.geometry.setAttribute('velocity', new THREE.BufferAttribute(particles.velocities, 3));
  }, []);

  // 파티클 애니메이션
  useFrame(({ clock }) => {
    if (!particlesRef.current) return;

    const time = clock.elapsedTime;
    const positions = particles.positions;
    const velocities = particles.velocities;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // 원형 궤도 운동
      const angle = (i / particleCount) * Math.PI * 2 + time;
      const radius = 1.5 + Math.sin(time + i) * 0.3;

      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = Math.sin(angle) * radius;
      positions[i3 + 2] = Math.sin(time + i * 0.5) * 0.3;
    }

    particles.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <primitive object={particles.geometry} attach="geometry" />
      <pointsMaterial
        size={0.1}
        color="#00f0ff"
        transparent
        opacity={0.8}
        sizeAttenuation={true}
      />
    </points>
  );
}
