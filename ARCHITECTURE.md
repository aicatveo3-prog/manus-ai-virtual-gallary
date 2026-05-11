# DreamScape 아키텍처 & 기술 설계 문서

## 1. 시스템 아키텍처 개요

DreamScape는 클라이언트-서버 아키텍처를 기반으로 하며, 3D 렌더링과 실시간 상호작용을 위해 WebGL을 활용합니다. 다음은 전체 시스템의 구성도입니다.

### 1.1 고수준 아키텍처

```
┌─────────────────────────────────────────────────────────────────┐
│                        사용자 클라이언트 (웹 브라우저)                │
├─────────────────────────────────────────────────────────────────┤
│  React 19 + Tailwind CSS 4                                      │
│  ├─ React Three Fiber (3D 렌더링)                               │
│  ├─ tRPC Client (타입 안전 API 호출)                            │
│  ├─ TanStack React Query (상태 관리)                            │
│  └─ Manus OAuth (인증)                                          │
└────────────────┬────────────────────────────────────────────────┘
                 │ HTTPS + WebSocket
                 ↓
┌─────────────────────────────────────────────────────────────────┐
│                      Express 4 백엔드 서버                        │
├─────────────────────────────────────────────────────────────────┤
│  tRPC 11 (타입 안전 RPC)                                        │
│  ├─ Auth Router (Manus OAuth 콜백)                             │
│  ├─ Gallery Router (갤러리 CRUD)                               │
│  ├─ Artwork Router (작품 관리)                                 │
│  ├─ User Router (프로필, 아바타)                               │
│  ├─ Transaction Router (거래)                                  │
│  ├─ Chat Router (메시징)                                       │
│  └─ AI Router (LLM 기반 테마 분석)                             │
└────────────────┬────────────────────────────────────────────────┘
                 │
        ┌────────┴────────┬──────────────┬──────────────┐
        ↓                 ↓              ↓              ↓
   ┌─────────┐      ┌──────────┐   ┌──────────┐   ┌──────────┐
   │ MySQL   │      │ S3       │   │ Manus    │   │ Manus    │
   │ Database│      │ Storage  │   │ OAuth    │   │ LLM API  │
   └─────────┘      └──────────┘   └──────────┘   └──────────┘
```

---

## 2. 데이터 모델 & 스키마 설계

### 2.1 Drizzle ORM 스키마

모든 테이블은 `drizzle/schema.ts`에 정의되며, 타입 안전성을 제공합니다.

#### Users 테이블
```typescript
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user"),
  avatarModelUrl: text("avatarModelUrl"), // glB 모델 S3 URL
  avatarColor: varchar("avatarColor", { length: 7 }), // HEX 색상
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").onUpdateNow(),
});
```

#### Galleries 테이블
```typescript
export const galleries = mysqlTable("galleries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isPublic: boolean("isPublic").default(true),
  
  // 갤러리 인테리어 설정
  floorColor: varchar("floorColor", { length: 7 }).default("#1a1a2e"),
  wallColor: varchar("wallColor", { length: 7 }).default("#16213e"),
  ceilingColor: varchar("ceilingColor", { length: 7 }).default("#0f3460"),
  
  // 조명 설정
  lightingType: mysqlEnum("lightingType", ["soft", "dramatic", "ambient", "neon"]),
  lightingColor: varchar("lightingColor", { length: 7 }),
  lightingIntensity: decimal("lightingIntensity", { precision: 3, scale: 2 }),
  
  // 파티클 설정 (JSON)
  particleConfig: json("particleConfig").$type<{
    enabled: boolean;
    color: string;
    speed: number;
    spread: number;
    lifetime: number;
  }>(),
  
  // 테마 정보
  themeAnalysis: json("themeAnalysis").$type<{
    dominantColors: string[];
    mood: string;
    style: string;
  }>(),
  
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").onUpdateNow(),
});
```

