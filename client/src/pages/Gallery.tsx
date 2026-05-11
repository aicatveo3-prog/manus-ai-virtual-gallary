import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { ArrowLeft, Eye, ImagePlus, MousePointer2, Orbit, Palette, Sparkles, Wand2 } from "lucide-react";
import GalleryScene from "@/components/3D/GalleryScene";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useLocation, useRoute } from "wouter";

type ThemePreset = {
  id?: string;
  title?: string;
  artworkTitle?: string;
  description?: string;
  name?: string;
  summary?: string;
  dominantColors: string[];
  lighting: string;
  particles: string;
  atmosphere: string;
  mood?: string;
  style?: string;
  lightingConfig?: { type?: 'ambient' | 'rim' | 'spot' | 'mixed' | string; intensity?: number; spread?: number };
  particleConfig?: { speed?: number; spread?: number; density?: number };
  spatialObjects?: string[];
  artworkMedium?: string;
  artworkVisual?: string;
  artworkCaption?: string;
};

const localFallbackTheme: ThemePreset = {
  id: "paint-river",
  title: "흘러나온 물감의 강",
  artworkTitle: "Aqua Bloom",
  description: "시안과 라벤더가 바닥으로 쏟아지는 기본 샘플 작품 테마입니다.",
  artworkMedium: "디지털 수채, 2026",
  artworkVisual: "radial-gradient(circle at 32% 28%, #eaffff 0 8%, transparent 19%), linear-gradient(135deg, #00e7ff 0%, #5b7dff 42%, #b76cff 72%, #f7c7ff 100%)",
  artworkCaption: "푸른 꽃잎이 물처럼 흘러 바닥의 빛 강으로 번지는 작품",
  dominantColors: ["#00e7ff", "#b76cff", "#f7c7ff"],
  lighting: "낮은 시안 포인트 라이트와 보라색 후광을 섞어 바닥 반사를 강조합니다.",
  particles: "작품 프레임에서 작은 물감 방울이 느리게 흘러나와 강처럼 이어집니다.",
  atmosphere: "방 안에 축축한 별빛과 유리막 같은 반사를 만드는 몽환적 분위기",
  mood: "fluid-dream",
  style: "glassy surrealism",
  lightingConfig: { type: "rim", intensity: 1.18, spread: 0.58 },
  particleConfig: { speed: 0.9, spread: 1.18, density: 1.0 },
};

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

