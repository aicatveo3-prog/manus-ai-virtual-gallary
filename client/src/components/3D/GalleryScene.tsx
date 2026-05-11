import React, { useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import Room from './Room';
import { resolveArtworkParticleOrigin } from './artworkFrameAnchors';
import Avatar from './Avatar';
import ParticleSystem from './ParticleSystem';
import Portal from './Portal';
import Lighting from './Lighting';
import InteractionManager from './InteractionManager';

interface ThemePreset {
  dominantColors?: string[];
  lightingConfig?: {
    type?: 'ambient' | 'rim' | 'spot' | 'mixed' | string;
    intensity?: number;
    spread?: number;
  };
  particleConfig?: {
    speed?: number;
    spread?: number;
    density?: number;
  };
}

interface GallerySceneProps {
  onReady?: () => void;
  themePreset?: ThemePreset;
  selectedArtworkId?: string | null;
  uploadedArtworkActive?: boolean;
}

function isWebGLAvailable() {
  if (typeof window === 'undefined') return false;

  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    return Boolean(context);
  } catch {
    return false;
  }
}

function SceneContent({ themePreset, selectedArtworkId, uploadedArtworkActive }: Pick<GallerySceneProps, 'themePreset' | 'selectedArtworkId' | 'uploadedArtworkActive'>) {
  const { scene, gl } = useThree();
  const colors = themePreset?.dominantColors?.length ? themePreset.dominantColors : ["#00e7ff", "#b76cff", "#f7c7ff"];
  const backgroundColor = useMemo(() => new THREE.Color(colors[2] ?? colors[0]).lerp(new THREE.Color("#02030d"), 0.76), [colors]);
  const fogColor = useMemo(() => new THREE.Color(colors[1] ?? colors[0]).lerp(new THREE.Color("#050617"), 0.62), [colors]);
  const artworkParticleOrigin = useMemo(
    () => resolveArtworkParticleOrigin({ selectedArtworkId, uploadedArtworkActive }),
    [selectedArtworkId, uploadedArtworkActive],
  );

  useEffect(() => {
    scene.background = backgroundColor;
    scene.fog = new THREE.FogExp2(fogColor, 0.038);
    gl.shadowMap.enabled = true;
    gl.shadowMap.type = THREE.PCFShadowMap;
    gl.toneMapping = THREE.ACESFilmicToneMapping;
    gl.toneMappingExposure = 1.18;
  }, [scene, gl, backgroundColor, fogColor]);

  return (
    <>
      <color attach="background" args={[backgroundColor.getStyle()]} />
      <Stars radius={70} depth={35} count={1400} factor={3.8} saturation={0.65} fade speed={0.35} />

      <Lighting colors={themePreset?.dominantColors} config={themePreset?.lightingConfig} />

      <Room accentColors={themePreset?.dominantColors} />
      <ParticleSystem colors={themePreset?.dominantColors} config={themePreset?.particleConfig} origin={artworkParticleOrigin} />
      <Portal position={[3.75, 1.75, -4.85]} colors={themePreset?.dominantColors} />
      <Avatar />
      <InteractionManager />
    </>
  );
}