#### Artworks 테이블
```typescript
export const artworks = mysqlTable("artworks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id),
  galleryId: int("galleryId").notNull().references(() => galleries.id),
  
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  artistNotes: text("artistNotes"),
  
  // 이미지 저장
  imageUrl: text("imageUrl").notNull(), // S3 URL
  imageStorageKey: varchar("imageStorageKey", { length: 255 }),
  
  // 3D 배치 정보
  positionX: decimal("positionX", { precision: 10, scale: 2 }),
  positionY: decimal("positionY", { precision: 10, scale: 2 }),
  positionZ: decimal("positionZ", { precision: 10, scale: 2 }),
  rotationX: decimal("rotationX", { precision: 10, scale: 4 }),
  rotationY: decimal("rotationY", { precision: 10, scale: 4 }),
  rotationZ: decimal("rotationZ", { precision: 10, scale: 4 }),
  scaleX: decimal("scaleX", { precision: 5, scale: 2 }).default(1),
  scaleY: decimal("scaleY", { precision: 5, scale: 2 }).default(1),
  
  // 판매 정보
  price: decimal("price", { precision: 10, scale: 2 }),
  isForSale: boolean("isForSale").default(false),
  
  // AI 분석 결과
  themeAnalysis: json("themeAnalysis").$type<{
    dominantColors: string[];
    mood: string;
    style: string;
    lighting: { type: string; color: string; intensity: number };
    particles: { color: string; speed: number; spread: number };
  }>(),
  
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").onUpdateNow(),
});
```

#### GalleryItems 테이블 (가구, 소품)
```typescript
export const galleryItems = mysqlTable("galleryItems", {
  id: int("id").autoincrement().primaryKey(),
  galleryId: int("galleryId").notNull().references(() => galleries.id),
  
  itemType: mysqlEnum("itemType", ["furniture", "prop", "lighting"]),
  assetName: varchar("assetName", { length: 255 }),
  assetUrl: text("assetUrl"), // S3 URL (glTF/glB)
  
  // 3D 배치
  positionX: decimal("positionX", { precision: 10, scale: 2 }),
  positionY: decimal("positionY", { precision: 10, scale: 2 }),
  positionZ: decimal("positionZ", { precision: 10, scale: 2 }),
  rotationX: decimal("rotationX", { precision: 10, scale: 4 }),
  rotationY: decimal("rotationY", { precision: 10, scale: 4 }),
  rotationZ: decimal("rotationZ", { precision: 10, scale: 4 }),
  scaleX: decimal("scaleX", { precision: 5, scale: 2 }).default(1),
  scaleY: decimal("scaleY", { precision: 5, scale: 2 }).default(1),
  scaleZ: decimal("scaleZ", { precision: 5, scale: 2 }).default(1),
  
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").onUpdateNow(),
});
```

#### Transactions 테이블
```typescript
export const transactions = mysqlTable("transactions", {
  id: int("id").autoincrement().primaryKey(),
  buyerId: int("buyerId").notNull().references(() => users.id),
  sellerId: int("sellerId").notNull().references(() => users.id),
  artworkId: int("artworkId").notNull().references(() => artworks.id),
  
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "cancelled"]).default("pending"),
  stripePaymentId: varchar("stripePaymentId", { length: 255 }),
  
  createdAt: timestamp("createdAt").defaultNow(),
  updatedAt: timestamp("updatedAt").onUpdateNow(),
});
```

#### UserChats 테이블
```typescript
export const userChats = mysqlTable("userChats", {
  id: int("id").autoincrement().primaryKey(),
  senderId: int("senderId").notNull().references(() => users.id),
  recipientId: int("recipientId").notNull().references(() => users.id),
  
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false),
  
  createdAt: timestamp("createdAt").defaultNow(),
});
```

---

## 3. 프론트엔드 아키텍처

### 3.1 React Three Fiber 3D 렌더링 구조

