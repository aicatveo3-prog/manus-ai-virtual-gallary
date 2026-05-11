# DreamScape 개발 시작 가이드

## 프로젝트 개요

**DreamScape**는 Three.js / React Three Fiber 기반의 로우 폴리 3D 마을 세계관 안에서 작가들이 자신만의 갤러리를 꾸미고, 작품을 거래하며, 아바타로 다른 유저와 소통할 수 있는 몰입형 우주 감성의 인터랙티브 아트 플랫폼입니다.

---

## 핵심 기술 스택

### 프론트엔드
- **React 19** + **Tailwind CSS 4**: UI 및 스타일링
- **React Three Fiber**: Three.js 선언적 렌더링
- **drei**: 3D 유틸리티 (OrbitControls, Environment, Model Loader 등)
- **tRPC**: 타입 안전 API 호출
- **TanStack React Query**: 상태 관리 및 캐싱

### 백엔드
- **Express 4**: 웹 서버
- **tRPC 11**: 타입 안전 RPC
- **Drizzle ORM**: 타입 안전 데이터베이스 접근
- **MySQL/TiDB**: 데이터베이스

### 인증 & 외부 서비스
- **Manus OAuth**: 사용자 인증
- **Manus LLM API**: 이미지 분석 및 AI 테마 생성
- **S3 Storage**: 이미지 및 모델 파일 저장

---

## 프로젝트 구조

```
virtual-art-gallery-platform/
├── PROJECT_PLAN.md              # 프로젝트 계획서
├── ARCHITECTURE.md              # 아키텍처 & 기술 설계
├── IMPLEMENTATION_GUIDE.md      # 상세 구현 가이드
├── GETTING_STARTED.md           # 이 파일
├── todo.md                      # 개발 TODO 리스트
│
├── client/                      # React 프론트엔드
│   ├── public/
│   ├── src/
│   │   ├── pages/              # 페이지 컴포넌트
│   │   ├── components/
│   │   │   ├── 3D/            # Three.js 3D 컴포넌트
│   │   │   ├── UI/            # UI 컴포넌트
│   │   │   └── Common/        # 공통 컴포넌트
│   │   ├── hooks/             # 커스텀 훅
│   │   ├── lib/               # 유틸리티
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css
│   └── index.html
│
├── server/                      # Express 백엔드
│   ├── routers.ts              # tRPC 라우터
│   ├── db.ts                   # 데이터베이스 쿼리
│   ├── auth.logout.test.ts     # 테스트 예시
│   └── _core/                  # 프레임워크 코드
│
├── drizzle/                     # Drizzle ORM
│   ├── schema.ts               # 데이터베이스 스키마
│   └── migrations/             # 마이그레이션 SQL
│
├── storage/                     # S3 스토리지 헬퍼
├── shared/                      # 공유 상수 & 타입
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 개발 환경 설정

### 1. 프로젝트 초기화 (이미 완료됨)

```bash
# 프로젝트가 이미 생성되어 있습니다
cd /home/ubuntu/virtual-art-gallery-platform
```

### 2. 의존성 설치

```bash
pnpm install
```

### 3. 개발 서버 시작

```bash
pnpm dev
```

개발 서버는 `http://localhost:3000`에서 실행됩니다.

### 4. 데이터베이스 마이그레이션

```bash
# 마이그레이션 SQL 생성
pnpm drizzle-kit generate

# 생성된 SQL 파일을 webdev_execute_sql로 실행
```

---

## 개발 워크플로우

### Phase별 개발 순서

#### Phase 1: 기초 인프라 & 인증 (1주)
1. `drizzle/schema.ts`에서 데이터베이스 테이블 정의
2. `pnpm drizzle-kit generate`로 마이그레이션 SQL 생성
3. SQL 실행 및 데이터베이스 연결 확인
4. `server/db.ts`에서 쿼리 헬퍼 작성
5. `server/routers.ts`에서 tRPC 라우터 구현
6. `client/src/pages/Home.tsx`에서 인증 UI 구현
7. Manus OAuth 로그인 테스트

**체크리스트:**
- [ ] 데이터베이스 연결 확인
- [ ] 사용자 로그인/로그아웃 작동
- [ ] 프로필 정보 조회 가능

#### Phase 2: 3D 기초 & 로우 폴리 마을 (2주)
1. `pnpm add three @react-three/fiber @react-three/drei`
2. `client/src/components/3D/Canvas.tsx` 생성 (Three.js 캔버스)
3. `client/src/components/3D/Town.tsx` 구현 (마을 기본 구조)
4. `client/src/components/3D/Building.tsx` 구현 (건물 컴포넌트)
5. `client/src/components/3D/Plaza.tsx` 구현 (광장)
6. 카메라 컨트롤 (OrbitControls, WASD 이동)
7. 건물 클릭 감지 (Raycasting)

