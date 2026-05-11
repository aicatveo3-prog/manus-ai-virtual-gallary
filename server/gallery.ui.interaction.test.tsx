/** @vitest-environment jsdom */
import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

const testState = vi.hoisted(() => ({
  mode: "success" as "success" | "failure",
  analyzeInput: null as unknown,
  uploadInput: null as unknown,
  invalidate: vi.fn(),
  toastSuccess: vi.fn(),
  toastError: vi.fn(),
  setLocation: vi.fn(),
}));

const sampleThemes = [
  {
    id: "paint-river",
    title: "흘러나온 물감의 강",
    artworkTitle: "Aqua Bloom",
    artworkMedium: "디지털 수채",
    artworkVisual: "linear-gradient(135deg, #00e7ff, #b76cff)",
    dominantColors: ["#00e7ff", "#b76cff", "#f7c7ff"],
    lighting: "시안 림라이트",
    particles: "물감 파티클",
    atmosphere: "물속 같은 방",
    mood: "fluid-dream",
    style: "glassy surrealism",
    lightingConfig: { type: "rim", intensity: 1.1, spread: 0.6 },
    particleConfig: { speed: 0.9, spread: 1.1, density: 1 },
  },
  {
    id: "ember-garden",
    title: "불씨 정원",
    artworkTitle: "Ember Grove",
    artworkMedium: "혼합 매체",
    artworkVisual: "linear-gradient(135deg, #ff7a3d, #ffe08a)",
    dominantColors: ["#ff7a3d", "#ffe08a", "#6d2bff"],
    lighting: "따뜻한 스팟",
    particles: "불씨 파티클",
    atmosphere: "황금빛 정원",
    mood: "warm-ember",
    style: "botanical surrealism",
    lightingConfig: { type: "spot", intensity: 1.25, spread: 0.5 },
    particleConfig: { speed: 1.2, spread: 0.9, density: 1.15 },
  },
  {
    id: "memory-observatory",
    title: "기억 관측소",
    artworkTitle: "Memory Observatory",
    artworkMedium: "AI 콜라주",
    artworkVisual: "linear-gradient(135deg, #8af4ff, #d7b4ff)",
    dominantColors: ["#8af4ff", "#d7b4ff", "#ffffff"],
    lighting: "차가운 앰비언트",
    particles: "별가루 파티클",
    atmosphere: "관측소 같은 방",
    mood: "stellar-memory",
    style: "cosmic archive",
    lightingConfig: { type: "mixed", intensity: 1.05, spread: 1.2 },
    particleConfig: { speed: 0.75, spread: 1.35, density: 1.25 },
  },
];

const aiTheme = {
  id: "ai-theme",
  name: "AI가 만든 유리 정원",
  summary: "업로드된 작품에서 추출한 유리빛 정원 테마",
  dominantColors: ["#2ee6ff", "#ff86d8", "#fff2b6"],
  lighting: "유리벽에 반사되는 림라이트",
  particles: "업로드 프레임에서 번지는 빛가루",
  atmosphere: "투명한 정원",
  mood: "glass-garden",
  style: "uploaded surrealism",
  lightingConfig: { type: "rim", intensity: 1.3, spread: 0.8 },
  particleConfig: { speed: 1.1, spread: 1.4, density: 1.2 },
};

vi.mock("sonner", () => ({
  toast: {
    success: testState.toastSuccess,
    error: testState.toastError,
  },
}));

vi.mock("wouter", () => ({
  useLocation: () => ["/gallery/1", testState.setLocation],
  useRoute: () => [true, { id: "1" }],
}));

vi.mock("@/_core/hooks/useAuth", () => ({
  useAuth: () => ({ isAuthenticated: true, user: { id: 1, name: "Tester" }, loading: false }),
}));