#### 3D 씬 계층 구조
```
<Canvas>
  ├─ <PerspectiveCamera>
  ├─ <Lights>
  │  ├─ <ambientLight> (우주 배경 조명)
  │  ├─ <directionalLight> (주요 광원)
  │  └─ <pointLight> (파티클 글로우)
  ├─ <Environment> (스카이박스, 성운 텍스처)
  ├─ <Town> (로우 폴리 마을)
  │  ├─ <Building> (메인 갤러리)
  │  ├─ <Building> (유저 갤러리들)
  │  ├─ <Building> (카페)
  │  ├─ <Building> (의상 가게)
  │  └─ <Plaza> (광장)
  ├─ <Gallery> (개인 갤러리 인테리어)
  │  ├─ <Room> (벽/바닥/천장)
  │  ├─ <GalleryItem> (가구, 소품)
  │  ├─ <ArtworkFrame> (작품 프레임)
  │  └─ <ParticleSystem> (파티클 이펙트)
  ├─ <OrbitControls> (카메라 조작)
  └─ <EffectComposer> (후처리 효과)
     ├─ <Bloom> (글로우 효과)
     └─ <Vignette> (비네트 효과)
```

### 3.2 컴포넌트 구조

```
client/src/
├─ pages/
│  ├─ Home.tsx (랜딩 페이지)
│  ├─ Dashboard.tsx (내 갤러리 관리)
│  ├─ GalleryView.tsx (3D 갤러리 뷰)
│  ├─ WorldMap.tsx (마을 3D 월드맵)
│  ├─ Profile.tsx (작가 프로필)
│  ├─ GalleryEditor.tsx (갤러리 커스터마이징)
│  ├─ ArtworkUpload.tsx (작품 업로드)
│  ├─ Marketplace.tsx (작품 거래)
│  ├─ Chat.tsx (1:1 채팅)
│  └─ Settings.tsx (사용자 설정)
├─ components/
│  ├─ 3D/
│  │  ├─ Town.tsx (로우 폴리 마을)
│  │  ├─ Building.tsx (건물 컴포넌트)
│  │  ├─ Gallery.tsx (갤러리 인테리어)
│  │  ├─ Room.tsx (방 구조)
│  │  ├─ ArtworkFrame.tsx (작품 프레임)
│  │  ├─ ParticleSystem.tsx (파티클 이펙트)
│  │  ├─ Avatar.tsx (사용자 아바타)
│  │  └─ Lighting.tsx (조명 설정)
│  ├─ UI/
│  │  ├─ GalleryCustomizer.tsx (색상, 조명 UI)
│  │  ├─ ArtworkDetails.tsx (작품 상세 팝업)
│  │  ├─ ThemeRecommender.tsx (AI 테마 추천)
│  │  └─ ChatBox.tsx (채팅 UI)
│  └─ Common/
│     ├─ Header.tsx
│     ├─ Navigation.tsx
│     └─ LoadingSpinner.tsx
├─ hooks/
│  ├─ useGallery.ts (갤러리 데이터 관리)
│  ├─ useArtwork.ts (작품 데이터 관리)
│  ├─ useThreeScene.ts (3D 씬 관리)
│  └─ useChat.ts (채팅 상태 관리)
└─ lib/
   ├─ trpc.ts (tRPC 클라이언트)
   ├─ constants.ts (상수)
   └─ utils.ts (유틸리티)
```

---

## 4. 백엔드 아키텍처

### 4.1 tRPC 라우터 구조

