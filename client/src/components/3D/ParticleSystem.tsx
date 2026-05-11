import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export interface ParticleConfig {
  speed?: number;
  spread?: number;
  density?: number;
}

interface ParticleSystemProps {
  colors?: string[];
  config?: ParticleConfig;
  origin?: [number, number, number];
}

function toRgb(color: string) {
  const parsed = new THREE.Color(color);
  return [parsed.r, parsed.g, parsed.b] as const;
}

function clamp(value: number | undefined, min: number, max: number, fallback: number) {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export default function ParticleSystem({
  colors = ['#00f0ff', '#ff006e', '#b537f2', '#ffd60a'],
  config,
  origin = [-2.7, 2.15, -4.35],
}: ParticleSystemProps) {
  const pointsRef = useRef<THREE.Points>(null);
  const speed = clamp(config?.speed, 0.2, 1.8, 0.9);
  const spread = clamp(config?.spread, 0.4, 1.8, 1.05);
  const density = clamp(config?.density, 0.5, 1.5, 1);
  const particleCount = Math.round(360 * density);
  const paletteKey = colors.join('|');
  const originKey = origin.join('|');

  const particles = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);
    const colorPalette = colors.length > 0 ? colors.map(toRgb) : ['#00f0ff', '#ff006e', '#b537f2', '#ffd60a'].map(toRgb);

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      const streamRatio = i / particleCount;
      const ribbonOffset = Math.sin(streamRatio * Math.PI * 5) * 0.42 * spread;

      positions[i3] = origin[0] + ribbonOffset + (Math.random() - 0.5) * 1.25 * spread;
      positions[i3 + 1] = origin[1] + (Math.random() - 0.5) * 1.15 * spread - streamRatio * 0.85;
      positions[i3 + 2] = origin[2] + Math.random() * 3.6 * spread;

      velocities[i3] = (0.006 + Math.random() * 0.012) * speed;
      velocities[i3 + 1] = (-0.006 + Math.random() * 0.012) * speed;
      velocities[i3 + 2] = (0.014 + Math.random() * 0.025) * speed;

      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      particleColors[i3] = color[0];
      particleColors[i3 + 1] = color[1];
      particleColors[i3 + 2] = color[2];
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    return { geometry };
  }, [paletteKey, originKey, particleCount, speed, spread]);

  useFrame(({ clock }) => {
    if (!pointsRef.current) return;

    const positions = particles.geometry.attributes.position.array as Float32Array;
    const velocities = particles.geometry.attributes.velocity.array as Float32Array;
    const time = clock.elapsedTime;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      positions[i3] += velocities[i3] + Math.sin(time * 1.4 + i) * 0.0012 * spread;
      positions[i3 + 1] += velocities[i3 + 1] + Math.cos(time + i) * 0.001 * spread;
      positions[i3 + 2] += velocities[i3 + 2];

      const tooFarFromArtwork = positions[i3 + 2] > origin[2] + 5.8 * spread || positions[i3 + 1] < origin[1] - 2.2 * spread || positions[i3] > origin[0] + 3.2 * spread;

      if (tooFarFromArtwork) {
        const streamRatio = Math.random();
        positions[i3] = origin[0] + (Math.random() - 0.5) * 1.15 * spread;
        positions[i3 + 1] = origin[1] + (Math.random() - 0.5) * 0.8 * spread - streamRatio * 0.75;
        positions[i3 + 2] = origin[2] + Math.random() * 0.45 * spread;
      }
    }

    particles.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <primitive object={particles.geometry} attach="geometry" />
      <pointsMaterial
        size={0.085 * Math.max(0.8, spread)}
        sizeAttenuation={true}
        transparent
        opacity={0.78}
        vertexColors
        depthWrite={false}
      />
    </points>
  );
}
