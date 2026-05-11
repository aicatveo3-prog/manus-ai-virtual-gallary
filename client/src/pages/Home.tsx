import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { ArrowRight, Boxes, DoorOpen, Orbit, Palette, Sparkles, Wand2 } from "lucide-react";
import { useEffect, useMemo } from "react";
import { useLocation } from "wouter";

export default function Home() {
  const { loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && !loading) setLocation("/dashboard");
  }, [isAuthenticated, loading, setLocation]);

  const stars = useMemo(
    () =>
      Array.from({ length: 120 }).map((_, i) => ({
        id: i,
        left: (i * 37) % 100,
        top: (i * 61) % 100,
        size: 0.7 + ((i * 13) % 18) / 10,
        delay: `${(i * 97) % 2400}ms`,
      })),
    []
  );

  if (isAuthenticated && !loading) return null;

  const features = [
    {
      icon: DoorOpen,
      title: "방 안에 열리는 세계",
      description: "흰 벽에 그림을 거는 방식이 아니라, 작품의 색과 감정이 방 전체로 흘러나오도록 설계합니다.",
      color: "from-cyan-200 via-sky-300 to-blue-500",
    },
    {
      icon: Boxes,
      title: "작가별 3D 갤러리",
      description: "각 작가는 여러 개의 방을 만들고, 포탈·조명·오브젝트로 자신만의 상상 공간을 구성합니다.",
      color: "from-fuchsia-200 via-pink-300 to-violet-500",
    },
    {
      icon: Wand2,
      title: "작품 기반 AI 테마",
      description: "작품 이미지를 분석해 조명, 파티클, 공간 분위기를 자동으로 제안하는 제작 도구를 목표로 합니다.",
      color: "from-amber-100 via-yellow-300 to-pink-400",
    },
  ];

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-[#030414] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(0,231,255,0.22),transparent_30%),radial-gradient(circle_at_78%_24%,rgba(255,94,196,0.24),transparent_34%),radial-gradient(circle_at_50%_88%,rgba(183,108,255,0.26),transparent_42%),linear-gradient(135deg,#030414_0%,#11103b_48%,#07081d_100%)]" />
      <div className="absolute inset-0 opacity-70">
        {stars.map((star) => (
          <span
            key={star.id}
            className="absolute rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.9)] animate-pulse"
            style={{ left: `${star.left}%`, top: `${star.top}%`, width: `${star.size}px`, height: `${star.size}px`, animationDelay: star.delay }}
          />
        ))}
      </div>

      <div className="pointer-events-none absolute left-1/2 top-[18%] h-[36rem] w-[36rem] -translate-x-1/2 rounded-full border border-cyan-200/10 bg-cyan-200/[0.03] blur-[1px]" />
      <div className="pointer-events-none absolute -right-28 top-20 h-80 w-80 rounded-full border border-fuchsia-200/30 bg-fuchsia-300/10 shadow-[0_0_120px_rgba(255,94,196,0.35)]" />
      <div className="pointer-events-none absolute -left-20 bottom-20 h-72 w-72 rounded-full border border-cyan-200/30 bg-cyan-300/10 shadow-[0_0_110px_rgba(0,231,255,0.32)]" />

      <section className="relative z-10 mx-auto grid min-h-screen max-w-7xl items-center gap-10 px-5 py-20 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
        <div>
          <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/14 bg-white/[0.07] px-4 py-2 text-xs font-bold uppercase tracking-[0.24em] text-cyan-100 shadow-[0_0_34px_rgba(0,231,255,0.18)] backdrop-blur-xl">
            <Sparkles className="h-4 w-4" /> Interactive Art Universe
          </div>

          <h1 className="max-w-4xl break-keep text-[3.35rem] font-black leading-[0.94] tracking-[-0.055em] text-white drop-shadow-[0_0_34px_rgba(0,231,255,0.35)] min-[430px]:text-6xl sm:text-7xl lg:text-8xl">
            그림이 방 밖으로 흘러나오는 가상 갤러리
          </h1>
          <p className="mt-7 max-w-2xl text-base leading-8 text-white/72 sm:text-xl">
            DreamScape는 작품을 단순히 전시하지 않고, 작품의 색감과 분위기를 **걸어 들어갈 수 있는 3D 세계**로 바꾸는 몰입형 아트 플랫폼입니다.
          </p>

          <div className="mt-9 flex w-full flex-col gap-3 sm:flex-row">
            <a className="w-full sm:w-auto" href={getLoginUrl()}>
              <Button className="group h-14 w-full rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-300 to-fuchsia-300 px-7 text-base font-black text-slate-950 shadow-[0_0_38px_rgba(0,231,255,0.36)] hover:scale-[1.02] hover:shadow-[0_0_56px_rgba(255,94,196,0.38)] sm:w-auto">
                첫 번째 방 만들기 <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </a>
            <Button className="h-14 w-full rounded-2xl border border-white/16 bg-white/[0.07] px-7 text-base font-bold text-white backdrop-blur-xl hover:bg-white/[0.12] sm:w-auto">
              콘셉트 보기
            </Button>
          </div>
        </div>

        <div className="relative mx-auto h-[440px] w-full max-w-[560px] sm:h-[560px]">
          <div className="absolute inset-8 rounded-[3rem] border border-white/12 bg-white/[0.055] shadow-[0_30px_130px_rgba(0,0,0,0.48)] backdrop-blur-2xl" />
          <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-cyan-200 via-fuchsia-300 to-violet-500 opacity-90 blur-[1px] shadow-[0_0_110px_rgba(183,108,255,0.58)]" />
          <div className="absolute left-[18%] top-[18%] h-28 w-28 rounded-full border border-cyan-100/45 bg-cyan-200/15 shadow-[0_0_70px_rgba(0,231,255,0.38)] backdrop-blur-xl" />
          <div className="absolute bottom-[17%] right-[12%] h-36 w-36 rounded-full border border-fuchsia-100/35 bg-fuchsia-300/15 shadow-[0_0_90px_rgba(255,94,196,0.38)] backdrop-blur-xl" />
          <div className="absolute left-[17%] right-[17%] top-[54%] h-24 rounded-[100%] bg-gradient-to-r from-cyan-300/30 via-fuchsia-300/40 to-yellow-200/30 blur-xl" />

          <div className="absolute left-4 right-4 top-[58%] rounded-[2rem] border border-white/16 bg-[#090a24]/70 p-5 shadow-[0_24px_90px_rgba(0,0,0,0.45)] backdrop-blur-2xl sm:left-10 sm:right-10 sm:rounded-[2.5rem] sm:p-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.26em] text-cyan-100">Room Preview</p>
            <h2 className="text-2xl font-black text-white">A room becomes a dream world</h2>
            <p className="mt-2 text-sm leading-6 text-white/64">중앙의 감정 핵, 떠다니는 조각, 물감처럼 흐르는 길, 다음 공간으로 이어지는 포탈을 기본 구조로 삼습니다.</p>
          </div>

          <Orbit className="absolute right-[20%] top-[22%] h-16 w-16 text-cyan-100/70 drop-shadow-[0_0_24px_rgba(0,231,255,0.55)]" />
          <Palette className="absolute bottom-[22%] left-[16%] h-12 w-12 text-fuchsia-100/70 drop-shadow-[0_0_22px_rgba(255,94,196,0.55)]" />
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <div className="grid gap-5 md:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="group rounded-[2rem] border border-white/12 bg-white/[0.06] p-6 shadow-[0_24px_80px_rgba(0,0,0,0.28)] backdrop-blur-2xl transition hover:-translate-y-1 hover:border-cyan-200/35 hover:bg-white/[0.085]">
                <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} text-slate-950 shadow-[0_0_34px_rgba(255,255,255,0.18)]`}>
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mb-2 text-xl font-black text-white">{feature.title}</h3>
                <p className="text-sm leading-7 text-white/64">{feature.description}</p>
              </article>
            );
          })}
        </div>
      </section>
    </main>
  );
}
