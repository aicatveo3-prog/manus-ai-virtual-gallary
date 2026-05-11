import React, { useRef } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PortalProps {
  position: [number, number, number];
  colors?: string[];
}

const fallbackPortalColors = ['#00e7ff', '#ff5ec4', '#b76cff', '#ffe08a'];

export default function Portal({ position, colors = fallbackPortalColors }: PortalProps) {
  const torusRef = useRef<THREE.Mesh>(null);
  const planeRef = useRef<THREE.Mesh>(null);
  const primary = colors[0] ?? fallbackPortalColors[0];
  const secondary = colors[1] ?? fallbackPortalColors[1];
  const tertiary = colors[2] ?? fallbackPortalColors[2];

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
        <meshStandardMaterial color={primary} emissive={primary} emissiveIntensity={1.25} metalness={0.7} roughness={0.08} />
      </mesh>

      <mesh ref={planeRef} position={[0, 0, 0.04]} onClick={enterPortal}>
        <circleGeometry args={[1.06, 96]} />
        <shaderMaterial
          uniforms={{
            time: { value: 0 },
            colorA: { value: new THREE.Color(primary) },
            colorB: { value: new THREE.Color(secondary) },
            colorC: { value: new THREE.Color(tertiary) },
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
            uniform vec3 colorA;
            uniform vec3 colorB;
            uniform vec3 colorC;
            varying vec2 vUv;
            void main() {
              vec2 center = vec2(0.5);
              float dist = distance(vUv, center);
              float angle = atan(vUv.y - center.y, vUv.x - center.x);
              float spiral = sin(dist * 22.0 - time * 2.8 + angle * 5.0) * 0.5 + 0.5;
              float waves = sin((vUv.x + vUv.y) * 18.0 + time * 1.8) * 0.5 + 0.5;
              vec3 color = mix(mix(colorA, colorB, sin(angle + time) * 0.5 + 0.5), colorC, waves * 0.35);
              float alpha = smoothstep(0.52, 0.04, dist) * (0.38 + spiral * 0.55);
              gl_FragColor = vec4(color, alpha);
            }
          `}
          transparent
          depthWrite={false}
        />
      </mesh>

      <pointLight position={[0, 0, 0.5]} intensity={2.8} color={primary} distance={7} />
      <pointLight position={[0, 0, -0.5]} intensity={2.1} color={secondary} distance={6} />
      <PortalParticles colors={colors} />
    </group>
  );
}

function PortalParticles({ colors = fallbackPortalColors }: { colors?: string[] }) {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 72;

  const particles = useRef({
    geometry: new THREE.BufferGeometry(),
    positions: new Float32Array(particleCount * 3),
    colors: new Float32Array(particleCount * 3),
  }).current;

  React.useMemo(() => {
    const palette = colors.length ? colors : fallbackPortalColors;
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
  }, [particles, colors]);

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
