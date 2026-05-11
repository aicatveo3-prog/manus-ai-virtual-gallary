# DreamScape 3D 갤러리 공간 설계 문서

## 📌 핵심 개념

당신의 갤러리 공간은 **"방 안에 세계가 있는" 구조**입니다:

```
사용자 시점
    ↓
갤러리 방 (외부 공간)
    ↓
방 안의 3D 세계 (내부 공간)
    ↓
상호작용 가능한 오브젝트들
    ↓
다른 공간으로의 포탈/진입점
```

---

## 🎯 기술 아키텍처

### 1. 렌더링 엔진 스택

```
React Three Fiber (R3F)
    ↓
Three.js 코어
    ↓
WebGL 렌더러
    ↓
GPU 가속 (파티클, 쉐이더)
```

**선택 이유:**
- React와 완벽 호환 (선언적 컴포넌트 기반)
- 성능 최적화 (인스턴싱, LOD, 메모리 관리)
- 모바일 지원 (터치 컨트롤, 성능 조절)

### 2. 갤러리 공간 구조

```
GalleryScene (루트)
├── Environment (환경)
│   ├── Lighting (조명)
│   │   ├── 주 광원 (Directional Light)
│   │   ├── 보조 광원 (Point Lights)
│   │   └── 환경광 (Ambient Light)
│   ├── Background (배경)
│   │   ├── 스카이박스 또는 색상
│   │   └── 성운/별 파티클
│   └── Atmosphere (분위기)
│       ├── 안개 (Fog)
│       ├── 포스트프로세싱 (Bloom, Tone Mapping)
│       └── 파티클 이펙트
├── Room (방 구조)
│   ├── Walls (벽)
│   │   ├── 메인 벽 (작품 디스플레이)
│   │   ├── 측벽 (장식/추가 작품)
│   │   └── 후벽 (배경)
│   ├── Floor (바닥)
│   │   └── 텍스처/머티리얼
│   ├── Ceiling (천장)
│   │   └── 조명/장식
│   └── Props (소품)
│       ├── 벤치/의자
│       ├── 조각상
│       ├── 식물
│       └── 기타 장식
├── Artworks (작품)
│   ├── DisplayedArtwork (벽에 걸린 작품)
│   │   ├── 프레임
│   │   ├── 이미지 텍스처
│   │   └── 조명
│   ├── FloatingArtwork (떠다니는 작품)
│   │   ├── 파티클 이펙트
│   │   ├── 애니메이션
│   │   └── 상호작용 영역
│   └── InteractiveArtwork (상호작용 작품)
│       ├── 클릭 감지
│       ├── 포탈 효과
│       └── 전환 애니메이션
├── Avatar (아바타)
│   ├── Model (3D 모델)
│   │   ├── 저폴리 휴머노이드
│   │   ├── 색상 커스터마이징
│   │   └── 애니메이션 (걷기, 뛰기, 대기)
│   ├── Controller (컨트롤러)
│   │   ├── WASD 이동
│   │   ├── 마우스/터치 카메라
│   │   └── 점프 (선택사항)
│   └── Camera (카메라)
│       ├── 1인칭 또는 3인칭
│       ├── 부드러운 따라가기
│       └── 충돌 감지
├── Interactions (상호작용)
│   ├── Raycaster (레이캐스팅)
│   │   ├── 마우스 클릭 감지
│   │   └── 터치 감지
│   ├── Portals (포탈)
│   │   ├── 다른 공간으로의 진입점
│   │   ├── 전환 애니메이션
│   │   └── 로딩 상태
│   └── Hotspots (핫스팟)
│       ├── 정보 표시
│       ├── 작품 상세 정보
│       └── 아바타 상호작용
└── UI (UI 오버레이)
    ├── 미니맵 (선택사항)
    ├── 정보 패널
    ├── 상호작용 힌트
    └── 로딩 바
```

---

## 🎨 작품 재해석 전략

### 1단계: 이미지 분석 (LLM 기반)

