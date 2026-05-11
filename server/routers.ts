import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { z } from "zod";
import { nanoid } from "nanoid";
import { getSessionCookieOptions } from "./_core/cookies";
import { invokeLLM } from "./_core/llm";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { createArtwork, createGallery, getGalleryForViewer, getGalleryOwnedByUser, listArtworksForGallery, listGalleriesForOwner, listPublicGalleries, updateGallerySettings } from "./db";
import { storagePut } from "./storage";

const visibilitySchema = z.enum(["private", "public", "unlisted"]);
const roomStyleSchema = z.enum(["nebula", "paintRiver", "cloudArchive", "lunarStage"]);

const defaultThemePresets = [
  {
    id: "paint-river",
    title: "흘러나온 물감의 강",
    artworkTitle: "Aqua Bloom",
    artworkMedium: "디지털 수채, 2026",
    artworkVisual: "radial-gradient(circle at 32% 28%, #eaffff 0 8%, transparent 19%), linear-gradient(135deg, #00e7ff 0%, #5b7dff 42%, #b76cff 72%, #f7c7ff 100%)",
    artworkCaption: "푸른 꽃잎이 물처럼 흘러 바닥의 빛 강으로 번지는 작품",
    description: "시안과 라벤더가 바닥으로 쏟아지는 샘플 작품 테마입니다.",
    dominantColors: ["#00e7ff", "#b76cff", "#f7c7ff"],
    lighting: "낮은 시안 포인트 라이트와 보라색 후광을 섞어 바닥 반사를 강조합니다.",
    particles: "작품 프레임에서 작은 물감 방울이 느리게 흘러나와 강처럼 이어집니다.",
    atmosphere: "방 안에 축축한 별빛과 유리막 같은 반사를 만드는 몽환적 분위기",
    mood: "fluid-dream",
    style: "glassy surrealism",
    lightingConfig: { type: "rim", intensity: 1.18, spread: 0.58 },
    particleConfig: { speed: 0.9, spread: 1.18, density: 1.0 },
  },
  {
    id: "pink-fog",
    title: "분홍 성운 안개",
    artworkTitle: "Velvet Nebula",
    artworkMedium: "혼합 미디어 콜라주, 2026",
    artworkVisual: "radial-gradient(circle at 62% 34%, #ffd1f2 0 12%, transparent 30%), radial-gradient(circle at 28% 72%, #ff5ec4 0 9%, transparent 28%), linear-gradient(145deg, #32124f 0%, #8f2fb8 48%, #ffd1f2 100%)",
    artworkCaption: "벨벳처럼 부드러운 분홍 성운이 벽과 천장으로 확장되는 작품",
    description: "마젠타 구름과 부드러운 구체 조각이 떠다니는 감정적 테마입니다.",
    dominantColors: ["#ff5ec4", "#ffd1f2", "#32124f"],
    lighting: "작품 주변은 핑크 림라이트, 천장은 낮은 보라색 앰비언트로 설정합니다.",
    particles: "미세한 별가루가 구름처럼 흩어지고 사용자의 시선 방향으로 천천히 움직입니다.",
    atmosphere: "부드러운 안개와 벨벳 같은 그림자가 있는 초현실적 전시실",
    mood: "velvet-nebula",
    style: "soft cosmic collage",
    lightingConfig: { type: "ambient", intensity: 0.96, spread: 0.78 },
    particleConfig: { speed: 0.62, spread: 1.42, density: 1.12 },
  },
  {
    id: "gold-dust",
    title: "금빛 기억의 행성",
    artworkTitle: "Solar Letter",
    artworkMedium: "빛 드로잉, 2026",
    artworkVisual: "radial-gradient(circle at 50% 46%, #fff2bd 0 13%, transparent 27%), radial-gradient(circle at 78% 24%, #00e7ff 0 5%, transparent 18%), linear-gradient(135deg, #241319 0%, #956f2d 42%, #ffe08a 100%)",
    artworkCaption: "편지 조각이 금빛 행성으로 변해 작은 플라네타리움을 만드는 작품",
    description: "노란 별가루와 작은 행성이 작품에서 튀어나오는 밝은 테마입니다.",
    dominantColors: ["#ffe08a", "#fff2bd", "#00e7ff"],
    lighting: "중앙 무대 위 따뜻한 금빛 스포트라이트와 차가운 시안 보조광을 대비시킵니다.",
    particles: "작은 금색 파편이 편지 조각처럼 회전하며 관람 동선을 따라 떠오릅니다.",
    atmosphere: "따뜻한 기억과 차가운 우주가 겹친 작은 플라네타리움 느낌",
    mood: "solar-memory",
    style: "planetarium light drawing",
    lightingConfig: { type: "spot", intensity: 1.34, spread: 0.46 },
    particleConfig: { speed: 1.15, spread: 0.82, density: 0.92 },
  },
] as const;