vi.mock("@/components/3D/GalleryScene", () => ({
  default: ({ onReady, themePreset, selectedArtworkId, uploadedArtworkActive }: {
    onReady?: () => void;
    themePreset?: { name?: string; title?: string };
    selectedArtworkId?: string | null;
    uploadedArtworkActive?: boolean;
  }) => {
    React.useEffect(() => onReady?.(), [onReady]);
    return (
      <div
        data-testid="gallery-scene"
        data-artwork-id={selectedArtworkId ?? "none"}
        data-uploaded={uploadedArtworkActive ? "true" : "false"}
      >
        {themePreset?.name ?? themePreset?.title ?? "scene"}
      </div>
    );
  },
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({ gallery: { get: { invalidate: testState.invalidate } } }),
    gallery: {
      sampleThemes: { useQuery: () => ({ data: sampleThemes }) },
      get: { useQuery: () => ({ data: { gallery: { title: "테스트 갤러리" }, artworks: [] } }) },
    },
    artwork: {
      analyzeTheme: {
        useMutation: (options: { onSuccess?: (theme: typeof aiTheme) => void; onError?: (error: Error) => void }) => ({
          isPending: false,
          isError: testState.mode === "failure",
          error: new Error("AI 분석 실패 테스트"),
          mutate: (input: unknown) => {
            testState.analyzeInput = input;
            if (testState.mode === "failure") {
              options.onError?.(new Error("AI 분석 실패 테스트"));
              return;
            }
            options.onSuccess?.(aiTheme);
          },
        }),
      },
      upload: {
        useMutation: (options: { onSuccess?: (result: { theme: typeof aiTheme }) => void; onError?: (error: Error) => void }) => ({
          isPending: false,
          isError: false,
          isSuccess: Boolean(testState.uploadInput),
          error: null,
          mutate: (input: unknown) => {
            testState.uploadInput = input;
            options.onSuccess?.({ theme: aiTheme });
          },
        }),
      },
    },
  },
}));

async function renderGallery() {
  const { default: Gallery } = await import("../client/src/pages/Gallery");
  return render(<Gallery />);
}

describe("Gallery page interaction flow", () => {
  beforeEach(() => {
    cleanup();
    testState.mode = "success";
    testState.analyzeInput = null;
    testState.uploadInput = null;
    testState.invalidate.mockReset();
    testState.toastSuccess.mockReset();
    testState.toastError.mockReset();
    testState.setLocation.mockReset();
  });

  it("updates the 3D scene from sample artwork selection and AI theme success", async () => {
    const user = userEvent.setup();
    await renderGallery();

    const scene = screen.getByTestId("gallery-scene");
    expect(scene.getAttribute("data-artwork-id")).toBe("paint-river");

    await user.click(screen.getByRole("button", { name: /Ember Grove/i }));
    expect(scene.getAttribute("data-artwork-id")).toBe("ember-garden");
    expect(scene.getAttribute("data-uploaded")).toBe("false");

    await user.click(screen.getByRole("button", { name: /테마 미리보기/i }));
    await waitFor(() => expect(testState.analyzeInput).toMatchObject({ title: "나의 첫 작품" }));
    expect(scene.getAttribute("data-artwork-id")).toBe("uploaded-preview");
    expect(scene.getAttribute("data-uploaded")).toBe("false");
    expect(screen.getAllByText("AI가 만든 유리 정원").length).toBeGreaterThanOrEqual(1);
  });

  it("shows AI failure feedback and saves uploaded artwork back into the gallery state", async () => {
    const user = userEvent.setup();
    await renderGallery();

    testState.mode = "failure";
    await user.click(screen.getByRole("button", { name: /테마 미리보기/i }));
    expect(testState.toastError).toHaveBeenCalledWith("AI 분석 실패 테스트");

    const file = new File(["fake-image"], "dream.png", { type: "image/png" });
    await user.upload(screen.getByLabelText(/이미지 선택/i), file);
    await waitFor(() => expect(screen.getByText(/선택됨: dream.png/i)).toBeTruthy());

    await user.click(screen.getByRole("button", { name: /저장 반영/i }));
    await waitFor(() => expect(testState.uploadInput).toMatchObject({ fileName: "dream.png", galleryId: 1 }));
    expect(testState.invalidate).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("gallery-scene").getAttribute("data-uploaded")).toBe("true");
    expect(testState.toastSuccess).toHaveBeenCalledWith("작품이 갤러리에 저장되고 방 분위기에 반영됐습니다.");
  });
});
