# 3D 갤러리 구현 실전 가이드

## 📦 필요한 패키지 설치

```bash
pnpm add three @react-three/fiber @react-three/drei @react-three/postprocessing
pnpm add zustand # 상태 관리
pnpm add gsap # 애니메이션 라이브러리
```

---

## 🏗️ 프로젝트 구조

```
client/src/
├── components/
│   ├── 3D/
│   │   ├── GalleryScene.tsx          # 메인 3D 씬
│   │   ├── Avatar.tsx                # 아바타 모델 & 컨트롤
│   │   ├── Room.tsx                  # 방 구조 (벽, 바닥, 천장)
│   │   ├── Artwork.tsx               # 작품 디스플레이
│   │   ├── ParticleSystem.tsx        # 파티클 이펙트
│   │   ├── Portal.tsx                # 포탈 효과
│   │   ├── Lighting.tsx              # 조명 시스템
│   │   ├── Environment.tsx           # 환경 설정
│   │   └── InteractionManager.tsx    # 상호작용 관리
│   └── UI/
│       ├── GalleryHUD.tsx            # HUD (정보 표시)
│       ├── ArtworkInfo.tsx           # 작품 정보 패널
│       └── LoadingScreen.tsx         # 로딩 화면
├── hooks/
│   ├── useGalleryScene.ts            # 씬 관리
│   ├── useAvatarControl.ts           # 아바타 컨트롤
│   ├── useInteraction.ts             # 상호작용 감지
│   └── useParticles.ts               # 파티클 관리
├── stores/
│   ├── galleryStore.ts               # 갤러리 상태
│   ├── avatarStore.ts                # 아바타 상태
│   └── uiStore.ts                    # UI 상태
├── utils/
│   ├── threeUtils.ts                 # Three.js 유틸리티
│   ├── particleUtils.ts              # 파티클 유틸리티
│   └── animationUtils.ts             # 애니메이션 유틸리티
└── pages/
    └── Gallery.tsx                   # 갤러리 페이지
```

---

## 🎬 Step 1: 기본 3D 씬 설정

### GalleryScene.tsx

```typescript
import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerspectiveCamera, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

interface GallerySceneProps {
  galleryData: Gallery;
  onReady?: () => void;
}

export default function GalleryScene({ galleryData, onReady }: GallerySceneProps) {
  return (
    <div className="w-full h-screen">
      <Canvas
        camera={{ position: [0, 1.6, 5], fov: 75 }}
        gl={{ antialias: true, pixelRatio: window.devicePixelRatio }}
        onCreated={() => onReady?.()}
      >
        {/* 카메라 */}
        <PerspectiveCamera makeDefault position={[0, 1.6, 5]} fov={75} />

        {/* 조명 */}
        <Lighting theme={galleryData.theme} />

        {/* 환경 */}
        <Environment theme={galleryData.theme} />

        {/* 방 구조 */}
        <Room theme={galleryData.theme} />

        {/* 작품 */}
        {galleryData.artworks.map((artwork) => (
          <Artwork key={artwork.id} artwork={artwork} />
        ))}

        {/* 파티클 */}
        <ParticleSystem theme={galleryData.theme} />

        {/* 포탈 */}
        {galleryData.portals.map((portal) => (
          <Portal key={portal.id} portal={portal} />
        ))}

        {/* 아바타 */}
        <Avatar />

        {/* 상호작용 관리 */}
        <InteractionManager />
      </Canvas>
    </div>
  );
}

// 조명 컴포넌트
function Lighting({ theme }: { theme: ThemeData }) {
  return (
    <>
      {/* 주 광원 */}
      <directionalLight
        position={[5, 10, 5]}
        intensity={theme.lighting.intensity}
        color={theme.lighting.mainColor}
        castShadow
      />

      {/* 보조 광원 */}
      <pointLight
        position={[-5, 5, 5]}
        intensity={0.5}
        color="#00FFFF"
      />

      {/* 환경광 */}
      <ambientLight intensity={theme.lighting.ambientIntensity} />
    </>
  );
}

// 환경 컴포넌트
function Environment({ theme }: { theme: ThemeData }) {
  return (
    <>
      {/* 안개 */}
      <fog
        attach="fog"
        args={[theme.atmosphere.fogColor, theme.atmosphere.fogNear, theme.atmosphere.fogFar]}
      />

      {/* 배경 색상 */}
      <color attach="background" args={[theme.colors.walls[0]]} />
    </>
  );
}
```

