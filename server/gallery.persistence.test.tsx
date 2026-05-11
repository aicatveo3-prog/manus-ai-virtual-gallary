/** @vitest-environment jsdom */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { eq } from "drizzle-orm";
import Dashboard from "../client/src/pages/Dashboard";
import { createGallery, getDb, getGalleryForViewer, getUserByOpenId, listGalleriesForOwner, updateGallerySettings, upsertUser } from "./db";
import { galleries, users } from "../drizzle/schema";

type DashboardGalleryMock = {
  id: number;
  title: string;
  description: string | null;
  visibility: "private" | "public" | "unlisted";
  roomStyle: "nebula" | "paintRiver" | "cloudArchive" | "lunarStage";
  updatedAt: Date;
};

const dashboardMock = vi.hoisted(() => ({
  setLocation: vi.fn(),
  invalidateCount: 0,
  storedGalleries: [
    {
      id: 991,
      title: "Persisted Glass Room",
      description: "재조회 후에도 설정이 유지되는지 검증하는 방",
      visibility: "private",
      roomStyle: "paintRiver",
      updatedAt: new Date("2026-05-11T00:00:00.000Z"),
    },
  ] as DashboardGalleryMock[],
}));

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({
    user: { id: 77, openId: "vitest-dashboard-owner", name: "Vitest Curator", role: "user" },
    logout: vi.fn(),
  }),
}));

vi.mock("wouter", () => ({
  useLocation: () => ["/dashboard", dashboardMock.setLocation] as const,
}));

vi.mock("sonner", () => ({
  toast: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({
      gallery: {
        listMine: {
          invalidate: async () => {
            dashboardMock.invalidateCount += 1;
          },
        },
      },
    }),
    gallery: {
      listMine: {
        useQuery: () => ({
          data: dashboardMock.storedGalleries,
          isLoading: false,
          error: null,
        }),
      },
      create: {
        useMutation: (options: { onSuccess?: (gallery: unknown) => Promise<void> | void }) => ({
          isPending: false,
          mutate: (input: { title: string; description: string | null; visibility: "private" | "public" | "unlisted"; roomStyle: "nebula" | "paintRiver" | "cloudArchive" | "lunarStage" }) => {
            const gallery = {
              id: 1200 + dashboardMock.storedGalleries.length,
              title: input.title,
              description: input.description,
              visibility: input.visibility,
              roomStyle: input.roomStyle,
              updatedAt: new Date("2026-05-11T00:10:00.000Z"),
            };
            dashboardMock.storedGalleries = [gallery, ...dashboardMock.storedGalleries];
            return options.onSuccess?.(gallery);
          },
        }),
      },
      updateSettings: {
        useMutation: (options: { onSuccess?: (gallery: unknown) => Promise<void> | void }) => ({
          isPending: false,
          mutate: (input: { galleryId: number; visibility?: "private" | "public" | "unlisted"; roomStyle?: "nebula" | "paintRiver" | "cloudArchive" | "lunarStage" }) => {
            dashboardMock.storedGalleries = dashboardMock.storedGalleries.map((gallery) => {
              if (gallery.id !== input.galleryId) return gallery;
              const { galleryId: _galleryId, ...settings } = input;
              return { ...gallery, ...settings, updatedAt: new Date("2026-05-11T00:20:00.000Z") };
            });
            const updated = dashboardMock.storedGalleries.find((gallery) => gallery.id === input.galleryId);
            return options.onSuccess?.(updated);
          },
        }),
      },
    },
  },
}));

const resetDashboardStore = () => {
  dashboardMock.setLocation.mockClear();
  dashboardMock.invalidateCount = 0;
  dashboardMock.storedGalleries = [
    {
      id: 991,
      title: "Persisted Glass Room",
      description: "재조회 후에도 설정이 유지되는지 검증하는 방",
      visibility: "private",
      roomStyle: "paintRiver",
      updatedAt: new Date("2026-05-11T00:00:00.000Z"),
    },
  ];
};

