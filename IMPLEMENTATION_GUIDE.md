# DreamScape 구현 가이드 & 상세 로드맵

## 개발 단계별 상세 계획

이 문서는 각 Phase별 구현 순서, 코드 예시, 테스트 방법을 제시합니다.

---

## Phase 1: 기초 인프라 & 인증 (1주)

### 1.1 Drizzle ORM 스키마 구현

**목표:** 데이터베이스 스키마 정의 및 마이그레이션 실행

**작업 순서:**

1. `drizzle/schema.ts` 파일 수정 (Users, Galleries, Artworks 등 테이블 정의)
2. 마이그레이션 SQL 생성: `pnpm drizzle-kit generate`
3. 생성된 SQL 파일 검토 및 `webdev_execute_sql`로 실행
4. 데이터베이스 연결 테스트

**코드 예시:**

```typescript
// drizzle/schema.ts
import { int, mysqlTable, varchar, text, timestamp, json, boolean, decimal, mysqlEnum } from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  avatarModelUrl: text("avatarModelUrl"),
  avatarColor: varchar("avatarColor", { length: 7 }).default("#00FFFF"),
  bio: text("bio"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").onUpdateNow().notNull(),
});

export const galleries = mysqlTable("galleries", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  isPublic: boolean("isPublic").default(true).notNull(),
  
  // 갤러리 인테리어
  floorColor: varchar("floorColor", { length: 7 }).default("#1a1a2e"),
  wallColor: varchar("wallColor", { length: 7 }).default("#16213e"),
  ceilingColor: varchar("ceilingColor", { length: 7 }).default("#0f3460"),
  
  // 조명
  lightingType: mysqlEnum("lightingType", ["soft", "dramatic", "ambient", "neon"]).default("ambient"),
  lightingColor: varchar("lightingColor", { length: 7 }).default("#00FFFF"),
  lightingIntensity: decimal("lightingIntensity", { precision: 3, scale: 2 }).default("0.7"),
  
  // 파티클 설정
  particleConfig: json("particleConfig").$type<{
    enabled: boolean;
    color: string;
    speed: number;
    spread: number;
    lifetime: number;
  }>().default({ enabled: true, color: "#FF6B9D", speed: 2, spread: 45, lifetime: 3 }),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").onUpdateNow().notNull(),
});

export const artworks = mysqlTable("artworks", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().references(() => users.id, { onDelete: "cascade" }),
  galleryId: int("galleryId").notNull().references(() => galleries.id, { onDelete: "cascade" }),
  
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  artistNotes: text("artistNotes"),
  
  imageUrl: text("imageUrl").notNull(),
  imageStorageKey: varchar("imageStorageKey", { length: 255 }),
  
  // 3D 배치
  positionX: decimal("positionX", { precision: 10, scale: 2 }).default("0"),
  positionY: decimal("positionY", { precision: 10, scale: 2 }).default("0"),
  positionZ: decimal("positionZ", { precision: 10, scale: 2 }).default("0"),
  rotationX: decimal("rotationX", { precision: 10, scale: 4 }).default("0"),
  rotationY: decimal("rotationY", { precision: 10, scale: 4 }).default("0"),
  rotationZ: decimal("rotationZ", { precision: 10, scale: 4 }).default("0"),
  scaleX: decimal("scaleX", { precision: 5, scale: 2 }).default("1"),
  scaleY: decimal("scaleY", { precision: 5, scale: 2 }).default("1"),
  
  // 판매
  price: decimal("price", { precision: 10, scale: 2 }),
  isForSale: boolean("isForSale").default(false),
  
  // AI 분석
  themeAnalysis: json("themeAnalysis").$type<{
    dominantColors: string[];
    mood: string;
    style: string;
    lighting: { type: string; color: string; intensity: number };
    particles: { color: string; speed: number; spread: number };
  }>(),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").onUpdateNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type Gallery = typeof galleries.$inferSelect;
export type Artwork = typeof artworks.$inferSelect;
```

### 1.2 데이터베이스 쿼리 헬퍼 작성