---

## 🏠 Step 2: 방 구조 구현

### Room.tsx

```typescript
import React from 'react';
import * as THREE from 'three';

interface RoomProps {
  theme: ThemeData;
  width?: number;
  height?: number;
  depth?: number;
}

export default function Room({
  theme,
  width = 10,
  height = 8,
  depth = 10,
}: RoomProps) {
  // 벽 재질
  const wallMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.walls[0],
    roughness: 0.7,
    metalness: 0.1,
  });

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.floor,
    roughness: 0.8,
    metalness: 0,
  });

  const ceilingMaterial = new THREE.MeshStandardMaterial({
    color: theme.colors.ceiling,
    roughness: 0.9,
    metalness: 0,
  });

  return (
    <group>
      {/* 바닥 */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <primitive object={floorMaterial} attach="material" />
      </mesh>

      {/* 천장 */}
      <mesh position={[0, height, 0]} receiveShadow>
        <planeGeometry args={[width, depth]} />
        <primitive object={ceilingMaterial} attach="material" />
      </mesh>

      {/* 앞 벽 */}
      <mesh position={[0, height / 2, -depth / 2]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* 뒤 벽 */}
      <mesh position={[0, height / 2, depth / 2]} receiveShadow>
        <planeGeometry args={[width, height]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* 왼쪽 벽 */}
      <mesh position={[-width / 2, height / 2, 0]} receiveShadow>
        <planeGeometry args={[depth, height]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>

      {/* 오른쪽 벽 */}
      <mesh position={[width / 2, height / 2, 0]} receiveShadow>
        <planeGeometry args={[depth, height]} />
        <primitive object={wallMaterial} attach="material" />
      </mesh>
    </group>
  );
}
```

---

## 🖼️ Step 3: 작품 배치

### Artwork.tsx

```typescript
import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';

interface ArtworkProps {
  artwork: Artwork;
}

export default function Artwork({ artwork }: ArtworkProps) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [isHovered, setIsHovered] = useState(false);
  const texture = useTexture(artwork.imageUrl);

  // 클릭 이벤트
  const handleClick = () => {
    console.log('Artwork clicked:', artwork.id);
    // 정보 패널 표시 등의 로직
  };

  // 호버 애니메이션
  useFrame(() => {
    if (meshRef.current) {
      if (isHovered) {
        // 호버 시 약간 확대
        gsap.to(meshRef.current.scale, {
          x: 1.05,
          y: 1.05,
          z: 1.05,
          duration: 0.3,
        });
      } else {
        gsap.to(meshRef.current.scale, {
          x: 1,
          y: 1,
          z: 1,
          duration: 0.3,
        });
      }
    }
  });

  return (
    <group position={artwork.position} rotation={artwork.rotation}>
      {/* 프레임 */}
      <mesh>
        <boxGeometry args={[artwork.scale[0] + 0.2, artwork.scale[1] + 0.2, 0.1]} />
        <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
      </mesh>

      {/* 작품 이미지 */}
      <mesh
        ref={meshRef}
        position={[0, 0, 0.05]}
        onClick={handleClick}
        onPointerEnter={() => setIsHovered(true)}
        onPointerLeave={() => setIsHovered(false)}
      >
        <planeGeometry args={artwork.scale} />
        <meshStandardMaterial map={texture} />
      </mesh>

      {/* 조명 */}
      <pointLight position={[0, 0, 2]} intensity={1} color="#00FFFF" />
    </group>
  );
}
```

