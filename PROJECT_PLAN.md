# DreamScape: 가상 전시 갤러리 플랫폼 - 개발 계획서

## 프로젝트 개요

**프로젝트명:** DreamScape (가상 전시 갤러리 플랫폼)  
**목표:** Three.js / React Three Fiber 기반의 로우 폴리 3D 마을 세계관 안에서 작가들이 자신만의 갤러리를 꾸미고, 작품을 거래하며, 아바타로 다른 유저와 소통할 수 있는 몰입형 우주 감성의 인터랙티브 아트 플랫폼

---

## 기술 스택

### 프론트엔드
- **3D 엔진:** React Three Fiber (Three.js 래퍼) + Three.js
- **UI 프레임워크:** React 19 + Tailwind CSS 4
- **상태 관리:** TanStack React Query + tRPC
- **3D 컨트롤:** drei (orbit controls, model loader)
- **파티클/이펙트:** Three.js 기본 + custom shaders
- **모델 포맷:** glTF/glB (Blender 내보내기)

### 백엔드
- **런타임:** Node.js + Express 4
- **API:** tRPC 11 (type-safe RPC)
- **데이터베이스:** MySQL/TiDB
- **ORM:** Drizzle ORM
- **인증:** Manus OAuth

### AI/ML 통합
- **이미지 분석:** Manus Built-in LLM (색감·분위기·스타일 분석)
- **테마 생성:** 프롬프트 기반 조명·파티클 설정 생성

### 배포
- **호스팅:** Manus WebDev (자동 배포)
- **스토리지:** S3 (이미지, 모델 파일)

---

## 핵심 아키텍처

### 1. 3D 월드 구조
```
DreamScape World
├── Main Town (로우 폴리 마을)
│   ├── Main Gallery Building (메인 갤러리)
│   ├── User Gallery Buildings (유저 갤러리들)
│   ├── Cafe Building (카페)
│   ├── Fashion Shop Building (의상 가게)
│   ├── Plaza (광장)
│   └── Pathways (경로)
├── Individual Gallery Spaces (개인 갤러리 인테리어)
│   ├── Room Layout (방 배치)
│   ├── Wall/Floor/Ceiling (벽/바닥/천장)
│   ├── Furniture & Props (가구 및 소품)
│   ├── Artwork Display (작품 배치)
│   └── Particle Effects (파티클 이펙트)
└── User Avatar System (아바타 시스템)
```

### 2. 데이터 모델 (Drizzle Schema)
```
Users
├── id, openId, name, email, role
├── avatarModel (glB URL)
├── avatarColor, avatarStyle
└── createdAt, updatedAt

Galleries
├── id, userId, name, description
├── isPublic, theme, lighting
├── floorColor, wallColor, ceilingColor
├── particleConfig (JSON)
└── createdAt, updatedAt

GalleryItems
├── id, galleryId, itemType (artwork|furniture|prop)
├── assetUrl (S3), position (x,y,z), rotation, scale
├── metadata (JSON)
└── createdAt, updatedAt

Artworks
├── id, userId, galleryId, title, description
├── imageUrl (S3), artistNotes
├── themeAnalysis (AI 분석 결과)
├── price, isForSale
└── createdAt, updatedAt

Transactions
├── id, buyerId, sellerId, artworkId
├── price, status (pending|completed|cancelled)
└── createdAt, updatedAt

UserChats
├── id, senderId, recipientId, message
├── timestamp
└── isRead

UserAvatars
├── id, userId, modelUrl, colorHex, personality
└── createdAt, updatedAt
```

### 3. 주요 페이지 구조
```
/
├── Landing (인증 전)
├── /dashboard (인증 후 - 내 갤러리 관리)
├── /gallery/:galleryId (갤러리 3D 뷰)
├── /world (마을 3D 월드맵)
├── /profile/:userId (작가 프로필)
├── /gallery-editor/:galleryId (갤러리 커스터마이징)
├── /artwork-upload (작품 업로드)
├── /marketplace (작품 거래)
├── /chat/:userId (1:1 채팅)
└── /settings (사용자 설정)
```

---

## 개발 단계별 로드맵