```typescript
// 업로드된 작품 이미지 분석
const analysis = await analyzeMasterpiece(imageUrl);

// 반환 데이터:
{
  colors: {
    dominant: ["#FF6B9D", "#00FFFF", "#1a1f3a"],
    palette: [...],
    mood: "ethereal" // ethereal, dark, vibrant, calm, chaotic
  },
  style: {
    type: "abstract", // abstract, realistic, surreal, geometric
    complexity: 0.8, // 0-1
    movement: "flowing" // static, flowing, explosive, organic
  },
  atmosphere: {
    temperature: "cool", // warm, cool, neutral
    density: 0.6, // 0-1 (얼마나 밀집되어 있는가)
    depth: 0.7 // 0-1 (깊이감)
  },
  elements: [
    { type: "water", intensity: 0.8 },
    { type: "light", intensity: 0.6 },
    { type: "particles", intensity: 0.9 }
  ]
}
```

### 2단계: 3D 공간 생성

```typescript
// 분석 결과를 기반으로 3D 공간 생성
const galleryTheme = generateThemeFromAnalysis(analysis);

// 생성되는 요소들:
{
  // 조명
  lighting: {
    mainColor: "#00FFFF", // 주요 색상
    intensity: 0.8,
    position: [0, 5, 0],
    ambientIntensity: 0.4
  },
  
  // 벽 색상
  walls: {
    primary: "#1a1f3a",
    secondary: "#2a2f4a",
    accent: "#FF6B9D"
  },
  
  // 파티클 이펙트
  particles: {
    type: "flowing", // flowing, explosive, floating, swirling
    color: "#00FFFF",
    count: 300,
    speed: 0.5,
    size: 0.1
  },
  
  // 배경 요소
  background: {
    type: "nebula", // nebula, stars, abstract, gradient
    colors: ["#667eea", "#764ba2"],
    intensity: 0.5
  },
  
  // 공간 분위기
  atmosphere: {
    fog: { color: "#1a1f3a", near: 5, far: 100 },
    bloom: { strength: 1.2, threshold: 0.8 },
    postProcessing: ["bloom", "tone-mapping"]
  }
}
```

### 3단계: 상호작용 요소 배치

```typescript
// 작품에서 영감을 받은 상호작용 요소들
const interactiveElements = [
  {
    id: "portal-1",
    type: "portal",
    position: [0, 2, -5],
    scale: [2, 3, 0.1],
    effect: "water-ripple", // 물결 효과
    destination: "inner-world-1",
    description: "물의 세계로 진입"
  },
  {
    id: "floating-artwork-1",
    type: "floating-piece",
    position: [3, 2, 0],
    animation: "orbit", // 궤도 운동
    particles: "paint-splash", // 물감 튀기는 효과
    onClick: () => showArtworkDetails()
  },
  {
    id: "interactive-light-1",
    type: "interactive-light",
    position: [-3, 4, 0],
    effect: "pulse", // 맥박 효과
    onHover: () => changeAmbiance()
  }
];
```

---

## 🎮 아바타 탐색 시스템

### 1. 아바타 컨트롤

```typescript
// 키보드 컨트롤
const controls = {
  forward: "W",
  backward: "S",
  left: "A",
  right: "D",
  jump: "Space",
  interact: "E"
};

// 마우스/터치 컨트롤
const cameraControl = {
  mouse: {
    drag: "rotate camera",
    wheel: "zoom"
  },
  touch: {
    singleFinger: "rotate camera",
    twoFinger: "zoom"
  }
};

// 아바타 이동 시스템
class AvatarController {
  position: Vector3; // 현재 위치
  velocity: Vector3; // 속도
  rotation: Euler; // 회전
  
  // 이동 함수
  move(direction: Vector3, speed: number) {
    this.velocity = direction.multiplyScalar(speed);
  }
  
  // 충돌 감지
  checkCollision(newPosition: Vector3): boolean {
    // 벽, 소품 등과의 충돌 확인
  }
  
  // 상호작용 감지
  detectInteraction(): InteractiveElement | null {
    // 근처의 상호작용 가능한 요소 감지
  }
}
```

