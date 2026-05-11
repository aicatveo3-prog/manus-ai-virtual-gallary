import { beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const invokeLLMMock = vi.fn();
const galleryDbMock = vi.hoisted(() => ({
  nextId: 1,
  galleries: [] as Array<Record<string, unknown>>,
  listGalleriesForOwner: vi.fn(),
  createGallery: vi.fn(),
  updateGallerySettings: vi.fn(),
  getGalleryForViewer: vi.fn(),
  listArtworksForGallery: vi.fn(),
  listPublicGalleries: vi.fn(),
  getGalleryOwnedByUser: vi.fn(),
  createArtwork: vi.fn(),
}));

vi.mock("./_core/llm", () => ({
  invokeLLM: invokeLLMMock,
}));

vi.mock("./db", () => ({
  listGalleriesForOwner: galleryDbMock.listGalleriesForOwner,
  createGallery: galleryDbMock.createGallery,
  updateGallerySettings: galleryDbMock.updateGallerySettings,
  getGalleryForViewer: galleryDbMock.getGalleryForViewer,
  listArtworksForGallery: galleryDbMock.listArtworksForGallery,
  listPublicGalleries: galleryDbMock.listPublicGalleries,
  getGalleryOwnedByUser: galleryDbMock.getGalleryOwnedByUser,
  createArtwork: galleryDbMock.createArtwork,
}));

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {} as TrpcContext["res"],
  };
}

function createAuthenticatedContext(): TrpcContext {
  return {
    ...createPublicContext(),
    user: {
      id: 1,
      openId: "theme-user",
      email: "theme@example.com",
      name: "Theme User",
      loginMethod: "manus",
      role: "user",
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    },
  };
}

describe("gallery theme experience", () => {
  beforeEach(() => {
    invokeLLMMock.mockReset();
    galleryDbMock.nextId = 1;
    galleryDbMock.galleries = [];
    galleryDbMock.listGalleriesForOwner.mockReset().mockImplementation(async (ownerId: number) =>
      galleryDbMock.galleries.filter((gallery) => gallery.ownerId === ownerId),
    );
    galleryDbMock.createGallery.mockReset().mockImplementation(async (input: Record<string, unknown>) => {
      const now = new Date();
      const gallery = {
        id: galleryDbMock.nextId++,
        createdAt: now,
        updatedAt: now,
        ...input,
      };
      galleryDbMock.galleries.push(gallery);
      return gallery;
    });
    galleryDbMock.updateGallerySettings.mockReset().mockImplementation(async (input: Record<string, unknown>) => {
      const gallery = galleryDbMock.galleries.find(
        (item) => item.id === input.galleryId && item.ownerId === input.ownerId,
      );
      if (!gallery) throw new Error("Gallery not found or permission denied");
      Object.assign(gallery, input, { id: input.galleryId, updatedAt: new Date() });
      return gallery;
    });
    galleryDbMock.getGalleryForViewer.mockReset().mockImplementation(async (galleryId: number, viewerId?: number) =>
      galleryDbMock.galleries.find((gallery) =>
        gallery.id === galleryId &&
        (gallery.ownerId === viewerId || gallery.visibility === "public" || gallery.visibility === "unlisted"),
      ),
    );
    galleryDbMock.listArtworksForGallery.mockReset().mockResolvedValue([]);
    galleryDbMock.listPublicGalleries.mockReset().mockImplementation(async () =>
      galleryDbMock.galleries.filter((gallery) => gallery.visibility === "public"),
    );
    galleryDbMock.getGalleryOwnedByUser.mockReset();
    galleryDbMock.createArtwork.mockReset();
  });

  it("exposes three sample artworks with structured render configs", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createPublicContext());

    const samples = await caller.gallery.sampleThemes();

    expect(samples).toHaveLength(3);
    expect(samples[0]).toMatchObject({
      artworkTitle: expect.any(String),
      artworkVisual: expect.any(String),
      dominantColors: expect.arrayContaining([expect.stringMatching(/^#/)]),
      mood: expect.any(String),
      style: expect.any(String),
      lightingConfig: {
        type: expect.any(String),
        intensity: expect.any(Number),
        spread: expect.any(Number),
      },
      particleConfig: {
        speed: expect.any(Number),
        spread: expect.any(Number),
        density: expect.any(Number),
      },
    });
  });

  it("returns AI theme recommendations with mood, style, lighting, and particle controls", async () => {
    invokeLLMMock.mockResolvedValueOnce({
      choices: [
        {
          message: {
            content: JSON.stringify({
              name: "푸른 기억의 방",
              summary: "푸른 붓결이 방의 벽과 바닥으로 흘러나오는 테마",
              dominantColors: ["#00e7ff", "#5b7dff", "#f7c7ff"],
              lighting: "시안 림라이트와 낮은 보라색 앰비언트를 혼합합니다.",
              particles: "작품 프레임에서 유리 조각 같은 파티클이 천천히 퍼집니다.",
              atmosphere: "물속에 잠긴 듯한 몽환적 갤러리",
              mood: "aqua-memory",
              style: "glass surrealism",
              spatialObjects: ["액체 조각", "빛의 강", "유리 포탈"],
              lightingConfig: { type: "rim", intensity: 1.2, spread: 0.7 },
              particleConfig: { speed: 0.8, spread: 1.3, density: 1.1 },
            }),
          },
        },
      ],
    });

    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createAuthenticatedContext());

    const theme = await caller.artwork.analyzeTheme({
      title: "Aqua Bloom",
      description: "푸른 꽃잎이 물처럼 흐르는 작품",
    });

    expect(theme).toMatchObject({
      mood: "aqua-memory",
      style: "glass surrealism",
      lightingConfig: { type: "rim", intensity: 1.2, spread: 0.7 },
      particleConfig: { speed: 0.8, spread: 1.3, density: 1.1 },
    });
    expect(theme.dominantColors).toHaveLength(3);
    expect(invokeLLMMock).toHaveBeenCalledTimes(1);
  });

  it("persists gallery visibility and room style through tRPC mutations and reloads them from the DB boundary", async () => {
    const { appRouter } = await import("./routers");
    const caller = appRouter.createCaller(createAuthenticatedContext());

    const created = await caller.gallery.create({
      title: "Reflected Archive",
      description: "테스트용 공개 갤러리",
      visibility: "private",
      roomStyle: "paintRiver",
    });

    const updated = await caller.gallery.updateSettings({
      galleryId: created.id as number,
      visibility: "public",
      roomStyle: "lunarStage",
    });
    const mine = await caller.gallery.listMine();
    const reloaded = await caller.gallery.get({ galleryId: created.id as number });

    expect(galleryDbMock.createGallery).toHaveBeenCalledWith(expect.objectContaining({
      ownerId: 1,
      visibility: "private",
      roomStyle: "paintRiver",
    }));
    expect(galleryDbMock.updateGallerySettings).toHaveBeenCalledWith(expect.objectContaining({
      ownerId: 1,
      galleryId: created.id,
      visibility: "public",
      roomStyle: "lunarStage",
    }));
    expect(updated).toMatchObject({ visibility: "public", roomStyle: "lunarStage" });
    expect(mine[0]).toMatchObject({ id: created.id, visibility: "public", roomStyle: "lunarStage" });
    expect(reloaded.gallery).toMatchObject({ id: created.id, visibility: "public", roomStyle: "lunarStage" });
    expect(reloaded.themePreset).toMatchObject({ id: "paint-river" });
  });
});