### Phase 1: 기초 인프라 & 인증 (1주)
- [x] 프로젝트 초기화 (React + Express + tRPC + Drizzle)
- [ ] Manus OAuth 통합 및 테스트
- [ ] 데이터베이스 스키마 설계 및 마이그레이션
- [ ] 기본 라우팅 및 레이아웃 구성
- [ ] 사용자 프로필 기본 페이지

### Phase 2: 3D 기초 & 로우 폴리 마을 (2주)
- [ ] React Three Fiber 환경 설정
- [ ] 로우 폴리 마을 기본 구조 (광장, 건물 배치)
- [ ] 카메라 컨트롤 (orbit controls, WASD 이동)
- [ ] 건물 클릭 시 갤러리 진입 기능
- [ ] 마을 라이팅 및 스카이박스 (우주 감성)

### Phase 3: 개인 갤러리 인테리어 (2주)
- [ ] 갤러리 방 기본 구조 (벽/바닥/천장)
- [ ] 색상 커스터마이징 UI
- [ ] 기본 가구 에셋 (벤치, 의자, 프레임 등)
- [ ] 드래그 앤 드롭으로 가구 배치
- [ ] 갤러리 저장 및 로드

### Phase 4: 작품 업로드 & 배치 (1.5주)
- [ ] 이미지 업로드 (S3)
- [ ] 3D 공간에 작품 배치
- [ ] 작품 상세 정보 팝업
- [ ] 파티클 이펙트 기본 구현 (작품에서 쏟아지는 효과)

### Phase 5: AI 테마 분석 & 자동 생성 (1.5주)
- [ ] LLM 기반 이미지 분석 (색감, 분위기, 스타일)
- [ ] 조명 설정 자동 생성
- [ ] 파티클 이펙트 자동 생성
- [ ] 공간 분위기 테마 추천

### Phase 6: 아바타 & 소셜 기능 (1.5주)
- [ ] 아바타 커스터마이징 UI
- [ ] 마을에서 아바타 표시
- [ ] 1:1 채팅 기능
- [ ] 사용자 프로필 페이지

### Phase 7: 작품 거래 & 마켓플레이스 (1주)
- [ ] 작품 판매 설정
- [ ] 마켓플레이스 UI
- [ ] 거래 로직 (결제 통합 - Stripe)
- [ ] 거래 이력 조회

### Phase 8: 메인 갤러리 & 의뢰 기능 (1주)
- [ ] 메인 갤러리 건물 구현
- [ ] 갤러리 의뢰 시스템
- [ ] 의뢰 관리 대시보드

### Phase 9: 폴리싱 & 최적화 (1주)
- [ ] 모바일 반응형 테스트
- [ ] 성능 최적화 (LOD, 모델 압축)
- [ ] 로딩 상태 개선
- [ ] 버그 수정 및 UX 개선

---

## 핵심 기술 구현 전략

### 1. 3D 렌더링 최적화
- **로우 폴리 에셋:** 각 건물/가구 200-500 폴리곤 이하
- **인스턴싱:** 반복되는 객체는 Three.js InstancedMesh 사용
- **LOD (Level of Detail):** 거리에 따른 모델 교체
- **텍스처 아틀라싱:** 여러 텍스처를 하나로 합쳐 드로우콜 감소

### 2. 파티클 이펙트 (핵심 연출)
```javascript
// 작품에서 쏟아지는 파티클 이펙트
- 파티클 수: 100-500개 (성능에 따라 조절)
- 색상: 작품 이미지에서 추출한 주요 색상
- 이동: 중력 + 바람 시뮬레이션
- 라이프타임: 2-5초
- 쉐이더: 커스텀 vertex/fragment shader로 글로우 효과
```

### 3. AI 테마 분석 플로우
```
사용자 작품 업로드
  ↓
이미지 → LLM 분석 (색감, 분위기, 스타일)
  ↓
결과 JSON 파싱:
{
  "dominantColors": ["#FF6B9D", "#C44569"],
  "mood": "dreamy, ethereal",
  "style": "impressionist",
  "lighting": {
    "type": "soft",
    "color": "#FFB6D9",
    "intensity": 0.7
  },
  "particles": {
    "color": "#FF6B9D",
    "speed": 2.5,
    "spread": 45
  }
}
  ↓
갤러리 자동 설정 적용
```