function DreamRoomFallback({ onReady }: GallerySceneProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => onReady?.(), 180);
    return () => window.clearTimeout(timer);
  }, [onReady]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[radial-gradient(circle_at_50%_22%,rgba(189,121,255,0.42),rgba(20,10,52,0.94)_38%,rgba(3,4,18,1)_76%)]">
      <div className="absolute inset-0 opacity-70 [background-image:radial-gradient(circle_at_18%_24%,rgba(76,231,255,.55)_0_1px,transparent_2px),radial-gradient(circle_at_82%_16%,rgba(255,207,246,.55)_0_1px,transparent_2px),radial-gradient(circle_at_64%_72%,rgba(255,230,165,.45)_0_1px,transparent_2px)] [background-size:120px_120px,180px_180px,220px_220px]" />
      <div className="absolute left-1/2 top-[52%] h-[58vh] w-[78vw] max-w-5xl -translate-x-1/2 -translate-y-1/2 rounded-[3.5rem] border border-cyan-100/18 bg-[linear-gradient(180deg,rgba(255,255,255,0.12),rgba(255,255,255,0.035))] shadow-[0_0_120px_rgba(108,92,255,0.42),inset_0_0_80px_rgba(116,220,255,0.10)] backdrop-blur-xl">
        <div className="absolute inset-x-[10%] bottom-[8%] h-[34%] rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(60,235,255,0.22),rgba(174,91,255,0.10)_46%,transparent_72%)] blur-sm" />
        <div className="absolute left-[12%] top-[16%] h-24 w-24 rounded-full border border-cyan-100/25 bg-cyan-200/10 shadow-[0_0_55px_rgba(56,232,255,0.38)]" />
        <div className="absolute right-[13%] top-[12%] h-40 w-40 rounded-full bg-[radial-gradient(circle_at_38%_32%,#fff6d8,#ff9ae8_42%,#7a58ff_74%,transparent_76%)] opacity-85 blur-[1px]" />
        <div className="absolute left-1/2 top-[42%] h-52 w-52 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff7dc,#ffc1ef_35%,#9272ff_68%,#241050_100%)] shadow-[0_0_90px_rgba(255,138,232,0.45)]" />
        <div className="absolute left-[18%] bottom-[23%] h-16 w-[42%] rotate-[-7deg] rounded-full bg-[linear-gradient(90deg,rgba(64,236,255,0.82),rgba(247,128,255,0.58),rgba(255,218,143,0.30))] blur-md" />
        <div className="absolute right-[18%] bottom-[22%] h-28 w-20 rounded-t-full border border-fuchsia-100/30 bg-fuchsia-300/10 shadow-[0_0_60px_rgba(247,128,255,0.42)]" />
        <div className="absolute bottom-[18%] left-1/2 h-16 w-10 -translate-x-1/2 rounded-full bg-[#ff9fcf] shadow-[0_0_34px_rgba(255,159,207,0.55)] before:absolute before:left-1/2 before:top-[-1.15rem] before:h-8 before:w-8 before:-translate-x-1/2 before:rounded-full before:bg-[#ffe7f6]" />
      </div>
      <div className="absolute left-1/2 top-[18%] w-[min(86vw,760px)] -translate-x-1/2 text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.42em] text-cyan-100/80">Fallback Preview</p>
        <h2 className="mt-3 text-3xl font-black leading-tight text-white drop-shadow-[0_0_28px_rgba(0,231,255,0.55)] sm:text-5xl">방 안에 열린 작은 우주</h2>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-white/62 sm:text-base">이 기기에서는 WebGL을 사용할 수 없어 미리보기 장면으로 표시합니다. 실제 WebGL 지원 브라우저에서는 아바타 이동과 3D 상호작용이 활성화됩니다.</p>
      </div>
    </div>
  );
}

export default function GalleryScene({ onReady, themePreset, selectedArtworkId, uploadedArtworkActive }: GallerySceneProps) {
  const [webglReady, setWebglReady] = useState<boolean | null>(null);
  const dpr = useMemo<[number, number]>(() => [1, Math.min(typeof window !== 'undefined' ? window.devicePixelRatio : 1, 1.7)], []);

  useEffect(() => {
    setWebglReady(isWebGLAvailable());
  }, []);

  if (webglReady === false) {
    return <DreamRoomFallback onReady={onReady} />;
  }

  return (
    <div className="h-full w-full bg-[radial-gradient(circle_at_50%_15%,rgba(142,78,255,0.36),rgba(7,7,24,1)_58%,rgba(2,3,12,1)_100%)]">
      {webglReady === true && (
        <Canvas
          shadows
          camera={{ position: [0, 3.4, 8.6], fov: 52, near: 0.1, far: 140 }}
          gl={{
            antialias: true,
            alpha: false,
            powerPreference: 'high-performance',
          }}
          dpr={dpr}
          onCreated={() => onReady?.()}
          fallback={<DreamRoomFallback onReady={onReady} />}
        >
          <SceneContent themePreset={themePreset} selectedArtworkId={selectedArtworkId} uploadedArtworkActive={uploadedArtworkActive} />
        </Canvas>
      )}
    </div>
  );
}
