import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft, Eye, MousePointer2, Orbit, Sparkles } from "lucide-react";
import GalleryScene from "@/components/3D/GalleryScene";
import { useEffect, useState } from "react";

export default function Gallery() {
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [portalMessage, setPortalMessage] = useState<string | null>(null);

  useEffect(() => {
    const handlePortal = (event: Event) => {
      const customEvent = event as CustomEvent<{ room?: string }>;
      setPortalMessage(`${customEvent.detail?.room ?? "다음 공간"}으로 이어지는 문이 열렸습니다. 지금은 첫 번째 프로토타입이라 이동 연출만 표시됩니다.`);
      window.setTimeout(() => setPortalMessage(null), 3600);
    };

    window.addEventListener("dreamscape:portal-enter", handlePortal);
    return () => window.removeEventListener("dreamscape:portal-enter", handlePortal);
  }, []);

  return (
    <div className="relative h-screen w-full overflow-hidden bg-[#02030d] text-white">
      <GalleryScene onReady={() => setIsLoading(false)} />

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
              <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-cyan-200/80">Interactive Room 01</p>
              <h1 className="text-lg font-black tracking-tight text-white drop-shadow-[0_0_22px_rgba(0,231,255,0.42)] sm:text-2xl">
                그림에서 흘러나온 방
              </h1>
            </div>
          </div>
          <div className="hidden items-center gap-2 md:flex">
            <span className="rounded-full border border-cyan-200/25 bg-cyan-200/10 px-3 py-1 text-xs font-semibold text-cyan-100">Prototype v0.2</span>
            <span className="rounded-full border border-fuchsia-200/25 bg-fuchsia-200/10 px-3 py-1 text-xs font-semibold text-fuchsia-100">Dream Portal</span>
          </div>
        </div>
      </header>

      <aside className="absolute bottom-4 left-4 right-4 z-30 max-w-md rounded-3xl border border-white/12 bg-black/35 p-3 shadow-[0_18px_70px_rgba(0,0,0,0.42)] backdrop-blur-2xl sm:bottom-5 sm:left-6 sm:right-auto sm:w-96 sm:p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-cyan-300/15 text-cyan-100 shadow-[0_0_28px_rgba(0,231,255,0.35)]">
            <Orbit className="h-4 w-4" />
          </span>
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

      <section className="absolute right-4 top-24 z-30 hidden max-w-xs rounded-3xl border border-white/12 bg-black/28 p-5 shadow-[0_18px_70px_rgba(0,0,0,0.36)] backdrop-blur-2xl lg:block">
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.28em] text-fuchsia-200/85">Artwork Translation</p>
        <h3 className="mb-3 text-xl font-black leading-tight text-white">작품을 벽에 거는 대신, 작품이 방 전체로 번지는 장면</h3>
        <p className="text-sm leading-6 text-white/68">
          중앙의 떠 있는 구체는 작품의 감정 핵, 바닥의 물감 흐름은 그림이 현실 공간으로 흘러나오는 연출, 오른쪽 포탈은 다른 상상 공간으로 들어가는 문입니다.
        </p>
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
