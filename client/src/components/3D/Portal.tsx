import React, { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PortalProps {
  position: [number, number, number];
}

export default function Portal({ position }: PortalProps) {
  const torusRef = useRef<THREE.Mesh>(null);
  const planeRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (torusRef.current) {
      torusRef.current.rotation.y = clock.elapsedTime * 0.36;
      torusRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.22;
      const pulse = 1 + Math.sin(clock.elapsedTime * 2.4) * 0.045;
      torusRef.current.scale.setScalar(pulse);
    }

    if (planeRef.current && planeRef.current.material instanceof THREE.ShaderMaterial) {
      planeRef.current.material.uniforms.time.value = clock.elapsedTime;
    }
  });

  const enterPortal = () => {
    window.dispatchEvent(new CustomEvent('dreamscape:portal-enter', { detail: { room: 'Moon Garden' } }));
  };

  return (
    <group position={position} rotation={[0, -0.55, 0]}>
      <Html position={[0, 1.72, 0]} center distanceFactor={9} className="pointer-events-none select-none">
        <div className="rounded-full border border-fuchsia-200/40 bg-black/40 px-3 py-1 text-[11px] font-bold tracking-[0.18em] text-fuchsia-100 shadow-[0_0_24px_rgba(255,94,196,0.45)] backdrop-blur-md">
          NEXT DREAM
        </div>
      </Html>

      <mesh
        ref={torusRef}
        castShadow
        onClick={enterPortal}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'default';
        }}
      >
        <torusGeometry args={[1.12, 0.22, 18, 120]} />
        <meshStandardMaterial color="#00e7ff" emissive="#00e7ff" emissiveIntensity={1.25} metalness={0.7} roughness={0.08} />
      </mesh>

      <mesh ref={planeRef} position={[0, 0, 0.04]} onClick={enterPortal}>
        <circleGeometry args={[1.06, 96]} />
        <shaderMaterial
          uniforms={{ time: { value: 0 } }}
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
              float spiral = sin(dist * 22.0 - time * 2.8 + angle * 5.0) * 0.5 + 0.5;
              float waves = sin((vUv.x + vUv.y) * 18.0 + time * 1.8) * 0.5 + 0.5;
              vec3 cyan = vec3(0.0, 0.91, 1.0);
              vec3 pink = vec3(1.0, 0.24, 0.72);
              vec3 violet = vec3(0.48, 0.28, 1.0);
              vec3 color = mix(mix(cyan, pink, sin(angle + time) * 0.5 + 0.5), violet, waves * 0.35);
              float alpha = smoothstep(0.52, 0.04, dist) * (0.38 + spiral * 0.55);
              gl_FragColor = vec4(color, alpha);
            }
          `}
          transparent
          depthWrite={false}
        />
      </mesh>

      <pointLight position={[0, 0, 0.5]} intensity={2.8} color="#00e7ff" distance={7} />
      <pointLight position={[0, 0, -0.5]} intensity={2.1} color="#ff5ec4" distance={6} />
      <PortalParticles />
    </group>
  );
}

function PortalParticles() {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 72;

  const particles = useRef({
    geometry: new THREE.BufferGeometry(),
    positions: new Float32Array(particleCount * 3),
    colors: new Float32Array(particleCount * 3),
  }).current;

  React.useMemo(() => {
    const palette = ['#00e7ff', '#ff5ec4', '#b76cff', '#ffe08a'];
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const angle = (i / particleCount) * Math.PI * 2;
      const radius = 1.45 + Math.random() * 0.55;
      particles.positions[i3] = Math.cos(angle) * radius;
      particles.positions[i3 + 1] = Math.sin(angle) * radius;
      particles.positions[i3 + 2] = (Math.random() - 0.5) * 0.46;
      const color = new THREE.Color(palette[i % palette.length]);
      particles.colors[i3] = color.r;
      particles.colors[i3 + 1] = color.g;
      particles.colors[i3 + 2] = color.b;
    }
    particles.geometry.setAttribute('position', new THREE.BufferAttribute(particles.positions, 3));
    particles.geometry.setAttribute('color', new THREE.BufferAttribute(particles.colors, 3));
  }, [particles]);

  useFrame(({ clock }) => {
    if (!particlesRef.current) return;
    const positions = particles.positions;
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const angle = (i / particleCount) * Math.PI * 2 + clock.elapsedTime * 0.9;
      const radius = 1.45 + Math.sin(clock.elapsedTime * 1.4 + i) * 0.34;
      positions[i3] = Math.cos(angle) * radius;
      positions[i3 + 1] = Math.sin(angle) * radius;
      positions[i3 + 2] = Math.sin(clock.elapsedTime + i * 0.37) * 0.34;
    }
    particles.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <primitive object={particles.geometry} attach="geometry" />
      <pointsMaterial size={0.08} transparent opacity={0.86} vertexColors sizeAttenuation depthWrite={false} />
    </points>
  );
}