### 2. 카메라 시스템

```typescript
// 1인칭 시점 (권장)
const firstPersonCamera = {
  position: avatarHead, // 아바타 머리 위치
  lookAt: avatarLookDirection, // 아바타 시선 방향
  fov: 75,
  near: 0.1,
  far: 1000
};

// 또는 3인칭 시점 (선택사항)
const thirdPersonCamera = {
  position: avatarPosition + offset, // 아바타 뒤쪽
  lookAt: avatarPosition,
  distance: 5,
  height: 2,
  smoothness: 0.1 // 부드러운 따라가기
};
```

---

## ✨ 파티클 & 이펙트 시스템

### 1. 작품에서 쏟아지는 효과

```typescript
// 작품 이미지 분석 → 파티클 색상 추출
const particleEffect = {
  type: "paint-splash",
  colors: extractColorsFromArtwork(imageUrl), // 작품의 주요 색상
  emitterPosition: artworkPosition,
  emitterSize: [artworkWidth, artworkHeight],
  
  // 파티클 속성
  particle: {
    size: 0.1,
    lifespan: 3.0, // 3초
    velocity: randomVector3(-2, 2),
    acceleration: [0, -0.5, 0], // 중력
    rotation: randomEuler(),
    opacity: 1.0 → 0.0 // 페이드 아웃
  },
  
  // 이미션 설정
  emission: {
    rate: 50, // 초당 50개
    duration: 2.0, // 2초 동안만 방출
    burstCount: 100 // 초기 버스트
  },
  
  // GPU 쉐이더 기반 최적화
  useShader: true
};
```

### 2. 포탈 효과

```typescript
const portalEffect = {
  type: "wormhole",
  geometry: new TorusGeometry(1, 0.3, 16, 100),
  
  // 회전 애니메이션
  rotation: {
    x: 0,
    y: time * 0.5,
    z: 0
  },
  
  // 쉐이더 기반 시각 효과
  shader: {
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      varying vec2 vUv;
      
      void main() {
        // 소용돌이 효과
        vec2 center = vec2(0.5);
        float dist = distance(vUv, center);
        float angle = atan(vUv.y - center.y, vUv.x - center.x);
        
        float color = sin(dist * 10.0 - time) * 0.5 + 0.5;
        gl_FragColor = vec4(vec3(color), 1.0);
      }
    `
  }
};
```

### 3. 환경 파티클

```typescript
const environmentParticles = {
  // 별 반짝임
  stars: {
    count: 100,
    positions: randomPointsInSphere(50),
    size: 0.1,
    animation: "twinkle"
  },
  
  // 성운 글로우
  nebula: {
    type: "volumetric",
    colors: ["#667eea", "#764ba2"],
    density: 0.3,
    scale: [20, 20, 20]
  },
  
  // 떠다니는 입자
  floatingDust: {
    count: 50,
    animation: "drift",
    speed: 0.1,
    color: "#00FFFF"
  }
};
```

---

## 🌍 다중 공간 시스템

### 1. 공간 전환 메커니즘

```typescript
// 포탈을 통한 공간 전환
class SpaceTransition {
  async enterPortal(portalId: string) {
    // 1. 페이드 아웃 애니메이션
    await fadeOut(0.5);
    
    // 2. 새로운 공간 로드
    const newSpace = await loadSpace(portalId);
    
    // 3. 씬 교체
    scene.clear();
    scene.add(newSpace);
    
    // 4. 아바타 위치 설정
    avatar.position = newSpace.spawnPoint;
    
    // 5. 페이드 인 애니메이션
    await fadeIn(0.5);
  }
  
  async exitPortal() {
    // 역방향 전환
  }
}