### 4. 모바일 반응형 전략
- **터치 컨트롤:** 두 손가락 드래그로 카메라 회전
- **UI 스케일:** 화면 크기에 따른 버튼 크기 조정
- **성능:** 모바일에서 파티클 수 감소 (50-200개)
- **뷰포트:** 세로/가로 모드 자동 감지

### 5. 사용자 생성 콘텐츠 (UGC) 관리
- **glTF/glB 모델:** Blender에서 내보낸 모델 업로드
- **검증:** 파일 크기 제한 (10MB), 폴리곤 수 제한 (50K 이하)
- **S3 저장:** 모든 에셋은 S3에 저장, CDN 캐싱

---

## 데이터 흐름 예시

### 갤러리 방문 플로우
```
1. 사용자가 마을에서 갤러리 건물 클릭
2. 갤러리 ID 조회 → tRPC 호출
3. 갤러리 데이터 로드 (색상, 가구, 작품 배치)
4. 3D 씬 생성 (벽/바닥/천장 생성, 가구 배치, 작품 로드)
5. 카메라 초기 위치 설정
6. 사용자가 마우스/터치로 탐색
7. 작품 클릭 → 상세 정보 팝업 표시
```

### 작품 업로드 플로우
```
1. 사용자가 작품 이미지 선택
2. 이미지 S3 업로드
3. LLM 분석 요청 (색감, 분위기, 스타일)
4. AI 결과 기반 갤러리 테마 추천
5. 사용자가 테마 선택 또는 커스터마이징
6. 갤러리에 작품 배치
7. 파티클 이펙트 실시간 미리보기
8. 저장
```

---

## 성능 목표

| 지표 | 목표 | 달성 방법 |
|------|------|---------|
| 초기 로딩 | < 3초 | 코드 스플리팅, 모델 압축 |
| 마을 FPS | 60 FPS (데스크톱), 30 FPS (모바일) | LOD, 인스턴싱, 파티클 최적화 |
| 갤러리 로딩 | < 1초 | 캐싱, 프리페칭 |
| 번들 크기 | < 500KB (gzip) | 트리 쉐이킹, 동적 임포트 |

---

## 보안 & 규정

- **인증:** Manus OAuth (안전한 세션 관리)
- **권한:** 갤러리 소유자만 수정 가능 (백엔드 검증)
- **파일 검증:** 업로드 파일 타입 및 크기 검증
- **XSS 방지:** React 기본 escape + sanitize 라이브러리
- **CORS:** API 엔드포인트 CORS 설정

---

## 마일스톤 & 체크포인트

| 마일스톤 | 예상 날짜 | 체크리스트 |
|---------|---------|----------|
| Phase 1-2 완료 | Week 3 | 마을 기본 구조, 건물 진입 |
| Phase 3-4 완료 | Week 5 | 갤러리 인테리어, 작품 배치 |
| Phase 5-6 완료 | Week 7 | AI 테마, 아바타, 채팅 |
| Phase 7-8 완료 | Week 8 | 거래, 메인 갤러리 |
| Phase 9 완료 | Week 9 | 베타 출시 준비 |

---

## 리스크 & 완화 전략

| 리스크 | 영향 | 완화 전략 |
|-------|------|---------|
| 3D 성능 저하 (모바일) | 높음 | 조기 성능 테스트, LOD 구현 |
| AI 분석 정확도 | 중간 | 프롬프트 튜닝, 사용자 피드백 |
| 모델 로딩 지연 | 중간 | 프리로딩, 캐싱 전략 |
| 사용자 생성 콘텐츠 품질 | 낮음 | 검증 규칙, 커뮤니티 가이드라인 |

---

## 다음 단계

1. **Phase 1 시작:** Manus OAuth 통합 및 DB 스키마 구현
2. **Phase 2 시작:** React Three Fiber 환경 설정 및 로우 폴리 마을 기본 구조
3. **지속적 테스트:** 각 Phase 완료 후 모바일/데스크톱 테스트
4. **커뮤니티 피드백:** 베타 테스터 모집 및 피드백 수집