**체크리스트:**
- [ ] 3D 마을 렌더링 확인
- [ ] 건물 클릭 감지 작동
- [ ] 카메라 WASD 이동 작동
- [ ] 모바일 터치 컨트롤 테스트

#### Phase 3: 개인 갤러리 인테리어 (2주)
1. `client/src/components/3D/Gallery.tsx` 구현 (방 구조)
2. `client/src/components/3D/GalleryItem.tsx` 구현 (가구)
3. `client/src/components/UI/GalleryCustomizer.tsx` 구현 (UI)
4. 색상 커스터마이징 기능
5. 가구 드래그 앤 드롭 배치
6. 갤러리 저장/로드

**체크리스트:**
- [ ] 갤러리 방 렌더링 확인
- [ ] 색상 변경 실시간 반영
- [ ] 가구 배치 가능
- [ ] 갤러리 저장/로드 작동

#### Phase 4: 작품 업로드 & 배치 (1.5주)
1. `client/src/pages/ArtworkUpload.tsx` 구현 (업로드 UI)
2. S3 업로드 기능 (`storagePut`)
3. `client/src/components/3D/ParticleSystem.tsx` 구현 (파티클)
4. 작품 3D 배치 기능
5. 작품 상세 정보 팝업

**체크리스트:**
- [ ] 이미지 업로드 가능
- [ ] S3에 파일 저장 확인
- [ ] 파티클 이펙트 렌더링
- [ ] 작품 3D 배치 가능

#### Phase 5: AI 테마 분석 & 자동 생성 (1.5주)
1. `server/routers.ts`에서 `artwork.analyze` 프로시저 구현
2. LLM 기반 이미지 분석 (색감, 분위기, 스타일)
3. `client/src/components/UI/ThemeRecommender.tsx` 구현
4. 테마 자동 적용 기능
5. 사용자 커스터마이징 옵션

**체크리스트:**
- [ ] LLM 이미지 분석 작동
- [ ] 테마 추천 정확도 확인
- [ ] 테마 자동 적용 작동

#### Phase 6: 아바타 & 소셜 기능 (1.5주)
1. 아바타 커스터마이징 UI
2. 아바타 모델 기본 에셋 (glTF)
3. 마을에서 아바타 표시
4. 1:1 채팅 기능
5. 사용자 프로필 페이지

**체크리스트:**
- [ ] 아바타 생성/수정 가능
- [ ] 마을에서 다른 사용자 아바타 표시
- [ ] 채팅 기능 작동

#### Phase 7: 작품 거래 & 마켓플레이스 (1주)
1. 작품 판매 설정
2. 마켓플레이스 UI
3. Stripe 결제 통합
4. 거래 이력 조회

**체크리스트:**
- [ ] 작품 판매 설정 가능
- [ ] 결제 프로세스 작동
- [ ] 거래 이력 조회 가능

#### Phase 8: 메인 갤러리 & 의뢰 기능 (1주)
1. 메인 갤러리 건물 구현
2. 갤러리 의뢰 시스템
3. 의뢰 관리 대시보드

**체크리스트:**
- [ ] 메인 갤러리 접근 가능
- [ ] 의뢰 신청 가능
- [ ] 의뢰 상태 추적 가능

#### Phase 9: 폴리싱 & 최적화 (1주)
1. 모바일 반응형 테스트
2. 성능 최적화 (LOD, 모델 압축)
3. 로딩 상태 개선
4. 버그 수정 및 UX 개선

**체크리스트:**
- [ ] 모바일 테스트 완료
- [ ] 성능 목표 달성 (60 FPS, < 3초 로딩)
- [ ] 브라우저 호환성 확인

---

## 주요 개발 팁

### 1. 3D 성능 최적화

**로우 폴리 에셋 표준:**
- 건물: 200-500 폴리곤
- 가구: 100-300 폴리곤
- 소품: 50-150 폴리곤

**성능 개선 기법:**
```typescript
// LOD (Level of Detail) 사용
import { Detailed } from "@react-three/drei";

<Detailed distances={[0, 25, 50]}>
  <HighPolyModel />
  <MediumPolyModel />
  <LowPolyModel />
</Detailed>

// 인스턴싱 사용 (반복되는 객체)
import { InstancedMesh } from "three";
// 여러 건물을 하나의 메시로 렌더링
```

### 2. 파티클 이펙트 구현

**GPU 기반 파티클 시뮬레이션:**
```glsl
// vertex shader
uniform float time;
varying vec3 vColor;

void main() {
  vec3 pos = position;
  pos.y -= time * speed; // 중력
  pos.x += sin(time * 0.5) * spread; // 바람
  
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  vColor = color;
}
```

### 3. 타입 안전성 유지

