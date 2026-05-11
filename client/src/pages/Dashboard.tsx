import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { ArrowRight, DoorOpen, ImagePlus, LogOut, MapPin, Plus, Sparkles, Wand2 } from "lucide-react";
import { useLocation } from "wouter";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleEnterGallery = (galleryId: number) => {
    setLocation(`/gallery/${galleryId}`);
  };

  const galleries = [
    {
      id: 1,
      name: "Paint Overflow Room",
      description: "그림이 문 밖으로 물감처럼 흘러나오는 첫 번째 상상 방",
      artworks: 3,
      status: "프로토타입 입장 가능",
      gradient: "from-cyan-200 via-sky-300 to-fuchsia-300",
      accent: "cyan",
    },
    {
      id: 2,
      name: "Moon Fragment Garden",
      description: "구름 조각과 달빛 파편이 떠다니는 다음 갤러리 콘셉트",
      artworks: 5,
      status: "콘셉트 준비 중",
      gradient: "from-violet-300 via-fuchsia-300 to-amber-200",
      accent: "fuchsia",
    },
  ];

  const quickActions = [
    { icon: ImagePlus, title: "작품 업로드", description: "이미지를 넣으면 방의 색감과 파티클 방향을 정합니다.", action: "준비 중" },
    { icon: Wand2, title: "AI 테마 생성", description: "조명, 파티클, 공간 분위기를 자동 추천합니다.", action: "준비 중" },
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
        <div className="grid gap-6 lg:grid-cols-[0.98fr_1.02fr]">
          <div className="rounded-[2.25rem] border border-white/12 bg-white/[0.065] p-7 shadow-[0_28px_110px_rgba(0,0,0,0.38)] backdrop-blur-2xl sm:p-9">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-200/20 bg-cyan-200/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.23em] text-cyan-100">
              <Sparkles className="h-4 w-4" /> Creator Mode
            </div>
            <h2 className="text-4xl font-black leading-[0.98] tracking-[-0.055em] text-white sm:text-5xl">
              안녕하세요, {user?.name ?? "Artist"}. 오늘은 어떤 방을 열어볼까요?
            </h2>
            <p className="mt-5 max-w-xl text-base leading-8 text-white/67">
              지금은 첫 번째 갤러리 방을 우선 구현했습니다. 입장 버튼을 누르면 작품이 공간으로 번져 나오는 초현실적 3D 방을 볼 수 있습니다.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button onClick={() => handleEnterGallery(1)} className="h-13 rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 px-6 font-black text-slate-950 shadow-[0_0_38px_rgba(0,231,255,0.32)] hover:scale-[1.02]">
                첫 번째 방 입장 <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <Button className="h-13 rounded-2xl border border-white/14 bg-white/[0.07] px-6 font-bold text-white backdrop-blur-xl hover:bg-white/[0.12]">
                <Plus className="mr-2 h-4 w-4" /> 새 갤러리 구상
              </Button>
            </div>
          </div>

          <div className="relative min-h-[360px] overflow-hidden rounded-[2.25rem] border border-white/12 bg-[#080923]/72 p-6 shadow-[0_28px_110px_rgba(0,0,0,0.38)] backdrop-blur-2xl">
            <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-cyan-200 via-fuchsia-300 to-violet-500 opacity-80 shadow-[0_0_120px_rgba(183,108,255,0.52)]" />
            <div className="absolute left-[12%] top-[14%] h-24 w-24 rounded-full border border-cyan-100/40 bg-cyan-200/15 shadow-[0_0_70px_rgba(0,231,255,0.35)]" />
            <div className="absolute bottom-[16%] right-[14%] h-32 w-32 rounded-full border border-fuchsia-100/30 bg-fuchsia-300/15 shadow-[0_0_80px_rgba(255,94,196,0.35)]" />
            <div className="absolute inset-x-[14%] bottom-[23%] h-20 rounded-[100%] bg-gradient-to-r from-cyan-300/30 via-fuchsia-300/40 to-yellow-200/25 blur-xl" />
            <div className="absolute bottom-6 left-6 right-6 rounded-[1.75rem] border border-white/14 bg-black/35 p-5 backdrop-blur-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.26em] text-fuchsia-100/85">Current Focus</p>
              <h3 className="mt-2 text-2xl font-black">방 안에 들어간 세계</h3>
              <p className="mt-2 text-sm leading-6 text-white/62">레퍼런스처럼 둥근 행성, 유리 같은 막, 떠다니는 조각, 포탈이 있는 장면으로 계속 고도화합니다.</p>
            </div>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.28em] text-cyan-100/70">My Rooms</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-white">내 갤러리 공간</h2>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {galleries.map((gallery) => (
            <article key={gallery.id} onClick={() => handleEnterGallery(gallery.id)} className="group cursor-pointer overflow-hidden rounded-[2rem] border border-white/12 bg-white/[0.06] p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-2xl transition hover:-translate-y-1 hover:border-cyan-200/35 hover:bg-white/[0.085]">
              <div className={`relative mb-5 h-52 overflow-hidden rounded-[1.55rem] bg-gradient-to-br ${gallery.gradient}`}>
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_45%_36%,rgba(255,255,255,0.88),transparent_14%),radial-gradient(circle_at_32%_60%,rgba(255,255,255,0.42),transparent_18%),radial-gradient(circle_at_70%_66%,rgba(0,0,0,0.24),transparent_28%)]" />
                <div className="absolute left-6 top-6 rounded-full border border-white/45 bg-white/18 px-3 py-1 text-xs font-black uppercase tracking-[0.18em] text-white backdrop-blur-xl">{gallery.status}</div>
                <DoorOpen className="absolute bottom-6 right-6 h-16 w-16 text-white/72 drop-shadow-[0_0_24px_rgba(255,255,255,0.55)]" />
              </div>
              <div className="flex items-end justify-between gap-4">
                <div>
                  <h3 className="text-2xl font-black text-white">{gallery.name}</h3>
                  <p className="mt-2 max-w-xl text-sm leading-6 text-white/62">{gallery.description}</p>
                  <p className="mt-3 text-sm font-bold text-cyan-100">작품 {gallery.artworks}개</p>
                </div>
                <Button onClick={(event) => { event.stopPropagation(); handleEnterGallery(gallery.id); }} className="rounded-2xl border border-white/12 bg-white/[0.08] px-4 font-bold text-white backdrop-blur-xl hover:bg-white/[0.14]">
                  입장
                </Button>
              </div>
            </article>
          ))}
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
