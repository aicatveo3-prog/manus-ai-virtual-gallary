import React, { useMemo, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { ArrowRight, CheckCircle2, DoorOpen, Eye, EyeOff, ImagePlus, Loader2, Lock, LogOut, MapPin, Palette, Plus, Sparkles, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { useLocation } from "wouter";

type Visibility = "private" | "public" | "unlisted";
type RoomStyle = "nebula" | "paintRiver" | "cloudArchive" | "lunarStage";

type GalleryCard = {
  id: number;
  title: string;
  description: string | null;
  visibility: Visibility;
  roomStyle: RoomStyle;
  updatedAt?: Date | string | null;
};

const visibilityOptions: Array<{ value: Visibility; label: string; description: string; icon: typeof Lock }> = [
  { value: "private", label: "비공개", description: "나만 편집·입장", icon: Lock },
  { value: "unlisted", label: "링크 공개", description: "링크가 있는 사람만", icon: EyeOff },
  { value: "public", label: "공개", description: "월드와 탐색 목록 노출", icon: Eye },
];

const roomStyleOptions: Array<{ value: RoomStyle; label: string; description: string; gradient: string }> = [
  { value: "paintRiver", label: "Paint River", description: "작품에서 흘러나온 색의 강과 유리 반사", gradient: "from-cyan-300 via-sky-300 to-fuchsia-300" },
  { value: "nebula", label: "Velvet Nebula", description: "분홍 성운 안개와 낮은 보라색 후광", gradient: "from-fuchsia-400 via-violet-400 to-pink-200" },
  { value: "cloudArchive", label: "Cloud Archive", description: "구름 기록실처럼 밝고 부유하는 흰빛 공간", gradient: "from-sky-100 via-cyan-200 to-violet-200" },
  { value: "lunarStage", label: "Lunar Stage", description: "달빛 무대와 금빛 파편이 떠오르는 전시실", gradient: "from-amber-200 via-yellow-100 to-cyan-200" },
];

const fallbackGalleries: GalleryCard[] = [
  {
    id: 1,
    title: "Paint Overflow Room",
    description: "그림이 문 밖으로 물감처럼 흘러나오는 첫 번째 상상 방",
    visibility: "public",
    roomStyle: "paintRiver",
  },
];

function visibilityLabel(value: Visibility) {
  return visibilityOptions.find((option) => option.value === value)?.label ?? value;
}

function roomStyleMeta(value: RoomStyle) {
  return roomStyleOptions.find((option) => option.value === value) ?? roomStyleOptions[0];
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const utils = trpc.useUtils();
  const [newGallery, setNewGallery] = useState({
    title: "",
    description: "",
    visibility: "private" as Visibility,
    roomStyle: "paintRiver" as RoomStyle,
  });

  const galleriesQuery = trpc.gallery.listMine.useQuery(undefined, {
    retry: false,
  });

  const galleries = useMemo<GalleryCard[]>(() => {
    const rows = galleriesQuery.data ?? [];
    if (rows.length === 0) return fallbackGalleries;
    return rows.map((gallery) => ({
      id: gallery.id,
      title: gallery.title,
      description: gallery.description,
      visibility: gallery.visibility as Visibility,
      roomStyle: gallery.roomStyle as RoomStyle,
      updatedAt: gallery.updatedAt,
    }));
  }, [galleriesQuery.data]);

  const hasRealGalleries = (galleriesQuery.data?.length ?? 0) > 0;

  const createGallery = trpc.gallery.create.useMutation({
    onSuccess: async (gallery) => {
      await utils.gallery.listMine.invalidate();
      toast.success("새 갤러리 방을 만들었습니다.");
      setNewGallery({ title: "", description: "", visibility: "private", roomStyle: "paintRiver" });
      setLocation(`/gallery/${gallery.id}`);
    },
    onError: (error) => {
      toast.error(error.message || "갤러리를 만들지 못했습니다.");
    },
  });

  const updateGallery = trpc.gallery.updateSettings.useMutation({
    onSuccess: async () => {
      await utils.gallery.listMine.invalidate();
      toast.success("갤러리 설정을 저장했습니다.");
    },
    onError: (error) => {
      toast.error(error.message || "설정을 저장하지 못했습니다.");
    },
  });

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleEnterGallery = (galleryId: number) => {
    setLocation(`/gallery/${galleryId}`);
  };

  const handleCreateGallery = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    createGallery.mutate({
      title: newGallery.title.trim(),
      description: newGallery.description.trim() || null,
      visibility: newGallery.visibility,
      roomStyle: newGallery.roomStyle,
    });
  };

  const handleUpdateVisibility = (gallery: GalleryCard, visibility: Visibility) => {
    updateGallery.mutate({ galleryId: gallery.id, visibility });
  };

  const handleUpdateRoomStyle = (gallery: GalleryCard, roomStyle: RoomStyle) => {
    updateGallery.mutate({ galleryId: gallery.id, roomStyle });
  };

  const quickActions = [
    { icon: ImagePlus, title: "작품 업로드", description: "갤러리 입장 후 이미지를 넣으면 방의 색감과 파티클 방향을 정합니다.", action: "첫 방 입장", onClick: () => handleEnterGallery(galleries[0]?.id ?? 1) },
    { icon: Wand2, title: "AI 테마 생성", description: "업로드 패널에서 조명, 파티클, 공간 분위기를 자동 추천합니다.", action: "테마 체험", onClick: () => handleEnterGallery(galleries[0]?.id ?? 1) },
    { icon: MapPin, title: "마을 탐방", description: "로우 폴리 도시에서 다른 갤러리 건물로 이동합니다.", action: "이동", onClick: () => setLocation("/town") },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030414] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_14%_12%,rgba(0,231,255,0.24),transparent_28%),radial-gradient(circle_at_84%_18%,rgba(255,94,196,0.22),transparent_32%),radial-gradient(circle_at_50%_92%,rgba(183,108,255,0.22),transparent_40%),linear-gradient(135deg,#030414_0%,#12113f_44%,#07081d_100%)]" />
      <div className="pointer-events-none absolute left-1/2 top-0 h-[40rem] w-[40rem] -translate-x-1/2 rounded-full border border-cyan-200/10 bg-cyan-200/[0.035] blur-[1px]" />
      <div className="pointer-events-none absolute -right-32 top-32 h-96 w-96 rounded-full bg-fuchsia-400/10 blur-3xl" />
      <div className="pointer-events-none absolute -left-32 bottom-10 h-96 w-96 rounded-full bg-cyan-300/10 blur-3xl" />

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05061a]/55 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <button onClick={() => setLocation("/")} className="text-left">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-cyan-100/75">DreamScape</p>
            <h1 className="text-2xl font-black tracking-tight text-white drop-shadow-[0_0_24px_rgba(0,231,255,0.34)]">Studio Console</h1>
          </button>
          <div className="flex items-center gap-2 sm:gap-3">
            <Button onClick={() => setLocation("/town")} className="hidden rounded-2xl border border-white/12 bg-white/[0.07] px-4 font-bold text-white backdrop-blur-xl hover:bg-white/[0.12] sm:flex">
              <MapPin className="mr-2 h-4 w-4" /> 마을
            </Button>
            <Button onClick={handleLogout} className="rounded-2xl border border-white/12 bg-white/[0.055] px-4 font-bold text-white/80 backdrop-blur-xl hover:bg-white/[0.12]">
              <LogOut className="mr-2 h-4 w-4" /> 로그아웃
            </Button>
          </div>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
        <div className="grid gap-6 lg:grid-cols-[0.94fr_1.06fr]">
          <div className="rounded-[2.25rem] border border-white/12 bg-white/[0.065] p-7 shadow-[0_28px_110px_rgba(0,0,0,0.38)] backdrop-blur-2xl sm:p-9">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-200/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.23em] text-cyan-100">
              <Sparkles className="h-4 w-4" /> Creator Mode
            </div>
            <h2 className="text-4xl font-black leading-[0.98] tracking-[-0.055em] text-white sm:text-5xl">
              안녕하세요, {user?.name ?? "Artist"}. 오늘은 어떤 방을 열어볼까요?
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-white/67">
              이제 대시보드에서 갤러리 방을 만들고, 공개 범위와 방 스타일을 바로 관리할 수 있습니다. 설정을 바꾸면 실제 갤러리 데이터에 저장됩니다.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => handleEnterGallery(galleries[0]?.id ?? 1)} className="h-13 rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 px-6 font-black text-slate-950 shadow-[0_0_38px_rgba(0,231,255,0.32)] hover:scale-[1.02]">
                첫 번째 방 입장 <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button onClick={() => document.getElementById("gallery-create-form")?.scrollIntoView({ behavior: "smooth", block: "center" })} className="h-13 rounded-2xl border border-white/14 bg-white/[0.07] px-6 font-bold text-white backdrop-blur-xl hover:bg-white/[0.12]">
                <Plus className="mr-2 h-4 w-4" /> 새 갤러리 만들기
              </Button>
            </div>
          </div>

          <form id="gallery-create-form" onSubmit={handleCreateGallery} className="rounded-[2.25rem] border border-white/12 bg-[#080923]/72 p-6 shadow-[0_28px_110px_rgba(0,0,0,0.38)] backdrop-blur-2xl">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.26em] text-fuchsia-100/85">Room Builder</p>
                <h3 className="mt-2 text-2xl font-black">새 갤러리 방 만들기</h3>
              </div>
              <Palette className="h-8 w-8 text-cyan-100" />
            </div>

            <div className="grid gap-4">
              <div className="grid gap-2">
                <Label htmlFor="gallery-title" className="text-white/75">방 이름</Label>
                <Input id="gallery-title" value={newGallery.title} onChange={(event) => setNewGallery((current) => ({ ...current, title: event.target.value }))} placeholder="예: 나의 유리 정원" className="h-12 rounded-2xl border-white/12 bg-white/[0.07] text-white placeholder:text-white/35" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="gallery-description" className="text-white/75">방 설명</Label>
                <Textarea id="gallery-description" value={newGallery.description} onChange={(event) => setNewGallery((current) => ({ ...current, description: event.target.value }))} placeholder="관람자가 입장하기 전에 볼 짧은 소개를 적어주세요." className="min-h-24 rounded-2xl border-white/12 bg-white/[0.07] text-white placeholder:text-white/35" />
              </div>

              <div>
                <p className="mb-2 text-sm font-bold text-white/75">공개 범위</p>
                <div className="grid gap-2 sm:grid-cols-3">
                  {visibilityOptions.map((option) => {
                    const Icon = option.icon;
                    const selected = newGallery.visibility === option.value;
                    return (
                      <button key={option.value} type="button" onClick={() => setNewGallery((current) => ({ ...current, visibility: option.value }))} className={`rounded-2xl border p-3 text-left transition ${selected ? "border-cyan-200/60 bg-cyan-200/14 text-white shadow-[0_0_30px_rgba(0,231,255,0.18)]" : "border-white/10 bg-white/[0.045] text-white/62 hover:bg-white/[0.075]"}`}>
                        <Icon className="mb-2 h-4 w-4" />
                        <span className="block text-sm font-black">{option.label}</span>
                        <span className="mt-1 block text-xs leading-5 opacity-70">{option.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="mb-2 text-sm font-bold text-white/75">방 스타일</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {roomStyleOptions.map((option) => {
                    const selected = newGallery.roomStyle === option.value;
                    return (
                      <button key={option.value} type="button" onClick={() => setNewGallery((current) => ({ ...current, roomStyle: option.value }))} className={`rounded-2xl border p-3 text-left transition ${selected ? "border-fuchsia-200/55 bg-fuchsia-200/12 text-white" : "border-white/10 bg-white/[0.045] text-white/65 hover:bg-white/[0.075]"}`}>
                        <div className={`mb-3 h-8 rounded-xl bg-gradient-to-r ${option.gradient}`} />
                        <span className="block text-sm font-black">{option.label}</span>
                        <span className="mt-1 block text-xs leading-5 opacity-70">{option.description}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <Button type="submit" disabled={newGallery.title.trim().length < 2 || createGallery.isPending} className="mt-5 h-12 w-full rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 font-black text-slate-950 shadow-[0_0_38px_rgba(0,231,255,0.24)] disabled:cursor-not-allowed disabled:opacity-55">
              {createGallery.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
              갤러리 생성
            </Button>
          </form>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-100/70">My Rooms</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-white">내 갤러리 공간</h2>
          </div>
          {galleriesQuery.isLoading && <Loader2 className="h-5 w-5 animate-spin text-cyan-100" />}
        </div>

        {galleriesQuery.error && (
          <div className="mt-4 rounded-2xl border border-amber-200/25 bg-amber-300/10 p-4 text-sm leading-6 text-amber-50">
            실제 갤러리 목록을 불러오지 못해 프로토타입 방을 대신 표시합니다. 잠시 후 다시 시도해 주세요.
          </div>
        )}

        {!hasRealGalleries && !galleriesQuery.isLoading && !galleriesQuery.error && (
          <div className="mt-4 rounded-2xl border border-cyan-200/20 bg-cyan-200/10 p-4 text-sm leading-6 text-cyan-50">
            아직 저장된 갤러리가 없어 체험용 첫 번째 방을 표시합니다. 위의 생성 폼으로 실제 관리 가능한 방을 만들 수 있습니다.
          </div>
        )}

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {galleries.map((gallery) => {
            const style = roomStyleMeta(gallery.roomStyle);
            const isFallback = !hasRealGalleries;
            return (
              <article key={gallery.id} className="group overflow-hidden rounded-[2rem] border border-white/12 bg-white/[0.06] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-2xl transition hover:-translate-y-1 hover:border-cyan-200/35 hover:bg-white/[0.085]">
                <button onClick={() => handleEnterGallery(gallery.id)} className={`relative mb-5 h-52 w-full overflow-hidden rounded-[1.55rem] bg-gradient-to-br ${style.gradient} text-left`}>
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_45%_36%,rgba(255,255,255,0.88),transparent_14%),radial-gradient(circle_at_32%_60%,rgba(255,255,255,0.42),transparent_18%),radial-gradient(circle_at_70%_66%,rgba(0,0,0,0.24),transparent_28%)]" />
                  <div className="absolute left-6 top-6 rounded-full border border-white/45 bg-white/18 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-white backdrop-blur-xl">{visibilityLabel(gallery.visibility)}</div>
                  <DoorOpen className="absolute bottom-6 right-6 h-16 w-16 text-white/72 drop-shadow-[0_0_24px_rgba(255,255,255,0.55)]" />
                </button>

                <div className="flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-2xl font-black text-white">{gallery.title}</h3>
                      <p className="mt-2 max-w-xl text-sm leading-6 text-white/62">{gallery.description || "아직 설명이 없습니다. 생성 폼에서 다음 방의 분위기를 적어보세요."}</p>
                      <p className="mt-3 text-sm font-bold text-cyan-100">스타일: {style.label}</p>
                    </div>
                    <Button onClick={() => handleEnterGallery(gallery.id)} className="rounded-2xl border border-white/12 bg-white/[0.08] px-4 font-bold text-white backdrop-blur-xl hover:bg-white/[0.14]">
                      입장
                    </Button>
                  </div>

                  <div className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4">
                    <div className="mb-3 flex items-center gap-2 text-sm font-black text-white/85">
                      <CheckCircle2 className="h-4 w-4 text-cyan-100" /> 공개 상태 관리
                    </div>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {visibilityOptions.map((option) => {
                        const selected = gallery.visibility === option.value;
                        return (
                          <Button key={option.value} type="button" disabled={isFallback || updateGallery.isPending} onClick={() => handleUpdateVisibility(gallery, option.value)} className={`rounded-2xl border px-3 py-2 text-xs font-black ${selected ? "border-cyan-200/55 bg-cyan-200/16 text-cyan-50" : "border-white/10 bg-white/[0.05] text-white/62 hover:bg-white/[0.1]"}`}>
                            {option.label}
                          </Button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="rounded-[1.4rem] border border-white/10 bg-black/20 p-4">
                    <div className="mb-3 flex items-center gap-2 text-sm font-black text-white/85">
                      <Palette className="h-4 w-4 text-fuchsia-100" /> 방 스타일 선택
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {roomStyleOptions.map((option) => {
                        const selected = gallery.roomStyle === option.value;
                        return (
                          <button key={option.value} type="button" disabled={isFallback || updateGallery.isPending} onClick={() => handleUpdateRoomStyle(gallery, option.value)} className={`rounded-2xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-60 ${selected ? "border-fuchsia-200/55 bg-fuchsia-200/13 text-white" : "border-white/10 bg-white/[0.045] text-white/64 hover:bg-white/[0.08]"}`}>
                            <div className={`mb-2 h-7 rounded-xl bg-gradient-to-r ${option.gradient}`} />
                            <span className="block text-xs font-black">{option.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {quickActions.map((item) => {
            const Icon = item.icon;
            return (
              <article key={item.title} className="rounded-[1.75rem] border border-white/12 bg-white/[0.055] p-5 shadow-[0_18px_60px_rgba(0,0,0,0.24)] backdrop-blur-2xl">
                <Icon className="mb-4 h-6 w-6 text-cyan-100" />
                <h3 className="text-lg font-black text-white">{item.title}</h3>
                <p className="mt-2 min-h-12 text-sm leading-6 text-white/60">{item.description}</p>
                <Button onClick={item.onClick} className="mt-4 rounded-2xl border border-white/12 bg-white/[0.07] px-4 text-sm font-bold text-white/85 hover:bg-white/[0.12]">
                  {item.action}
                </Button>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