function dataUrlToBuffer(dataUrl: string) {
  const match = dataUrl.match(/^data:([-\w/+.;=]+);base64,(.+)$/);
  if (!match?.[1] || !match[2]) {
    throw new TRPCError({ code: "BAD_REQUEST", message: "이미지 데이터 형식이 올바르지 않습니다." });
  }

  return {
    mimeType: match[1],
    buffer: Buffer.from(match[2], "base64"),
  };
}

function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

function buildFallbackTheme(title: string, description?: string | null) {
  const text = `${title} ${description ?? ""}`.toLowerCase();
  const warm = /sun|gold|yellow|빛|태양|금|노랑|따뜻/.test(text);
  const dreamy = /pink|rose|love|dream|분홍|사랑|꿈|구름/.test(text);
  const preset = warm ? defaultThemePresets[2] : dreamy ? defaultThemePresets[1] : defaultThemePresets[0];

  return {
    name: preset.title,
    summary: `${preset.artworkTitle} 샘플과 유사한 색감으로 자동 구성한 초기 테마입니다.`,
    dominantColors: [...preset.dominantColors],
    lighting: preset.lighting,
    particles: preset.particles,
    atmosphere: preset.atmosphere,
    mood: preset.mood,
    style: preset.style,
    spatialObjects: ["중앙 감정 구체", "떠다니는 조각", "작품 포탈 프레임"],
    lightingConfig: preset.lightingConfig,
    particleConfig: preset.particleConfig,
  };
}