**파일:** `server/db.ts`

```typescript
import { eq, and } from "drizzle-orm";
import { getDb } from "./db";
import { users, galleries, artworks } from "../drizzle/schema";

// 갤러리 관련 쿼리
export async function getUserGalleries(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  return db.select()
    .from(galleries)
    .where(eq(galleries.userId, userId));
}

export async function getGalleryWithArtworks(galleryId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const gallery = await db.select()
    .from(galleries)
    .where(eq(galleries.id, galleryId))
    .limit(1);
  
  if (!gallery.length) return null;
  
  const artworkList = await db.select()
    .from(artworks)
    .where(eq(artworks.galleryId, galleryId));
  
  return { ...gallery[0], artworks: artworkList };
}

export async function createGallery(userId: number, name: string, description?: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.insert(galleries).values({
    userId,
    name,
    description,
  });
  
  return result;
}
```

### 1.3 tRPC 라우터 기본 구조

**파일:** `server/routers.ts`

```typescript
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { TRPCError } from "@trpc/server";
import { getUserGalleries, getGalleryWithArtworks, createGallery } from "./db";

export const appRouter = router({
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      ctx.res.clearCookie("session", { 
        httpOnly: true, 
        secure: true, 
        sameSite: "none" 
      });
      return { success: true };
    }),
  }),

  gallery: router({
    list: protectedProcedure.query(async ({ ctx }) => {
      return getUserGalleries(ctx.user.id);
    }),

    get: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        return getGalleryWithArtworks(input.id);
      }),

    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
      }))
      .mutation(async ({ input, ctx }) => {
        return createGallery(ctx.user.id, input.name, input.description);
      }),
  }),

  // TODO: artwork, user, transaction, chat 라우터 추가
});

export type AppRouter = typeof appRouter;
```

### 1.4 Manus OAuth 통합 테스트

**파일:** `client/src/pages/Home.tsx`

```typescript
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, isAuthenticated, logout } = useAuth();

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-midnight-blue via-violet-900 to-black">
        <div className="text-center">
          <h1 className="text-5xl font-bold text-cyan-400 mb-4 drop-shadow-lg">
            DreamScape
          </h1>
          <p className="text-xl text-gray-300 mb-8">
            당신의 예술 세계를 3D 공간으로 만들어보세요
          </p>
          <Button 
            onClick={() => window.location.href = getLoginUrl()}
            className="bg-cyan-500 hover:bg-cyan-600 text-black font-bold"
          >
            시작하기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-midnight-blue via-violet-900 to-black">
      <header className="flex justify-between items-center p-6">
        <h1 className="text-3xl font-bold text-cyan-400">DreamScape</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-300">{user?.name}</span>
          <Button onClick={() => logout()} variant="outline">
            로그아웃
          </Button>
        </div>
      </header>
      
      <main className="container mx-auto py-12">
        <h2 className="text-2xl font-bold text-white mb-6">내 갤러리</h2>
        {/* 갤러리 목록 표시 */}
      </main>
    </div>
  );
}
```

### 1.5 테스트 및 검증

**테스트 항목:**
- Manus OAuth 로그인 성공 확인
- 데이터베이스 연결 테스트
- 사용자 정보 조회 확인
- 로그아웃 기능 테스트

---

## Phase 2: 3D 기초 & 로우 폴리 마을 (2주)

### 2.1 React Three Fiber 설치 및 환경 설정

**설치:**

```bash
pnpm add three @react-three/fiber @react-three/drei @react-three/postprocessing
pnpm add --save-dev @types/three
```

**파일:** `client/src/components/3D/Canvas.tsx`

