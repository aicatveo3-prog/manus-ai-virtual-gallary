import { Button } from "@/components/ui/button";
import { Building2, Coffee, Home, Shirt, Users } from "lucide-react";
import { useLocation } from "wouter";

export default function Town() {
  const [, setLocation] = useLocation();

  const buildings = [
    { id: 1, name: "메인 갤러리", description: "갤러리 의뢰와 큐레이션이 모이는 중심 건물", icon: Home, color: "from-cyan-200 via-sky-300 to-blue-500", position: "left-[42%] top-[20%]", size: "h-28 w-28", visitors: 342, action: () => setLocation("/gallery/1") },
    { id: 2, name: "유저 갤러리 거리", description: "다른 작가들의 개인 방과 세계로 이어지는 거리", icon: Users, color: "from-violet-300 via-fuchsia-300 to-pink-500", position: "left-[18%] top-[48%]", size: "h-24 w-24", visitors: 1203, action: () => setLocation("/gallery/2") },
    { id: 3, name: "성운 카페", description: "작가들이 아바타로 모여 이야기하는 소셜 공간", icon: Coffee, color: "from-amber-200 via-orange-300 to-rose-400", position: "left-[65%] top-[53%]", size: "h-24 w-24", visitors: 456 },
    { id: 4, name: "의상 가게", description: "아바타의 외형, 성격, 움직임을 꾸미는 공간", icon: Shirt, color: "from-pink-200 via-fuchsia-300 to-violet-500", position: "left-[78%] top-[30%]", size: "h-20 w-20", visitors: 234 },
  ];

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#030414] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_14%,rgba(0,231,255,0.24),transparent_28%),radial-gradient(circle_at_82%_22%,rgba(255,94,196,0.23),transparent_32%),radial-gradient(circle_at_48%_82%,rgba(183,108,255,0.25),transparent_42%),linear-gradient(135deg,#030414_0%,#11103b_46%,#07081d_100%)]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-96 bg-gradient-to-t from-black/55 to-transparent" />

      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#05061a]/55 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-cyan-100/75">Low Poly Town Map</p>
            <h1 className="text-2xl font-black tracking-tight text-white drop-shadow-[0_0_24px_rgba(0,231,255,0.34)]">DreamScape 마을</h1>
          </div>
          <Button onClick={() => setLocation("/dashboard")} className="rounded-2xl border border-white/12 bg-white/[0.07] px-4 font-bold text-white backdrop-blur-xl hover:bg-white/[0.12]">
            대시보드로 돌아가기
          </Button>
        </div>
      </header>

      <section className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8">
        <div className="mb-8 max-w-3xl">
          <h2 className="text-5xl font-black leading-[0.96] tracking-[-0.06em] text-white sm:text-6xl">우주 성운 위에 떠 있는 작가들의 도시</h2>
          <p className="mt-5 text-lg leading-8 text-white/68">아직은 2D 월드맵 형태의 프로토타입이지만, 각 건물은 앞으로 실제 3D 공간으로 확장됩니다. 메인 갤러리, 유저 갤러리, 카페, 의상 가게를 명확히 구분해 배치했습니다.</p>
        </div>

        <div className="relative min-h-[560px] overflow-hidden rounded-[2.5rem] border border-white/12 bg-white/[0.055] p-6 shadow-[0_30px_130px_rgba(0,0,0,0.42)] backdrop-blur-2xl">
          <div className="absolute left-1/2 top-[58%] h-[26rem] w-[44rem] -translate-x-1/2 rounded-[100%] bg-gradient-to-r from-cyan-300/20 via-fuchsia-300/28 to-yellow-200/18 blur-2xl" />
          <div className="absolute left-[8%] top-[62%] h-16 w-[86%] -skew-x-12 rounded-full bg-white/[0.08]" />
          <div className="absolute left-[18%] top-[40%] h-12 w-[58%] skew-x-12 rounded-full bg-white/[0.055]" />
          <div className="absolute left-[45%] top-[18%] h-[66%] w-10 -rotate-12 rounded-full bg-white/[0.045]" />

          {buildings.map((building) => {
            const Icon = building.icon;
            return (
              <button key={building.id} onClick={building.action} className={`group absolute ${building.position} -translate-x-1/2 -translate-y-1/2 text-left`}>
                <div className={`${building.size} relative rounded-[1.35rem] bg-gradient-to-br ${building.color} shadow-[0_0_70px_rgba(255,255,255,0.18)] transition duration-300 group-hover:-translate-y-2 group-hover:scale-105`}>
                  <div className="absolute inset-x-3 top-3 h-4 rounded-sm bg-white/35" />
                  <div className="absolute bottom-0 left-1/2 h-[46%] w-[58%] -translate-x-1/2 rounded-t-2xl bg-black/22" />
                  <Icon className="absolute left-1/2 top-1/2 h-8 w-8 -translate-x-1/2 -translate-y-1/2 text-white drop-shadow-[0_0_16px_rgba(255,255,255,0.5)]" />
                </div>
                <div className="mt-3 w-56 rounded-2xl border border-white/12 bg-black/36 p-3 shadow-[0_16px_50px_rgba(0,0,0,0.35)] backdrop-blur-2xl transition group-hover:border-cyan-200/35 group-hover:bg-black/45">
                  <p className="text-sm font-black text-white">{building.name}</p>
                  <p className="mt-1 text-xs leading-5 text-white/60">{building.description}</p>
                  <p className="mt-2 text-xs font-bold text-cyan-100">방문자 {building.visitors}명</p>
                </div>
              </button>
            );
          })}

          <div className="absolute bottom-6 left-6 rounded-3xl border border-white/12 bg-black/30 p-5 backdrop-blur-2xl">
            <div className="mb-3 flex items-center gap-2 text-cyan-100"><Building2 className="h-5 w-5" /><span className="text-sm font-black">건물 구분</span></div>
            <div className="grid gap-2 text-xs text-white/65 sm:grid-cols-2">
              <span>시안: 메인 갤러리</span><span>보라: 유저 갤러리</span><span>오렌지: 카페</span><span>핑크: 의상 가게</span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