async function recommendThemeFromImage(input: { title: string; description?: string | null; dataUrl?: string | null }) {
  try {
    const content = input.dataUrl
      ? [
          { type: "text" as const, text: `작품 제목: ${input.title}\n작품 설명: ${input.description ?? "없음"}\n이 이미지를 DreamScape의 3D 갤러리 공간으로 번역해 주세요. 반드시 조명, 파티클, 공간 분위기 3가지를 포함하세요.` },
          { type: "image_url" as const, image_url: { url: input.dataUrl, detail: "low" as const } },
        ]
      : `작품 제목: ${input.title}\n작품 설명: ${input.description ?? "없음"}\n이 작품 정보를 DreamScape의 3D 갤러리 공간으로 번역해 주세요. 반드시 조명, 파티클, 공간 분위기 3가지를 포함하세요.`;

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content: "당신은 초현실적 3D 전시 공간을 설계하는 아트 디렉터입니다. 비개발자 작가가 이해할 수 있는 한국어로 간결하게 JSON만 반환합니다. mood/style은 짧은 영문 슬러그 또는 스타일명으로, lightingConfig와 particleConfig는 실제 렌더링에 쓰일 수 있는 숫자 범위로 반환합니다.",
        },
        { role: "user", content },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "dreamscape_theme_recommendation",
          strict: true,
          schema: {
            type: "object",
            properties: {
              name: { type: "string" },
              summary: { type: "string" },
              dominantColors: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 5 },
              lighting: { type: "string" },
              particles: { type: "string" },
              atmosphere: { type: "string" },
              mood: { type: "string" },
              style: { type: "string" },
              spatialObjects: { type: "array", items: { type: "string" }, minItems: 3, maxItems: 6 },
              lightingConfig: {
                type: "object",
                properties: {
                  type: { type: "string", enum: ["ambient", "rim", "spot", "mixed"] },
                  intensity: { type: "number", minimum: 0.4, maximum: 1.6 },
                  spread: { type: "number", minimum: 0.2, maximum: 1.8 },
                },
                required: ["type", "intensity", "spread"],
                additionalProperties: false,
              },
              particleConfig: {
                type: "object",
                properties: {
                  speed: { type: "number", minimum: 0.2, maximum: 1.8 },
                  spread: { type: "number", minimum: 0.4, maximum: 1.8 },
                  density: { type: "number", minimum: 0.5, maximum: 1.5 },
                },
                required: ["speed", "spread", "density"],
                additionalProperties: false,
              },
            },
            required: ["name", "summary", "dominantColors", "lighting", "particles", "atmosphere", "mood", "style", "spatialObjects", "lightingConfig", "particleConfig"],
            additionalProperties: false,
          },
        },
      },
    });

    const contentText = response.choices?.[0]?.message?.content;
    if (typeof contentText !== "string") return buildFallbackTheme(input.title, input.description);
    return JSON.parse(contentText) as ReturnType<typeof buildFallbackTheme>;
  } catch (error) {
    console.warn("[LLM] Theme recommendation fallback used:", error);
    return buildFallbackTheme(input.title, input.description);
  }
}

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  gallery: router({
    sampleThemes: publicProcedure.query(() => defaultThemePresets),
    listPublic: publicProcedure.query(() => listPublicGalleries()),
    listMine: protectedProcedure.query(({ ctx }) => listGalleriesForOwner(ctx.user.id)),
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(2).max(160),
        description: z.string().max(1200).optional().nullable(),
        visibility: visibilitySchema.default("private"),
        roomStyle: roomStyleSchema.default("paintRiver"),
      }))
      .mutation(({ ctx, input }) => createGallery({
        ownerId: ctx.user.id,
        slug: `${input.title.toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-").replace(/^-|-$/g, "").slice(0, 44) || "gallery"}-${nanoid(7)}`,
        title: input.title,
        description: input.description ?? null,
        visibility: input.visibility,
        roomStyle: input.roomStyle,
        themePreset: JSON.stringify(defaultThemePresets[0]),
      })),
    updateSettings: protectedProcedure
      .input(z.object({
        galleryId: z.number().int().positive(),
        title: z.string().min(2).max(160).optional(),
        description: z.string().max(1200).optional().nullable(),
        visibility: visibilitySchema.optional(),
        roomStyle: roomStyleSchema.optional(),
        themePreset: z.string().max(6000).optional().nullable(),
      }))
      .mutation(({ ctx, input }) => updateGallerySettings({ ownerId: ctx.user.id, ...input })),
    get: publicProcedure
      .input(z.object({ galleryId: z.number().int().positive() }))
      .query(async ({ ctx, input }) => {
        const gallery = await getGalleryForViewer(input.galleryId, ctx.user?.id);
        if (!gallery) {
          return {
            gallery: null,
            artworks: [],
            themePreset: defaultThemePresets[0],
          };
        }
        const artworks = await listArtworksForGallery(gallery.id);
        return {
          gallery,
          artworks,
          themePreset: safeJsonParse(gallery.themePreset, defaultThemePresets[0]),
        };
      }),
  }),

  artwork: router({
    analyzeTheme: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(160),
        description: z.string().max(1200).optional().nullable(),
        dataUrl: z.string().max(8_000_000).optional().nullable(),
      }))
      .mutation(({ input }) => recommendThemeFromImage(input)),
    upload: protectedProcedure
      .input(z.object({
        galleryId: z.number().int().positive(),
        title: z.string().min(1).max(160),
        description: z.string().max(1200).optional().nullable(),
        artistNote: z.string().max(1200).optional().nullable(),
        fileName: z.string().min(1).max(220),
        mimeType: z.string().regex(/^image\/(png|jpe?g|webp|gif)$/i),
        dataUrl: z.string().max(8_000_000),
      }))
      .mutation(async ({ ctx, input }) => {
        const gallery = await getGalleryOwnedByUser(input.galleryId, ctx.user.id);
        if (!gallery) {
          throw new TRPCError({ code: "FORBIDDEN", message: "내 갤러리에만 작품을 업로드할 수 있습니다." });
        }

        const { buffer, mimeType } = dataUrlToBuffer(input.dataUrl);
        if (mimeType !== input.mimeType) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "이미지 MIME 타입이 일치하지 않습니다." });
        }
        if (buffer.byteLength > 5 * 1024 * 1024) {
          throw new TRPCError({ code: "PAYLOAD_TOO_LARGE", message: "이미지는 5MB 이하로 업로드해 주세요." });
        }

        const extension = input.fileName.split(".").pop()?.toLowerCase() || "png";
        const stored = await storagePut(`artworks/${ctx.user.id}/${Date.now()}.${extension}`, buffer, mimeType);
        const theme = await recommendThemeFromImage({ title: input.title, description: input.description, dataUrl: input.dataUrl });

        const artwork = await createArtwork({
          galleryId: input.galleryId,
          ownerId: ctx.user.id,
          title: input.title,
          description: input.description ?? null,
          artistNote: input.artistNote ?? null,
          imageUrl: stored.url,
          imageKey: stored.key,
          mimeType,
          dominantColors: JSON.stringify(theme.dominantColors),
          mood: theme.mood ?? theme.name,
          themeRecommendation: JSON.stringify(theme),
        });

        await updateGallerySettings({
          galleryId: gallery.id,
          ownerId: ctx.user.id,
          themePreset: JSON.stringify(theme),
        });

        return { artwork, theme };
      }),
  }),
});

export type AppRouter = typeof appRouter;