```typescript
import { Canvas } from "@react-three/fiber";
import { OrbitControls, Environment, PerspectiveCamera } from "@react-three/drei";
import { Suspense } from "react";

export function ThreeCanvas({ children }: { children: React.ReactNode }) {
  return (
    <Canvas
      camera={{ position: [0, 5, 10], fov: 75 }}
      style={{ width: "100%", height: "100vh" }}
    >
      <Suspense fallback={null}>
        {/* 조명 */}
        <ambientLight intensity={0.5} color="#00FFFF" />
        <directionalLight position={[10, 10, 5]} intensity={0.8} />
        <pointLight position={[0, 5, 0]} intensity={0.6} color="#FF6B9D" />

        {/* 환경 */}
        <Environment preset="night" />

        {/* 카메라 컨트롤 */}
        <OrbitControls />

        {/* 사용자 콘텐츠 */}
        {children}
      </Suspense>
    </Canvas>
  );
}
```

### 2.2 로우 폴리 마을 기본 구조

**파일:** `client/src/components/3D/Town.tsx`

```typescript
import { useRef } from "react";
import { Group } from "three";
import { Building } from "./Building";
import { Plaza } from "./Plaza";

export function Town() {
  const townRef = useRef<Group>(null);

  return (
    <group ref={townRef}>
      {/* 광장 */}
      <Plaza position={[0, 0, 0]} />

      {/* 메인 갤러리 */}
      <Building
        position={[-10, 0, 0]}
        name="Main Gallery"
        color="#FF6B9D"
        onClick={() => console.log("Main Gallery clicked")}
      />

      {/* 유저 갤러리 1 */}
      <Building
        position={[10, 0, 0]}
        name="User Gallery 1"
        color="#00FFFF"
        onClick={() => console.log("User Gallery 1 clicked")}
      />

      {/* 카페 */}
      <Building
        position={[0, 0, 10]}
        name="Cafe"
        color="#FFD700"
        onClick={() => console.log("Cafe clicked")}
      />

      {/* 의상 가게 */}
      <Building
        position={[0, 0, -10]}
        name="Fashion Shop"
        color="#9D4EDD"
        onClick={() => console.log("Fashion Shop clicked")}
      />
    </group>
  );
}
```

**파일:** `client/src/components/3D/Building.tsx`

```typescript
import { useRef } from "react";
import { Mesh } from "three";
import { useFrame } from "@react-three/fiber";

interface BuildingProps {
  position: [number, number, number];
  name: string;
  color: string;
  onClick: () => void;
}

export function Building({ position, name, color, onClick }: BuildingProps) {
  const meshRef = useRef<Mesh>(null);

  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.001;
    }
  });

  return (
    <group position={position}>
      {/* 건물 본체 */}
      <mesh
        ref={meshRef}
        onClick={onClick}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[3, 4, 3]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
      </mesh>

      {/* 지붕 */}
      <mesh position={[0, 2.5, 0]} castShadow>
        <coneGeometry args={[2.2, 1.5, 4]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} />
      </mesh>

      {/* 문 */}
      <mesh position={[0, 0.5, 1.6]} castShadow>
        <boxGeometry args={[1.2, 2, 0.2]} />
        <meshStandardMaterial color="#1a1a2e" />
      </mesh>

      {/* 라벨 */}
      <group position={[0, 4, 0]}>
        <mesh>
          <planeGeometry args={[2, 0.5]} />
          <meshBasicMaterial color="#000000" transparent opacity={0.7} />
        </mesh>
      </group>
    </group>
  );
}
```

**파일:** `client/src/components/3D/Plaza.tsx`

```typescript
export function Plaza({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* 광장 바닥 */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#0f3460" metalness={0.2} roughness={0.8} />
      </mesh>

      {/* 중앙 분수 */}
      <mesh position={[0, 1, 0]} castShadow>
        <cylinderGeometry args={[1, 1.2, 0.5, 8]} />
        <meshStandardMaterial color="#00FFFF" emissive="#00FFFF" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}
```

### 2.3 카메라 컨트롤 및 이동

**파일:** `client/src/components/3D/CameraController.tsx`

```typescript
import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { Vector3 } from "three";

export function CameraController() {
  const { camera } = useThree();
  const keys: Record<string, boolean> = {};

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    const moveSpeed = 0.1;
    const interval = setInterval(() => {
      const direction = new Vector3();

      if (keys["w"]) direction.z -= moveSpeed;
      if (keys["s"]) direction.z += moveSpeed;
      if (keys["a"]) direction.x -= moveSpeed;
      if (keys["d"]) direction.x += moveSpeed;

      camera.position.add(direction);
    }, 16);

    return () => {
      clearInterval(interval);
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [camera]);

  return null;
}
```