**tRPC 사용:**
```typescript
// 백엔드에서 정의
export const myRouter = router({
  getGallery: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      // ...
    }),
});

// 프론트엔드에서 자동 타입 추론
const { data } = trpc.gallery.get.useQuery({ id: 1 }); // ✅ 타입 안전
```

### 4. 상태 관리

**React Query 사용:**
```typescript
// 쿼리
const { data, isLoading } = trpc.gallery.list.useQuery();

// 뮤테이션 (낙관적 업데이트)
const updateGallery = trpc.gallery.update.useMutation({
  onMutate: async (newData) => {
    // UI 즉시 업데이트
    await trpc.useUtils().gallery.list.cancel();
    const previousData = trpc.useUtils().gallery.list.getData();
    trpc.useUtils().gallery.list.setData(undefined, (old) => [
      ...(old || []),
      newData,
    ]);
    return { previousData };
  },
  onError: (err, newData, context) => {
    // 롤백
    trpc.useUtils().gallery.list.setData(undefined, context?.previousData);
  },
});
```

### 5. S3 파일 업로드

**클라이언트 코드:**
```typescript
import { storagePut } from "@/lib/storage";

const fileBuffer = await file.arrayBuffer();
const { url } = await storagePut(
  `artworks/${Date.now()}-${file.name}`,
  new Uint8Array(fileBuffer),
  file.type
);

// url은 이미지 태그에 직접 사용 가능
<img src={url} />
```

---

## 테스트 & 디버깅

### 1. 개발 서버 로그 확인

```bash
# 터미널에서 개발 서버 로그 확인
pnpm dev
```

### 2. 브라우저 DevTools

```javascript
// 콘솔에서 Three.js 디버깅
window.THREE // Three.js 라이브러리 접근
scene.children // 씬의 모든 객체 확인
```

### 3. React DevTools

```bash
# React DevTools 크롬 확장 설치
# 컴포넌트 상태 및 props 확인 가능
```

### 4. tRPC DevTools

```typescript
// 클라이언트 설정에서 devtools 활성화
import { TRPCClientErrorLike } from "@trpc/client";

const client = createTRPCProxyClient<AppRouter>({
  // ...
  links: [
    // ...
  ],
});
```

---

## 배포 & 호스팅

### Manus WebDev 배포

1. **체크포인트 생성:**
```bash
# 모든 변경사항 저장
webdev_save_checkpoint
```

2. **Publish 버튼 클릭:**
   - Management UI의 Publish 버튼 클릭
   - 자동으로 배포 진행

3. **배포 확인:**
   - 프로젝트 대시보드에서 배포 상태 확인
   - 자동 생성된 도메인 또는 커스텀 도메인으로 접근

---

## 문제 해결

### 1. 데이터베이스 연결 오류

```
Error: Database not available
```

**해결:**
- `DATABASE_URL` 환경 변수 확인
- 데이터베이스 마이그레이션 실행 확인
- `webdev_execute_sql`로 스키마 생성 확인

### 2. 3D 렌더링 성능 저하

```
FPS < 30
```

**해결:**
- 파티클 수 감소
- LOD (Level of Detail) 적용
- 텍스처 해상도 감소
- 모바일에서 품질 설정 낮춤

### 3. OAuth 로그인 실패

```
OAuth callback error
```

**해결:**
- `VITE_APP_ID` 및 `OAUTH_SERVER_URL` 확인
- Manus 대시보드에서 OAuth 앱 설정 확인
- 리다이렉트 URL 확인

### 4. S3 업로드 실패

```
Storage upload error
```

**해결:**
- `BUILT_IN_FORGE_API_KEY` 확인
- 파일 크기 제한 확인 (10MB 이하)
- 파일 타입 확인 (이미지 형식)

---

## 다음 단계

1. **Phase 1 시작:** `drizzle/schema.ts`에서 데이터베이스 테이블 정의
2. **Phase 2 시작:** `client/src/components/3D/` 디렉토리에서 3D 컴포넌트 구현
3. **지속적 테스트:** 각 Phase 완료 후 모바일/데스크톱 테스트
4. **커뮤니티 피드백:** 베타 테스터 모집 및 피드백 수집

---

## 추가 리소스

- **Three.js 문서:** https://threejs.org/docs/
- **React Three Fiber:** https://docs.pmnd.rs/react-three-fiber/
- **Drizzle ORM:** https://orm.drizzle.team/
- **tRPC:** https://trpc.io/
- **Tailwind CSS:** https://tailwindcss.com/

---

## 지원 & 피드백

프로젝트 진행 중 문제가 발생하거나 피드백이 있으시면:
- 프로젝트 README 참고
- Manus 커뮤니티 포럼 방문
- 개발 팀에 문의

**Happy coding! 🚀**