// 공간 데이터 구조
interface GallerySpace {
  id: string;
  name: string;
  theme: ThemeData;
  artworks: Artwork[];
  portals: Portal[];
  spawnPoint: Vector3;
  bounds: Box3; // 이동 가능한 영역
}
```

### 2. 중첩 공간 (Nested Worlds)

```typescript
// 방 안의 방 구조
const spaceHierarchy = {
  mainGallery: {
    id: "gallery-main",
    type: "room",
    children: [
      {
        id: "portal-to-dream",
        type: "portal",
        targetSpace: "dream-world"
      }
    ]
  },
  dreamWorld: {
    id: "dream-world",
    type: "abstract-space",
    parent: "gallery-main",
    children: [
      {
        id: "portal-to-memory",
        type: "portal",
        targetSpace: "memory-world"
      }
    ]
  },
  memoryWorld: {
    id: "memory-world",
    type: "nostalgic-space",
    parent: "dream-world"
  }
};
```

---

## 🎬 애니메이션 시스템

### 1. 아바타 애니메이션

```typescript
const avatarAnimations = {
  idle: {
    duration: 2.0,
    loop: true,
    tracks: [
      // 팔 흔들기
      new VectorKeyframeTrack(
        ".armLeft.position",
        [0, 1, 2],
        [0, 0.2, 0, 0, 0.1, 0, 0, 0, 0]
      ),
      // 몸 살짝 흔들기
      new VectorKeyframeTrack(
        ".body.position",
        [0, 1, 2],
        [0, 0.05, 0, 0, 0.02, 0, 0, 0, 0]
      )
    ]
  },
  
  walk: {
    duration: 0.6,
    loop: true,
    speed: 1.0,
    tracks: [
      // 다리 움직임
      // 팔 움직임
      // 몸 흔들림
    ]
  },
  
  run: {
    duration: 0.4,
    loop: true,
    speed: 1.5
  },
  
  jump: {
    duration: 0.8,
    loop: false,
    tracks: [
      // 점프 모션
    ]
  }
};
```

### 2. 작품 애니메이션

```typescript
const artworkAnimations = {
  // 떠다니는 작품
  floating: {
    type: "orbit",
    radius: 2,
    speed: 0.5,
    axis: [0, 1, 0]
  },
  
  // 회전하는 작품
  rotating: {
    axis: [0, 1, 0],
    speed: 0.3
  },
  
  // 펄스 효과
  pulse: {
    scale: [1.0, 1.1, 1.0],
    duration: 2.0,
    loop: true
  },
  
  // 클릭 시 줌 인
  zoomOnClick: {
    targetScale: 1.5,
    duration: 0.5,
    easing: "easeInOutQuad"
  }
};
```

---

## 💾 데이터 구조

### 1. 갤러리 저장 형식

```typescript
interface Gallery {
  id: string;
  ownerId: string;
  name: string;
  description: string;
  
  // 3D 공간 설정
  theme: {
    colors: {
      walls: string[];
      floor: string;
      ceiling: string;
      accent: string;
    };
    lighting: {
      mainColor: string;
      intensity: number;
      ambientIntensity: number;
    };
    atmosphere: {
      fogColor: string;
      fogNear: number;
      fogFar: number;
      bloomStrength: number;
    };
    particles: {
      type: string;
      color: string;
      count: number;
      speed: number;
    };
  };
  
  // 작품 배치
  artworks: Artwork[];
  
  // 상호작용 요소
  interactiveElements: InteractiveElement[];
  
  // 포탈
  portals: Portal[];
  
  // 메타데이터
  createdAt: Date;
  updatedAt: Date;
  isPublic: boolean;
  visitCount: number;
}

interface Artwork {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  
  // 3D 배치
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  
  // 디스플레이 설정
  displayType: "wall" | "floating" | "interactive";
  frameType: string;
  