### 2.4 테스트 및 검증

**테스트 항목:**
- 마을 기본 구조 렌더링 확인
- 건물 클릭 감지 (콘솔 로그)
- 카메라 WASD 이동 테스트
- 모바일 터치 컨트롤 테스트

---

## Phase 3: 개인 갤러리 인테리어 (2주)

### 3.1 갤러리 방 구조 구현

**파일:** `client/src/components/3D/Gallery.tsx`

```typescript
import { useRef } from "react";
import { Group } from "three";

interface GalleryProps {
  floorColor: string;
  wallColor: string;
  ceilingColor: string;
}

export function Gallery({ floorColor, wallColor, ceilingColor }: GalleryProps) {
  const galleryRef = useRef<Group>(null);
  const roomSize = { width: 20, height: 8, depth: 20 };

  return (
    <group ref={galleryRef}>
      {/* 바닥 */}
      <mesh position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[roomSize.width, roomSize.depth]} />
        <meshStandardMaterial color={floorColor} metalness={0.1} roughness={0.8} />
      </mesh>

      {/* 천장 */}
      <mesh position={[0, roomSize.height, 0]} receiveShadow>
        <planeGeometry args={[roomSize.width, roomSize.depth]} />
        <meshStandardMaterial color={ceilingColor} metalness={0.2} roughness={0.6} />
      </mesh>

      {/* 앞 벽 */}
      <mesh position={[0, roomSize.height / 2, -roomSize.depth / 2]} receiveShadow>
        <planeGeometry args={[roomSize.width, roomSize.height]} />
        <meshStandardMaterial color={wallColor} metalness={0.1} roughness={0.8} />
      </mesh>

      {/* 뒤 벽 */}
      <mesh position={[0, roomSize.height / 2, roomSize.depth / 2]} receiveShadow>
        <planeGeometry args={[roomSize.width, roomSize.height]} />
        <meshStandardMaterial color={wallColor} metalness={0.1} roughness={0.8} />
      </mesh>

      {/* 왼쪽 벽 */}
      <mesh position={[-roomSize.width / 2, roomSize.height / 2, 0]} receiveShadow>
        <planeGeometry args={[roomSize.depth, roomSize.height]} />
        <meshStandardMaterial color={wallColor} metalness={0.1} roughness={0.8} />
      </mesh>

      {/* 오른쪽 벽 */}
      <mesh position={[roomSize.width / 2, roomSize.height / 2, 0]} receiveShadow>
        <planeGeometry args={[roomSize.depth, roomSize.height]} />
        <meshStandardMaterial color={wallColor} metalness={0.1} roughness={0.8} />
      </mesh>
    </group>
  );
}
```

### 3.2 가구 배치 시스템

**파일:** `client/src/components/3D/GalleryItem.tsx`

```typescript
import { useRef, useState } from "react";
import { Mesh } from "three";
import { useFrame } from "@react-three/fiber";

interface GalleryItemProps {
  id: string;
  type: "furniture" | "prop";
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
  onSelect: (id: string) => void;
}

export function GalleryItem({
  id,
  type,
  position,
  rotation,
  scale,
  color,
  onSelect,
}: GalleryItemProps) {
  const meshRef = useRef<Mesh>(null);
  const [isSelected, setIsSelected] = useState(false);

  useFrame(() => {
    if (meshRef.current && isSelected) {
      meshRef.current.material.emissive.setHex(0x00ffff);
      meshRef.current.material.emissiveIntensity = 0.5;
    } else if (meshRef.current) {
      meshRef.current.material.emissiveIntensity = 0;
    }
  });

  const handleClick = () => {
    setIsSelected(!isSelected);
    onSelect(id);
  };

  return (
    <mesh
      ref={meshRef}
      position={position}
      rotation={rotation}
      scale={scale}
      onClick={handleClick}
      castShadow
      receiveShadow
    >
      {type === "furniture" ? (
        <boxGeometry args={[1, 1, 1]} />
      ) : (
        <sphereGeometry args={[0.5, 32, 32]} />
      )}
      <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
    </mesh>
  );
}
```