```typescript
// server/routers.ts
export const appRouter = router({
  auth: router({
    me: publicProcedure.query(/* 현재 사용자 */),
    logout: publicProcedure.mutation(/* 로그아웃 */),
  }),
  
  gallery: router({
    list: protectedProcedure.query(/* 내 갤러리 목록 */),
    get: publicProcedure.input(z.object({ id: z.number() }))
      .query(/* 갤러리 상세 */),
    create: protectedProcedure.input(/* 갤러리 생성 입력 */)
      .mutation(/* 갤러리 생성 */),
    update: protectedProcedure.input(/* 갤러리 수정 입력 */)
      .mutation(/* 갤러리 수정 */),
    delete: protectedProcedure.input(z.object({ id: z.number() }))
      .mutation(/* 갤러리 삭제 */),
  }),
  
  artwork: router({
    upload: protectedProcedure.input(/* 작품 업로드 입력 */)
      .mutation(/* 작품 업로드 */),
    analyze: protectedProcedure.input(z.object({ imageUrl: z.string() }))
      .mutation(/* AI 테마 분석 */),
    list: publicProcedure.input(z.object({ galleryId: z.number() }))
      .query(/* 갤러리 내 작품 목록 */),
    delete: protectedProcedure.input(z.object({ id: z.number() }))
      .mutation(/* 작품 삭제 */),
  }),
  
  user: router({
    profile: publicProcedure.input(z.object({ userId: z.number() }))
      .query(/* 사용자 프로필 */),
    updateAvatar: protectedProcedure.input(/* 아바타 업데이트 */)
      .mutation(/* 아바타 수정 */),
  }),
  
  transaction: router({
    purchase: protectedProcedure.input(/* 구매 입력 */)
      .mutation(/* 작품 구매 */),
    history: protectedProcedure.query(/* 거래 이력 */),
  }),
  
  chat: router({
    send: protectedProcedure.input(/* 메시지 입력 */)
      .mutation(/* 메시지 전송 */),
    list: protectedProcedure.input(z.object({ userId: z.number() }))
      .query(/* 채팅 목록 */),
  }),
});
```

### 4.2 AI 테마 분석 플로우

```typescript
// server/routers.ts - artwork.analyze
export const analyzeArtwork = protectedProcedure
  .input(z.object({ imageUrl: z.string() }))
  .mutation(async ({ input, ctx }) => {
    // 1. LLM에 이미지 분석 요청
    const analysis = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are an art analysis expert. Analyze the provided artwork image and extract:
1. Dominant colors (top 3, in HEX format)
2. Mood (e.g., "dreamy, ethereal", "dark, mysterious")
3. Style (e.g., "impressionist", "abstract", "surreal")
4. Recommended lighting (type, color, intensity)
5. Recommended particle effects (color, speed, spread)

Return as JSON.`
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: input.imageUrl }
            }
          ]
        }
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "artwork_analysis",
          schema: {
            type: "object",
            properties: {
              dominantColors: { type: "array", items: { type: "string" } },
              mood: { type: "string" },
              style: { type: "string" },
              lighting: {
                type: "object",
                properties: {
                  type: { type: "string" },
                  color: { type: "string" },
                  intensity: { type: "number" }
                }
              },
              particles: {
                type: "object",
                properties: {
                  color: { type: "string" },
                  speed: { type: "number" },
                  spread: { type: "number" }
                }
              }
            }
          }
        }
      }
    });
    
    // 2. 결과 파싱 및 저장
    return JSON.parse(analysis.choices[0].message.content);
  });
```

---

## 5. 3D 렌더링 최적화 전략

### 5.1 성능 최적화 기법

| 기법 | 설명 | 구현 방법 |
|------|------|---------|
| **LOD (Level of Detail)** | 거리에 따른 모델 해상도 변경 | drei의 `Detailed` 컴포넌트 사용 |
| **인스턴싱** | 반복되는 객체 한 번에 렌더링 | Three.js `InstancedMesh` |
| **텍스처 아틀라싱** | 여러 텍스처를 하나로 합침 | 오프라인 처리 후 UV 매핑 |
| **드로우콜 감소** | 배치 처리로 GPU 호출 최소화 | 모델 병합, 인스턴싱 |
| **프러스텀 컬링** | 화면 밖 객체 렌더링 스킵 | Three.js 기본 제공 |
| **섀도우 맵 최적화** | 섀도우 해상도 조정 | 동적 섀도우 맵 크기 조절 |

### 5.2 로우 폴리 에셋 표준

- **건물:** 200-500 폴리곤
- **가구:** 100-300 폴리곤
- **소품:** 50-150 폴리곤
- **텍스처:** 512x512 또는 1024x1024 (압축)

### 5.3 파티클 시스템 최적화

```typescript
// 파티클 수 동적 조절
const particleCount = isMobile ? 100 : 300;
const particleGeometry = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);