  // 분석 데이터
  analysis: {
    colors: string[];
    mood: string;
    style: string;
  };
}
```

---

## 🔧 구현 로드맵

### Phase 1: 기본 3D 씬 (1주)
- [ ] Three.js/R3F 기본 설정
- [ ] 카메라 시스템
- [ ] 조명 설정
- [ ] 기본 지오메트리 (벽, 바닥, 천장)

### Phase 2: 아바타 & 컨트롤 (1주)
- [ ] 저폴리 아바타 모델
- [ ] WASD 이동 시스템
- [ ] 마우스/터치 카메라 컨트롤
- [ ] 충돌 감지

### Phase 3: 작품 배치 & 상호작용 (1주)
- [ ] 작품 이미지 로드
- [ ] 프레임 렌더링
- [ ] 클릭 감지 (Raycasting)
- [ ] 정보 패널 표시

### Phase 4: 파티클 & 이펙트 (1주)
- [ ] GPU 기반 파티클 시스템
- [ ] 작품에서 쏟아지는 효과
- [ ] 포탈 효과
- [ ] 환경 파티클

### Phase 5: 다중 공간 & 포탈 (1주)
- [ ] 공간 전환 시스템
- [ ] 포탈 메커니즘
- [ ] 중첩 공간 지원
- [ ] 페이드 인/아웃 애니메이션

### Phase 6: 성능 최적화 (3-5일)
- [ ] LOD (Level of Detail)
- [ ] 인스턴싱
- [ ] 메모리 관리
- [ ] 모바일 최적화

---

## 📊 성능 목표

| 지표 | 데스크톱 | 모바일 |
|------|--------|-------|
| FPS | 60 | 30-45 |
| 초기 로딩 | < 2초 | < 3초 |
| 공간 전환 | < 1초 | < 1.5초 |
| 메모리 | < 200MB | < 100MB |
| 파티클 수 | 500 | 100 |

---

## 🎨 디자인 가이드

### 색상 팔레트 (당신의 비전 기반)
- **주요 배경**: 자정 블루 (#0a0e27) + 바이올렛 (#1a1f3a)
- **강조색**: 시안 (#00FFFF), 핑크 (#FF6B9D), 자주색 (#b537f2)
- **중성색**: 흰색 (텍스트), 회색 (UI)

### 타이포그래피
- **제목**: Space Grotesk (굵고 센터 정렬)
- **본문**: Poppins (가독성)
- **글로우**: 시안 텍스트 쉐도우

### 시각 효과
- **글래스모피즘**: 투명한 유리 같은 UI
- **글로우**: 네온 느낌의 빛
- **파티클**: 우주의 먼지 같은 입자
- **애니메이션**: 부드럽고 우아한 움직임

---

## 🚀 다음 단계

1. **Three.js 기본 설정** - 씬, 카메라, 렌더러
2. **아바타 모델 생성** - 저폴리 휴머노이드
3. **LLM 이미지 분석** - 작품 → 3D 테마 변환
4. **파티클 시스템** - GPU 기반 최적화
5. **포탈 시스템** - 공간 전환 메커니즘

---

## 💡 핵심 기술 팁

### 1. 성능 최적화
```typescript
// 인스턴싱으로 많은 파티클 렌더링
const instancedGeometry = new InstancedBufferGeometry();
const positions = new InstancedBufferAttribute(positionArray, 3);

// LOD로 거리에 따라 디테일 조절
const lod = new LOD();
lod.addLevel(highPolyMesh, 0);
lod.addLevel(mediumPolyMesh, 10);
lod.addLevel(lowPolyMesh, 50);
```

### 2. 메모리 관리
```typescript
// 사용하지 않는 리소스 정리
function cleanupScene() {
  scene.traverse(child => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) child.material.dispose();
  });
}
```

### 3. 모바일 최적화
```typescript
// 디바이스 감지 후 설정 조절
if (isMobile) {
  particleCount = 100; // 데스크톱: 500
  maxPolyCount = 5000; // 데스크톱: 50000
  enableBloom = false; // 데스크톱: true
}
```

---

이 설계를 기반으로 **완전히 기능하는 3D 갤러리 시스템**을 구현하겠습니다! 🎨✨