### 3.3 갤러리 커스터마이저 UI

**파일:** `client/src/components/UI/GalleryCustomizer.tsx`

```typescript
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";

interface GalleryCustomizerProps {
  galleryId: number;
  onUpdate: (colors: { floor: string; wall: string; ceiling: string }) => void;
}

export function GalleryCustomizer({ galleryId, onUpdate }: GalleryCustomizerProps) {
  const [floorColor, setFloorColor] = useState("#1a1a2e");
  const [wallColor, setWallColor] = useState("#16213e");
  const [ceilingColor, setCeilingColor] = useState("#0f3460");

  const updateGallery = trpc.gallery.update.useMutation();

  const handleSave = async () => {
    await updateGallery.mutateAsync({
      id: galleryId,
      floorColor,
      wallColor,
      ceilingColor,
    });
    onUpdate({ floor: floorColor, wall: wallColor, ceiling: ceilingColor });
  };

  return (
    <div className="bg-gray-900 p-6 rounded-lg space-y-4">
      <h3 className="text-xl font-bold text-cyan-400">갤러리 커스터마이징</h3>

      <div>
        <Label htmlFor="floor-color" className="text-gray-300">바닥 색상</Label>
        <Input
          id="floor-color"
          type="color"
          value={floorColor}
          onChange={(e) => setFloorColor(e.target.value)}
          className="w-full h-10"
        />
      </div>

      <div>
        <Label htmlFor="wall-color" className="text-gray-300">벽 색상</Label>
        <Input
          id="wall-color"
          type="color"
          value={wallColor}
          onChange={(e) => setWallColor(e.target.value)}
          className="w-full h-10"
        />
      </div>

      <div>
        <Label htmlFor="ceiling-color" className="text-gray-300">천장 색상</Label>
        <Input
          id="ceiling-color"
          type="color"
          value={ceilingColor}
          onChange={(e) => setCeilingColor(e.target.value)}
          className="w-full h-10"
        />
      </div>

      <Button
        onClick={handleSave}
        className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-bold"
        disabled={updateGallery.isPending}
      >
        {updateGallery.isPending ? "저장 중..." : "저장"}
      </Button>
    </div>
  );
}
```

---

## Phase 4: 작품 업로드 & 배치 (1.5주)

### 4.1 작품 업로드 UI

**파일:** `client/src/pages/ArtworkUpload.tsx`

```typescript
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { storagePut } from "@/lib/storage";

export default function ArtworkUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [galleryId, setGalleryId] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const uploadArtwork = trpc.artwork.upload.useMutation();
  const analyzeArtwork = trpc.artwork.analyze.useMutation();

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !title || !galleryId) return;

    setIsUploading(true);

    try {
      // 1. 이미지를 S3에 업로드
      const fileBuffer = await file.arrayBuffer();
      const { url } = await storagePut(
        `artworks/${Date.now()}-${file.name}`,
        new Uint8Array(fileBuffer),
        file.type
      );

      // 2. AI 분석 요청
      const analysis = await analyzeArtwork.mutateAsync({ imageUrl: url });

      // 3. 작품 저장
      await uploadArtwork.mutateAsync({
        galleryId: parseInt(galleryId),
        title,
        description,
        imageUrl: url,
        themeAnalysis: analysis,
      });

      alert("작품이 업로드되었습니다!");
      setFile(null);
      setTitle("");
      setDescription("");
    } catch (error) {
      console.error("Upload failed:", error);
      alert("업로드 실패");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-midnight-blue via-violet-900 to-black p-8">
      <div className="max-w-2xl mx-auto bg-gray-900 rounded-lg p-8">
        <h1 className="text-3xl font-bold text-cyan-400 mb-8">작품 업로드</h1>

        <form onSubmit={handleUpload} className="space-y-6">
          <div>
            <Label htmlFor="title" className="text-gray-300">제목</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="작품 제목"
              className="bg-gray-800 border-gray-700 text-white"
              required
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-gray-300">설명</Label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="작품 설명"
              className="w-full bg-gray-800 border border-gray-700 text-white rounded p-2"
              rows={4}
            />
          </div>

          <div>
            <Label htmlFor="file" className="text-gray-300">이미지</Label>
            <Input
              id="file"
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="bg-gray-800 border-gray-700 text-white"
              required
            />
          </div>

          <Button
            type="submit"
            disabled={isUploading}
            className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-bold"
          >
            {isUploading ? "업로드 중..." : "업로드"}
          </Button>
        </form>
      </div>
    </div>
  );
}
```