export default function Gallery() {
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/gallery/:id");
  const { isAuthenticated } = useAuth();
  const routeId = params?.id ?? "first-room";
  const numericGalleryId = Number(routeId);
  const hasPersistedGallery = Number.isFinite(numericGalleryId) && numericGalleryId > 0;
  const [isLoading, setIsLoading] = useState(true);
  const [portalMessage, setPortalMessage] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<ThemePreset | null>(null);
  const [selectedArtworkId, setSelectedArtworkId] = useState<string | null>(localFallbackTheme.id ?? null);
  const [uploadedArtworkActive, setUploadedArtworkActive] = useState(false);
  const [title, setTitle] = useState("나의 첫 작품");
  const [description, setDescription] = useState("작품의 색감과 감정을 3D 방으로 번역해 주세요.");
  const [artistNote, setArtistNote] = useState("");
  const [fileName, setFileName] = useState("");
  const [mimeType, setMimeType] = useState("");
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  const utils = trpc.useUtils();
  const sampleThemesQuery = trpc.gallery.sampleThemes.useQuery();
  const galleryQuery = trpc.gallery.get.useQuery(
    { galleryId: hasPersistedGallery ? numericGalleryId : 1 },
    { enabled: hasPersistedGallery, retry: false },
  );
  const analyzeTheme = trpc.artwork.analyzeTheme.useMutation({
    onSuccess: (theme) => {
      setSelectedTheme(theme as ThemePreset);
      setSelectedArtworkId('uploaded-preview');
      setUploadedArtworkActive(Boolean(dataUrl));
      toast.success("작품 분위기를 3D 방 테마로 해석했습니다.");
    },
    onError: (error) => toast.error(error.message),
  });
  const uploadArtwork = trpc.artwork.upload.useMutation({
    onSuccess: async ({ theme }) => {
      setSelectedTheme(theme as ThemePreset);
      setSelectedArtworkId('uploaded-preview');
      setUploadedArtworkActive(true);
      await utils.gallery.get.invalidate();
      toast.success("작품이 갤러리에 저장되고 방 분위기에 반영됐습니다.");
    },
    onError: (error) => toast.error(error.message),
  });

  const sampleThemes = (sampleThemesQuery.data as ThemePreset[] | undefined) ?? [localFallbackTheme];
  const storedTheme = galleryQuery.data?.themePreset as ThemePreset | undefined;
  const activeTheme = selectedTheme ?? storedTheme ?? sampleThemes[0] ?? localFallbackTheme;
  const galleryTitle = galleryQuery.data?.gallery?.title ?? "그림에서 흘러나온 방";
  const artworks = galleryQuery.data?.artworks ?? [];

  const canUpload = isAuthenticated && hasPersistedGallery && Boolean(dataUrl) && title.trim().length > 0 && mimeType.startsWith("image/");

  useEffect(() => {
    const handlePortal = (event: Event) => {
      const customEvent = event as CustomEvent<{ room?: string }>;
      setPortalMessage(`${customEvent.detail?.room ?? "다음 공간"}으로 이어지는 문이 열렸습니다. 지금은 첫 번째 프로토타입이라 이동 연출만 표시됩니다.`);
      window.setTimeout(() => setPortalMessage(null), 3600);
    };

    window.addEventListener("dreamscape:portal-enter", handlePortal);
    return () => window.removeEventListener("dreamscape:portal-enter", handlePortal);
  }, []);

  const themeTitle = activeTheme.name ?? activeTheme.title ?? "작품 기반 테마";
  const themeSubtitle = activeTheme.summary ?? activeTheme.description ?? "작품의 색감이 방의 조명과 파티클로 번지는 장면입니다.";
  const roomLabel = useMemo(() => (hasPersistedGallery ? `Gallery #${numericGalleryId}` : "Sample Room 01"), [hasPersistedGallery, numericGalleryId]);

  const handleFileChange = async (file?: File) => {
    if (!file) return;
    if (!/^image\/(png|jpe?g|webp|gif)$/i.test(file.type)) {
      toast.error("PNG, JPG, WEBP, GIF 이미지만 업로드할 수 있습니다.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("이미지는 5MB 이하로 업로드해 주세요.");
      return;
    }

    setFileName(file.name);
    setMimeType(file.type);
    setDataUrl(await fileToDataUrl(file));
    setSelectedArtworkId('uploaded-preview');
    setUploadedArtworkActive(true);
  };

  const handleAnalyze = () => {
    analyzeTheme.mutate({ title, description, dataUrl });
  };

  const handleUpload = () => {
    if (!canUpload || !dataUrl) return;
    uploadArtwork.mutate({
      galleryId: numericGalleryId,
      title,
      description,
      artistNote,
      fileName,
      mimeType,
      dataUrl,
    });
  };

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#02030d] text-white">
      <GalleryScene onReady={() => setIsLoading(false)} themePreset={activeTheme} selectedArtworkId={selectedArtworkId ?? activeTheme.id ?? null} uploadedArtworkActive={uploadedArtworkActive} />

      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(circle_at_50%_40%,transparent_0%,rgba(2,3,13,0.16)_55%,rgba(1,2,10,0.68)_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-40 bg-gradient-to-b from-black/70 via-black/25 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-48 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

      <header className="absolute left-0 right-0 top-0 z-30 px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between rounded-3xl border border-white/12 bg-white/[0.065] px-4 py-3 shadow-[0_18px_80px_rgba(0,0,0,0.32)] backdrop-blur-2xl sm:px-5">
          <div className="flex items-center gap-3 sm:gap-4">
            <Button onClick={() => setLocation("/dashboard")} className="btn-ghost h-10 w-10 rounded-2xl p-0" aria-label="대시보드로 돌아가기">
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-cyan-200/80">{roomLabel}</p>
              <h1 className="text-lg font-black tracking-tight text-white drop-shadow-[0_0_22px_rgba(0,231,255,0.42)] sm:text-2xl">{galleryTitle}</h1>
            </div>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <span className="rounded-full border border-cyan-200/25 bg-cyan-200/10 px-3 py-1 text-xs font-semibold text-cyan-100">Prototype v0.3</span>
            <span className="rounded-full border border-fuchsia-200/25 bg-fuchsia-200/10 px-3 py-1 text-xs font-semibold text-fuchsia-100">AI Theme</span>
          </div>
        </div>
      </header>

      <aside className="absolute bottom-4 left-4 right-4 z-30 max-w-md rounded-3xl border border-white/12 bg-black/35 p-3 shadow-[0_18px_70px_rgba(0,0,0,0.42)] backdrop-blur-2xl sm:bottom-5 sm:left-6 sm:right-auto sm:w-96 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-cyan-300/15 text-cyan-100 shadow-[0_0_28px_rgba(0,231,255,0.35)]"><Orbit className="h-4 w-4" /></span>
          <div>
            <h2 className="text-sm font-bold text-white">탐색 방법</h2>
            <p className="text-xs text-white/55">방 안의 세계를 걸어 다니며 둘러보세요.</p>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-2 text-center text-[11px] font-semibold text-white/72 min-[430px]:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-white/8 px-2 py-2.5 sm:py-3"><Eye className="mx-auto mb-1 h-4 w-4 text-cyan-200" />드래그 회전</div>
          <div className="rounded-2xl border border-white/10 bg-white/8 px-2 py-2.5 sm:py-3"><MousePointer2 className="mx-auto mb-1 h-4 w-4 text-fuchsia-200" />포탈 클릭</div>
          <div className="rounded-2xl border border-white/10 bg-white/8 px-2 py-2.5 sm:py-3"><Sparkles className="mx-auto mb-1 h-4 w-4 text-yellow-100" />WASD 이동</div>
        </div>
      </aside>

      <section className="absolute right-4 top-24 z-30 hidden w-[360px] rounded-3xl border border-white/12 bg-black/32 p-5 shadow-[0_18px_70px_rgba(0,0,0,0.36)] backdrop-blur-2xl xl:block">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-200/85">Artwork Translation</p>
        <h3 className="mb-2 text-xl font-black leading-tight text-white">{themeTitle}</h3>
        <p className="text-sm leading-6 text-white/68">{themeSubtitle}</p>
        <div className="mt-4 flex gap-2">
          {activeTheme.dominantColors.map((color) => (
            <span key={color} className="h-8 flex-1 rounded-full border border-white/20 shadow-[0_0_24px_rgba(255,255,255,0.18)]" style={{ backgroundColor: color }} />
          ))}
        </div>
        <div className="mt-4 space-y-2 text-xs leading-5 text-white/64">
          <p><strong className="text-cyan-100">조명</strong> {activeTheme.lighting}</p>
          <p><strong className="text-fuchsia-100">파티클</strong> {activeTheme.particles}</p>
          <p><strong className="text-yellow-100">공간</strong> {activeTheme.atmosphere}</p>
          <p><strong className="text-emerald-100">분석</strong> {activeTheme.mood ?? "dream"} · {activeTheme.style ?? "surreal"}</p>
          <p><strong className="text-violet-100">설정값</strong> light {activeTheme.lightingConfig?.type ?? "mixed"}/{activeTheme.lightingConfig?.intensity ?? 1.05}, particles speed {activeTheme.particleConfig?.speed ?? 0.9}/spread {activeTheme.particleConfig?.spread ?? 1.05}</p>
        </div>
      </section>

      <section className="absolute bottom-5 right-5 z-30 hidden w-[420px] rounded-3xl border border-white/12 bg-[#070819]/76 p-5 shadow-[0_24px_90px_rgba(0,0,0,0.48)] backdrop-blur-2xl 2xl:block">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-cyan-200/85">Theme Studio</p>
            <h2 className="text-lg font-black text-white">샘플 테마와 작품 업로드</h2>
          </div>
          <Palette className="h-5 w-5 text-fuchsia-200" />
        </div>

        <div className="mb-4 grid grid-cols-3 gap-2">
          {sampleThemes.map((theme) => (
            <button
              key={theme.id ?? theme.title ?? theme.name}
              onClick={() => {
                setSelectedTheme(theme);
                setSelectedArtworkId(theme.id ?? null);
                setUploadedArtworkActive(false);
              }}
              className="group rounded-2xl border border-white/10 bg-white/8 p-2 text-left transition hover:-translate-y-0.5 hover:border-cyan-200/35 hover:bg-white/12"
            >
              <span className="mb-2 block h-20 rounded-xl border border-white/10 shadow-[inset_0_0_28px_rgba(255,255,255,0.12)]" style={{ background: theme.artworkVisual ?? `linear-gradient(135deg, ${theme.dominantColors.join(', ')})` }} />
              <span className="block truncate text-[11px] font-black text-white">{theme.artworkTitle ?? theme.title ?? theme.name}</span>
              <span className="block truncate text-[9px] font-semibold uppercase tracking-[0.16em] text-white/42">{theme.artworkMedium ?? "Sample artwork"}</span>
              <span className="mt-2 flex gap-1">
                {theme.dominantColors.slice(0, 3).map((color) => <span key={color} className="h-3 flex-1 rounded-full" style={{ backgroundColor: color }} />)}
              </span>
            </button>
          ))}
        </div>

        <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.055] p-3">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-white/42">Selected Sample Artwork</p>
          <p className="mt-1 text-sm font-black text-white">{activeTheme.artworkTitle ?? themeTitle}</p>
          <p className="mt-1 text-xs leading-5 text-white/62">{activeTheme.artworkCaption ?? themeSubtitle}</p>
        </div>

        <div className="space-y-2">
          <input value={title} onChange={(event) => setTitle(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/8 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-cyan-200/50" placeholder="작품 제목" />
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="h-16 w-full resize-none rounded-2xl border border-white/10 bg-white/8 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-cyan-200/50" placeholder="작품 설명" />
          <input value={artistNote} onChange={(event) => setArtistNote(event.target.value)} className="w-full rounded-2xl border border-white/10 bg-white/8 px-3 py-2 text-sm text-white outline-none placeholder:text-white/35 focus:border-cyan-200/50" placeholder="작가 노트 선택 입력" />
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-cyan-200/30 bg-cyan-200/8 px-3 py-3 text-sm font-semibold text-cyan-100 transition hover:bg-cyan-200/12">
            <ImagePlus className="h-4 w-4" />
            {fileName || "이미지 선택"}
            <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="hidden" onChange={(event) => handleFileChange(event.target.files?.[0])} />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <Button onClick={handleAnalyze} disabled={analyzeTheme.isPending} className="rounded-2xl bg-white/10 text-white hover:bg-white/16">
              <Wand2 className="mr-2 h-4 w-4" />{analyzeTheme.isPending ? "분석 중" : "테마 미리보기"}
            </Button>
            <Button onClick={handleUpload} disabled={!canUpload || uploadArtwork.isPending} className="rounded-2xl bg-gradient-to-r from-cyan-300 to-fuchsia-300 font-black text-slate-950 hover:opacity-90">
              {uploadArtwork.isPending ? "저장 중" : "저장 반영"}
            </Button>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/[0.045] px-3 py-2 text-xs leading-5 text-white/62">
            <p>{fileName ? `선택됨: ${fileName}` : "PNG/JPG/WEBP/GIF, 5MB 이하 이미지를 선택하면 AI 테마 미리보기와 저장이 가능합니다."}</p>
            {analyzeTheme.isError && <p className="text-rose-200">테마 분석 실패: {analyzeTheme.error.message}</p>}
            {uploadArtwork.isError && <p className="text-rose-200">업로드 실패: {uploadArtwork.error.message}</p>}
            {uploadArtwork.isSuccess && <p className="text-cyan-100">업로드가 완료되어 방 분위기에 반영되었습니다.</p>}
          </div>
          {!hasPersistedGallery && <p className="text-xs leading-5 text-yellow-100/78">현재 샘플 방입니다. 대시보드에서 새 갤러리를 만들면 업로드 저장이 활성화됩니다.</p>}
          {!isAuthenticated && <p className="text-xs leading-5 text-yellow-100/78">로그인 후 실제 작품 저장이 활성화됩니다. 샘플 테마와 미리보기는 바로 체험할 수 있습니다.</p>}
          {artworks.length > 0 && <p className="text-xs text-white/55">저장된 작품 {artworks.length}개가 이 방에 연결되어 있습니다.</p>}
        </div>
      </section>

      {portalMessage && (
        <div className="absolute left-1/2 top-1/2 z-40 w-[min(92vw,520px)] -translate-x-1/2 -translate-y-1/2 rounded-3xl border border-cyan-200/35 bg-[#080923]/82 p-6 text-center shadow-[0_0_90px_rgba(0,231,255,0.38)] backdrop-blur-2xl">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.32em] text-cyan-100">Portal Interaction</p>
          <p className="text-lg font-bold leading-7 text-white">{portalMessage}</p>
        </div>
      )}

      {isLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#02030d] px-4">
          <div className="w-[min(88vw,360px)] rounded-3xl border border-white/10 bg-white/[0.06] px-6 py-7 text-center shadow-[0_0_90px_rgba(183,108,255,0.34)] backdrop-blur-2xl sm:px-8">
            <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-2 border-cyan-200/20 border-t-cyan-200" />
            <p className="text-lg font-bold text-white">꿈의 방을 여는 중</p>
            <p className="mt-1 text-sm text-white/55">빛, 파티클, 포탈을 배치하고 있습니다.</p>
          </div>
        </div>
      )}
    </div>
  );
}