---

## ✨ Step 4: 파티클 시스템

### ParticleSystem.tsx

```typescript
import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface ParticleSystemProps {
  theme: ThemeData;
}

export default function ParticleSystem({ theme }: ParticleSystemProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 300;

  // 파티클 생성
  const particles = useMemo(() => {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      // 위치
      positions[i] = (Math.random() - 0.5) * 20;
      positions[i + 1] = Math.random() * 10;
      positions[i + 2] = (Math.random() - 0.5) * 20;

      // 속도
      velocities[i] = (Math.random() - 0.5) * 0.1;
      velocities[i + 1] = -Math.random() * 0.05;
      velocities[i + 2] = (Math.random() - 0.5) * 0.1;
    }

    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

    return { geometry, positions, velocities };
  }, []);

  // 파티클 애니메이션
  useFrame(() => {
    if (!particlesRef.current) return;

    const positions = particles.geometry.attributes.position.array as Float32Array;
    const velocities = particles.geometry.attributes.velocity.array as Float32Array;

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] += velocities[i];
      positions[i + 1] += velocities[i + 1];
      positions[i + 2] += velocities[i + 2];

      // 경계 밖으로 나가면 리셋
      if (positions[i + 1] < 0) {
        positions[i] = (Math.random() - 0.5) * 20;
        positions[i + 1] = 10;
        positions[i + 2] = (Math.random() - 0.5) * 20;
      }
    }

    particles.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={particlesRef}>
      <primitive object={particles.geometry} attach="geometry" />
      <pointsMaterial
        size={0.1}
        color={theme.particles.color}
        transparent
        opacity={0.6}
      />
    </points>
  );
}
```

---

## 🎮 Step 5: 아바타 컨트롤

### Avatar.tsx

```typescript
import React, { useRef, useEffect, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export default function Avatar() {
  const groupRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const [keys, setKeys] = useState<Record<string, boolean>>({});

  const speed = 0.1;
  const direction = new THREE.Vector3();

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

  // 아바타 이동
  useFrame(() => {
    if (!groupRef.current) return;

    direction.set(0, 0, 0);

    // WASD 컨트롤
    if (keys['w']) direction.z -= speed;
    if (keys['s']) direction.z += speed;
    if (keys['a']) direction.x -= speed;
    if (keys['d']) direction.x += speed;

    // 카메라 방향 기준으로 이동
    const cameraDirection = new THREE.Vector3();
    camera.getWorldDirection(cameraDirection);
    cameraDirection.y = 0;
    cameraDirection.normalize();

    const right = new THREE.Vector3();
    right.crossVectors(camera.up, cameraDirection).normalize();

    const moveDirection = new THREE.Vector3();
    moveDirection.addScaledVector(cameraDirection, direction.z);
    moveDirection.addScaledVector(right, direction.x);

    groupRef.current.position.add(moveDirection);

    // 카메라 따라가기
    camera.position.copy(groupRef.current.position);
    camera.position.y += 1.6; // 눈 높이
  });

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 아바타 바디 (간단한 캡슐 형태) */}
      <mesh position={[0, 0, 0]}>
        <capsuleGeometry args={[0.3, 1.6, 4, 8]} />
        <meshStandardMaterial color="#FF6B9D" />
      </mesh>

      {/* 아바타 머리 */}
      <mesh position={[0, 1, 0]}>
        <sphereGeometry args={[0.3, 8, 8]} />
        <meshStandardMaterial color="#FFB6C1" />
      </mesh>
    </group>
  );
}
```

---

## 🌀 Step 6: 포탈 효과

### Portal.tsx