### 4.2 파티클 이펙트 시스템

**파일:** `client/src/components/3D/ParticleSystem.tsx`

```typescript
import { useRef, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface ParticleSystemProps {
  position: [number, number, number];
  color: string;
  speed: number;
  spread: number;
  lifetime: number;
}

export function ParticleSystem({
  position,
  color,
  speed,
  spread,
  lifetime,
}: ParticleSystemProps) {
  const particlesRef = useRef<THREE.Points>(null);
  const particleCount = 300;
  const particles = useRef<{
    position: Float32Array;
    velocity: Float32Array;
    age: number[];
  }>({
    position: new Float32Array(particleCount * 3),
    velocity: new Float32Array(particleCount * 3),
    age: Array(particleCount).fill(0),
  });

  useEffect(() => {
    // 파티클 초기화
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      particles.current.position[i3] = (Math.random() - 0.5) * spread;
      particles.current.position[i3 + 1] = 0;
      particles.current.position[i3 + 2] = (Math.random() - 0.5) * spread;

      particles.current.velocity[i3] = (Math.random() - 0.5) * speed;
      particles.current.velocity[i3 + 1] = Math.random() * speed;
      particles.current.velocity[i3 + 2] = (Math.random() - 0.5) * speed;

      particles.current.age[i] = 0;
    }

    if (particlesRef.current) {
      particlesRef.current.geometry.setAttribute(
        "position",
        new THREE.BufferAttribute(particles.current.position, 3)
      );
    }
  }, []);

  useFrame(() => {
    if (!particlesRef.current) return;

    const posAttr = particlesRef.current.geometry.getAttribute("position") as THREE.BufferAttribute;
    const pos = posAttr.array as Float32Array;

    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;

      // 중력 적용
      particles.current.velocity[i3 + 1] -= 0.01;

      // 위치 업데이트
      pos[i3] += particles.current.velocity[i3];
      pos[i3 + 1] += particles.current.velocity[i3 + 1];
      pos[i3 + 2] += particles.current.velocity[i3 + 2];

      // 나이 증가
      particles.current.age[i]++;

      // 수명 종료 시 리셋
      if (particles.current.age[i] > lifetime * 60) {
        pos[i3] = (Math.random() - 0.5) * spread;
        pos[i3 + 1] = 0;
        pos[i3 + 2] = (Math.random() - 0.5) * spread;
        particles.current.age[i] = 0;
      }
    }

    posAttr.needsUpdate = true;
  });

  return (
    <group position={position}>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={particleCount}
            array={particles.current.position}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.1}
          color={color}
          sizeAttenuation
          transparent
          opacity={0.8}
        />
      </points>
    </group>
  );
}
```

---

## Phase 5: AI 테마 분석 & 자동 생성 (1.5주)

### 5.1 LLM 기반 이미지 분석

**파일:** `server/routers.ts` - artwork 라우터 추가

```typescript
import { invokeLLM } from "./_core/llm";

export const analyzeArtwork = protectedProcedure
  .input(z.object({ imageUrl: z.string() }))
  .mutation(async ({ input }) => {
    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: `You are an expert art analyst. Analyze the provided artwork image and extract:
