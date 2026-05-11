import React, { Suspense, useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, Environment as DreiEnvironment, Preload } from '@react-three/drei';
import * as THREE from 'three';
import Room from './Room';
import Avatar from './Avatar';
import ParticleSystem from './ParticleSystem';
import Portal from './Portal';
import Lighting from './Lighting';
import InteractionManager from './InteractionManager';

interface GallerySceneProps {
  onReady?: () => void;
}

function SceneContent() {
  const { scene } = useThree();

  useEffect(() => {
    // 배경 색상 설정
    scene.background = new THREE.Color(0x0a0e27);
    scene.fog = new THREE.Fog(0x0a0e27, 50, 150);
  }, [scene]);

  return (
    <>
      {/* 카메라 */}
      <PerspectiveCamera makeDefault position={[0, 1.6, 5]} fov={75} near={0.1} far={1000} />

      {/* 조명 */}
      <Lighting />

      {/* 환경 */}
      <DreiEnvironment preset="night" />

      {/* 방 구조 */}
      <Room />

      {/* 파티클 시스템 */}
      <ParticleSystem />

      {/* 포탈 */}
      <Portal position={[0, 2, -4]} />

      {/* 아바타 */}
      <Avatar />

      {/* 상호작용 관리 */}
      <InteractionManager />

      {/* 프리로드 */}
      <Preload all />
    </>
  );
}

export default function GalleryScene({ onReady }: GallerySceneProps) {
  return (
    <div className="w-full h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <Canvas
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
        }}
        dpr={Math.min(window.devicePixelRatio, 2)}
        onCreated={() => onReady?.()}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  );
}