```typescript
import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PortalProps {
  portal: Portal;
}

export default function Portal({ portal }: PortalProps) {
  const torusRef = useRef<THREE.Mesh>(null);

  // 포탈 회전 애니메이션
  useFrame(({ clock }) => {
    if (torusRef.current) {
      torusRef.current.rotation.y = clock.elapsedTime * 0.5;
      torusRef.current.rotation.x = Math.sin(clock.elapsedTime * 0.3) * 0.3;
    }
  });

  return (
    <group position={portal.position}>
      {/* 포탈 링 */}
      <mesh ref={torusRef}>
        <torusGeometry args={[1, 0.3, 16, 100]} />
        <meshStandardMaterial
          color="#00FFFF"
          emissive="#00FFFF"
          emissiveIntensity={0.5}
        />
      </mesh>

      {/* 포탈 중심 (쉐이더) */}
      <mesh>
        <planeGeometry args={[1.8, 1.8]} />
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
              
              float color = sin(dist * 10.0 - time) * 0.5 + 0.5;
              gl_FragColor = vec4(vec3(color), 1.0);
            }
          `}
        />
      </mesh>

      {/* 포탈 조명 */}
      <pointLight position={[0, 0, 0.5]} intensity={2} color="#00FFFF" />
    </group>
  );
}
```

---

## 🎯 Step 7: 상호작용 관리

### InteractionManager.tsx

```typescript
import React, { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

export default function InteractionManager() {
  const { camera, scene, raycaster, mouse } = useThree();
  const hoveredObject = useRef<THREE.Object3D | null>(null);

  useEffect(() => {
    const handleMouseMove = (event: MouseEvent) => {
      // 마우스 좌표를 정규화된 장치 좌표로 변환
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      // 레이캐스팅
      raycaster.setFromCamera(mouse, camera);

      // 모든 오브젝트와의 교점 확인
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        const object = intersects[0].object;
        if (hoveredObject.current !== object) {
          hoveredObject.current = object;
          // 호버 이벤트 발생
          console.log('Hovered:', object);
        }
      } else {
        hoveredObject.current = null;
      }
    };

    const handleClick = (event: MouseEvent) => {
      mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(scene.children, true);

      if (intersects.length > 0) {
        const object = intersects[0].object;
        // 클릭 이벤트 발생
        console.log('Clicked:', object);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('click', handleClick);
    };
  }, [camera, scene, raycaster, mouse]);

  return null;
}
```

---

## 🎨 Step 8: 상태 관리 (Zustand)

### stores/galleryStore.ts

```typescript
import { create } from 'zustand';

interface GalleryState {
  currentGallery: Gallery | null;
  selectedArtwork: Artwork | null;
  isLoading: boolean;
  
  setCurrentGallery: (gallery: Gallery) => void;
  setSelectedArtwork: (artwork: Artwork | null) => void;
  setIsLoading: (loading: boolean) => void;
}

export const useGalleryStore = create<GalleryState>((set) => ({
  currentGallery: null,
  selectedArtwork: null,
  isLoading: false,
  
  setCurrentGallery: (gallery) => set({ currentGallery: gallery }),
  setSelectedArtwork: (artwork) => set({ selectedArtwork: artwork }),
  setIsLoading: (loading) => set({ isLoading: loading }),
}));
```

---

## 📱 모바일 최적화

```typescript
// 디바이스 감지
const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);

// 성능 설정 조절
const config = isMobile ? {
  particleCount: 100,
  maxPolyCount: 5000,
  enableBloom: false,
  shadowMapSize: 512,
} : {
  particleCount: 500,
  maxPolyCount: 50000,
  enableBloom: true,
  shadowMapSize: 2048,
};
```

---

## 🚀 다음 단계

1. 위 코드들을 `client/src/components/3D/` 디렉토리에 저장
2. `Gallery.tsx` 페이지에서 `GalleryScene` 컴포넌트 사용
3. 데이터베이스에서 갤러리 데이터 로드
4. 테스트 및 성능 최적화

이 구조로 **완전히 기능하는 3D 갤러리**를 만들 수 있습니다! 🎨✨