1. Dominant colors (top 3, in HEX format like #FF6B9D)
2. Mood (e.g., "dreamy, ethereal", "dark, mysterious", "vibrant, energetic")
3. Style (e.g., "impressionist", "abstract", "surreal", "minimalist")
4. Recommended lighting (type: "soft", "dramatic", "ambient", "neon"; color in HEX; intensity 0-1)
5. Recommended particle effects (color in HEX, speed 0-5, spread 0-90)

Return ONLY valid JSON with no markdown formatting.`,
        },
        {
          role: "user",
          content: [
            {
              type: "image_url",
              image_url: { url: input.imageUrl, detail: "high" },
            },
          ],
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "artwork_analysis",
          strict: true,
          schema: {
            type: "object",
            properties: {
              dominantColors: {
                type: "array",
                items: { type: "string" },
                description: "Top 3 colors in HEX format",
              },
              mood: {
                type: "string",
                description: "Artwork mood/atmosphere",
              },
              style: {
                type: "string",
                description: "Art style",
              },
              lighting: {
                type: "object",
                properties: {
                  type: {
                    type: "string",
                    enum: ["soft", "dramatic", "ambient", "neon"],
                  },
                  color: { type: "string" },
                  intensity: { type: "number", minimum: 0, maximum: 1 },
                },
                required: ["type", "color", "intensity"],
              },
              particles: {
                type: "object",
                properties: {
                  color: { type: "string" },
                  speed: { type: "number", minimum: 0, maximum: 5 },
                  spread: { type: "number", minimum: 0, maximum: 90 },
                },
                required: ["color", "speed", "spread"],
              },
            },
            required: [
              "dominantColors",
              "mood",
              "style",
              "lighting",
              "particles",
            ],
            additionalProperties: false,
          },
        },
      },
    });

    return JSON.parse(response.choices[0].message.content);
  });
```

### 5.2 테마 추천 UI

**파일:** `client/src/components/UI/ThemeRecommender.tsx`

```typescript
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface ThemeRecommenderProps {
  analysis: {
    dominantColors: string[];
    mood: string;
    style: string;
    lighting: { type: string; color: string; intensity: number };
    particles: { color: string; speed: number; spread: number };
  };
  onApply: (theme: any) => void;
}

export function ThemeRecommender({ analysis, onApply }: ThemeRecommenderProps) {
  const [selectedTheme, setSelectedTheme] = useState(analysis);

  return (
    <div className="bg-gray-900 p-6 rounded-lg space-y-4">
      <h3 className="text-xl font-bold text-cyan-400">AI 테마 추천</h3>

      <div className="space-y-2">
        <p className="text-gray-300">
          <strong>분위기:</strong> {analysis.mood}
        </p>
        <p className="text-gray-300">
          <strong>스타일:</strong> {analysis.style}
        </p>
        <p className="text-gray-300">
          <strong>주요 색상:</strong>
        </p>
        <div className="flex gap-2">
          {analysis.dominantColors.map((color, i) => (
            <div
              key={i}
              className="w-8 h-8 rounded border border-gray-700"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <p className="text-gray-300">
          <strong>추천 조명:</strong> {analysis.lighting.type}
        </p>
        <p className="text-gray-300">
          <strong>추천 파티클:</strong> 속도 {analysis.particles.speed}, 확산 {analysis.particles.spread}°
        </p>
      </div>

      <Button
        onClick={() => onApply(selectedTheme)}
        className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-bold"
      >
        이 테마 적용
      </Button>
    </div>
  );
}
```

---

## 다음 단계

이 가이드는 Phase 1-5까지의 상세 구현 방법을 제시합니다. Phase 6-9는 유사한 패턴으로 진행되며, 각 Phase 완료 후 테스트 및 최적화가 필수입니다.

**주요 체크포인트:**
- Phase 2 완료: 마을 기본 구조 및 건물 진입 기능
- Phase 4 완료: 작품 업로드 및 3D 배치
- Phase 5 완료: AI 테마 분석 및 자동 생성
- Phase 9 완료: 베타 출시 준비