// GPU 기반 파티클 시뮬레이션 (커스텀 쉐이더)
const particleShader = {
  vertex: `
    uniform float time;
    varying vec3 vColor;
    
    void main() {
      vec3 pos = position;
      pos.y -= time * speed; // 중력
      pos.x += sin(time * 0.5) * spread; // 바람
      
      gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      vColor = color;
    }
  `,
  fragment: `
    varying vec3 vColor;
    
    void main() {
      gl_FragColor = vec4(vColor, 0.8);
    }
  `
};
```

---

## 6. 데이터 흐름 & 상태 관리

### 6.1 갤러리 방문 플로우

```
1. 사용자가 마을에서 건물 클릭
   ↓
2. Raycasting으로 건물 ID 감지
   ↓
3. tRPC 호출: gallery.get({ id })
   ↓
4. 백엔드: DB에서 갤러리 데이터 조회
   ↓
5. 클라이언트: React Query 캐싱
   ↓
6. 3D 씬 생성 (벽/바닥/천장, 가구, 작품)
   ↓
7. 카메라 애니메이션 (마을 → 갤러리)
   ↓
8. 사용자 상호작용 (탐색, 클릭)
```

### 6.2 작품 업로드 플로우

```
1. 사용자가 이미지 선택
   ↓
2. S3 업로드 (storagePut)
   ↓
3. tRPC 호출: artwork.analyze({ imageUrl })
   ↓
4. 백엔드: LLM으로 이미지 분석
   ↓
5. AI 결과 반환 (색감, 분위기, 조명, 파티클)
   ↓
6. 클라이언트: 테마 추천 UI 표시
   ↓
7. 사용자가 테마 선택/커스터마이징
   ↓
8. tRPC 호출: artwork.upload({ ... })
   ↓
9. 백엔드: DB에 작품 저장
   ↓
10. 갤러리 3D 씬 업데이트 (작품 배치)
```

---

## 7. 보안 & 권한 관리

### 7.1 인증 흐름

```
1. 사용자가 "로그인" 클릭
   ↓
2. getLoginUrl() 호출 (Manus OAuth 포털로 리다이렉트)
   ↓
3. 사용자 인증 완료
   ↓
4. OAuth 콜백: /api/oauth/callback
   ↓
5. 세션 쿠키 발급
   ↓
6. 클라이언트: trpc.auth.me.useQuery() 호출
   ↓
7. 인증된 상태로 앱 진입
```

### 7.2 권한 검증

```typescript
// protectedProcedure 사용으로 자동 인증 확인
export const updateGallery = protectedProcedure
  .input(updateGalleryInput)
  .mutation(async ({ input, ctx }) => {
    // 1. 갤러리 소유자 확인
    const gallery = await db.query.galleries.findFirst({
      where: eq(galleries.id, input.id)
    });
    
    if (gallery?.userId !== ctx.user.id) {
      throw new TRPCError({ code: 'FORBIDDEN' });
    }
    
    // 2. 갤러리 수정
    return db.update(galleries)
      .set(input)
      .where(eq(galleries.id, input.id));
  });
```

---

## 8. 성능 목표 & 측정

| 지표 | 목표 | 측정 방법 |
|------|------|---------|
| 초기 로딩 시간 | < 3초 | Lighthouse, WebPageTest |
| 마을 FPS | 60 FPS (데스크톱), 30 FPS (모바일) | Chrome DevTools Performance |
| 갤러리 로딩 | < 1초 | React Query DevTools |
| 번들 크기 | < 500KB (gzip) | Webpack Bundle Analyzer |
| 메모리 사용 | < 200MB (모바일) | Chrome DevTools Memory |

---

## 9. 배포 & 호스팅

- **호스팅:** Manus WebDev (자동 배포)
- **CDN:** Manus 내장 CDN (S3 자동 캐싱)
- **데이터베이스:** MySQL/TiDB (Manus 관리)
- **환경 변수:** Manus 시크릿 관리

---

## 10. 다음 단계

1. **Phase 1:** Drizzle 스키마 구현 및 마이그레이션
2. **Phase 2:** React Three Fiber 환경 설정 및 로우 폴리 마을 구현
3. **Phase 3-9:** 순차적 기능 개발 및 테스트