describe("gallery persistence across database helpers", () => {
  it.runIf(Boolean(process.env.DATABASE_URL))("creates, updates, reloads, and cleans up a gallery through the real DB helper boundary", async () => {
    const db = await getDb();
    expect(db).toBeTruthy();
    if (!db) return;

    const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const openId = `vitest-gallery-owner-${suffix}`;
    let galleryId: number | undefined;

    try {
      await upsertUser({
        openId,
        name: "Vitest Gallery Owner",
        email: `vitest-${suffix}@example.com`,
        loginMethod: "vitest",
        role: "user",
        lastSignedIn: new Date(),
      });

      const owner = await getUserByOpenId(openId);
      expect(owner?.id).toEqual(expect.any(Number));
      if (!owner) throw new Error("Inserted owner was not found");

      const created = await createGallery({
        ownerId: owner.id,
        slug: `vitest-persistent-room-${suffix}`,
        title: "Persistent Paint Room",
        description: "DB helper 통합 테스트로 생성한 갤러리",
        visibility: "private",
        roomStyle: "paintRiver",
        themePreset: JSON.stringify({ id: "paintRiver", mood: "chromatic" }),
      });
      galleryId = created.id;

      expect(created.visibility).toBe("private");
      expect(created.roomStyle).toBe("paintRiver");

      const updated = await updateGallerySettings({
        galleryId: created.id,
        ownerId: owner.id,
        title: "Persistent Lunar Room",
        description: "업데이트 후 재조회되는 갤러리",
        visibility: "public",
        roomStyle: "lunarStage",
        themePreset: JSON.stringify({ id: "lunarStage", mood: "moonlit" }),
      });

      expect(updated.title).toBe("Persistent Lunar Room");
      expect(updated.visibility).toBe("public");
      expect(updated.roomStyle).toBe("lunarStage");

      const reloadedForPublicViewer = await getGalleryForViewer(created.id);
      expect(reloadedForPublicViewer?.id).toBe(created.id);
      expect(reloadedForPublicViewer?.title).toBe("Persistent Lunar Room");
      expect(reloadedForPublicViewer?.visibility).toBe("public");
      expect(reloadedForPublicViewer?.roomStyle).toBe("lunarStage");

      const ownerList = await listGalleriesForOwner(owner.id);
      const persisted = ownerList.find((gallery) => gallery.id === created.id);
      expect(persisted?.slug).toBe(created.slug);
      expect(persisted?.visibility).toBe("public");
      expect(persisted?.roomStyle).toBe("lunarStage");
    } finally {
      if (galleryId) {
        await db.delete(galleries).where(eq(galleries.id, galleryId));
      }
      await db.delete(users).where(eq(users.openId, openId));
    }
  });
});

describe("Dashboard gallery settings persistence UI", () => {
  beforeEach(() => {
    resetDashboardStore();
  });

  afterEach(() => {
    cleanup();
  });

  it("keeps visibility and room style after save, unmount, and re-query style remount", async () => {
    const { unmount } = render(<Dashboard />);
    const initialCard = screen.getByText("Persisted Glass Room").closest("article");
    expect(initialCard).toBeTruthy();
    if (!initialCard) throw new Error("Gallery card was not rendered");

    fireEvent.click(within(initialCard).getByRole("button", { name: "공개" }));
    await waitFor(() => expect(dashboardMock.storedGalleries[0]?.visibility).toBe("public"));

    fireEvent.click(within(initialCard).getByRole("button", { name: /Lunar Stage/i }));
    await waitFor(() => expect(dashboardMock.storedGalleries[0]?.roomStyle).toBe("lunarStage"));
    expect(dashboardMock.invalidateCount).toBeGreaterThanOrEqual(2);

    unmount();
    render(<Dashboard />);

    const remountedCard = screen.getByText("Persisted Glass Room").closest("article");
    expect(remountedCard).toBeTruthy();
    if (!remountedCard) throw new Error("Remounted gallery card was not rendered");

    expect(within(remountedCard).getByText("스타일: Lunar Stage")).toBeTruthy();
    expect(within(remountedCard).getAllByText("공개").length).toBeGreaterThan(0);
  });
});
