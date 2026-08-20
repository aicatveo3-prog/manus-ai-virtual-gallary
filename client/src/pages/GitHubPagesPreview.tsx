import { useState } from "react";
import { ArrowUpRight, Github, Sparkles } from "lucide-react";
import GalleryScene from "@/components/3D/GalleryScene";

const themePresets = [
  {
    id: "paint-river",
    name: "Paint River",
    label: "청록의 흐름",
    dominantColors: ["#32e8ff", "#7d6bff", "#f7d2ff"],
    lightingConfig: { type: "mixed", intensity: 1.15 },
    particleConfig: { speed: 0.75, spread: 1.1, density: 88 },
  },
  {
    id: "velvet-nebula",
    name: "Velvet Nebula",
    label: "보랏빛 성운",
    dominantColors: ["#ff9bd6", "#a46dff", "#fbebbd"],
    lightingConfig: { type: "rim", intensity: 1.28 },
    particleConfig: { speed: 0.48, spread: 1.45, density: 102 },
  },
  {
    id: "crystal-bloom",
    name: "Crystal Bloom",
    label: "수정의 개화",
    dominantColors: ["#8fffe5", "#62b7ff", "#e9ffbd"],
    lightingConfig: { type: "spot", intensity: 1.05 },
    particleConfig: { speed: 0.62, spread: 0.92, density: 74 },
  },
];

const liveUrl = "https://dreamgallery-ghuzn6ge.manus.space";
const repoUrl = "https://github.com/aicatveo3-prog/manus-ai-virtual-gallary";

export default function GitHubPagesPreview() {
  const [themeIndex, setThemeIndex] = useState(0);
  const activeTheme = themePresets[themeIndex];

  return (
    <main className="min-h-screen overflow-x-hidden bg-[#050617] text-white">
      <header className="absolute inset-x-0 top-0 z-20 mx-auto flex w-full max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-cyan-100/30 bg-cyan-200/10 shadow-[0_0_30px_rgba(52,232,255,.28)]">
            <Sparkles className="h-5 w-5 text-cyan-100" />
          </span>
          <div>
            <p className="text-sm font-black tracking-[0.22em] text-cyan-50">DREAMSCAPE</p>
            <p className="text-[10px] font-semibold tracking-[0.18em] text-white/45">GITHUB PAGES PREVIEW</p>
          </div>
        </div>
        <a
          href={repoUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-white/80 transition hover:border-cyan-200/45 hover:bg-cyan-100/10"
        >
          <Github className="h-4 w-4" /> Source
        </a>
      </header>

      <section className="relative min-h-screen">
        <div className="absolute inset-0">
          <GalleryScene themePreset={activeTheme} selectedArtworkId={activeTheme.id} />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(3,4,18,.88)_0%,rgba(3,4,18,.52)_42%,rgba(3,4,18,.08)_100%)]" />
        <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl items-end px-5 pb-12 pt-28 sm:items-center sm:px-8 sm:pb-0">
          <div className="max-w-xl">
            <p className="inline-flex items-center gap-2 rounded-full border border-cyan-100/20 bg-cyan-100/10 px-4 py-2 text-[11px] font-black tracking-[0.22em] text-cyan-50">
              <Sparkles className="h-3.5 w-3.5" /> INTERACTIVE ART UNIVERSE
            </p>
            <h1 className="mt-6 text-5xl font-black leading-[.95] tracking-[-.07em] sm:text-7xl">
              그림이 방<br />밖으로 흘러나오는<br />가상 갤러리
            </h1>
            <p className="mt-6 max-w-lg text-base leading-7 text-white/65 sm:text-lg">
              작품의 색감과 분위기에 따라 빛, 파티클, 포탈이 달라지는 DreamScape의 3D 전시 경험을 미리 확인하세요.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={liveUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#5deaff,#d08cff)] px-5 py-3 text-sm font-black text-[#100a2c] shadow-[0_0_34px_rgba(71,225,255,.42)] transition hover:scale-[1.02]"
              >
                실제 갤러리 열기 <ArrowUpRight className="h-4 w-4" />
              </a>
              <a href="#themes" className="rounded-2xl border border-white/20 bg-white/5 px-5 py-3 text-sm font-bold text-white/90 transition hover:bg-white/10">
                테마 미리보기
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="themes" className="relative z-10 border-t border-white/10 bg-[#08091d] px-5 py-16 sm:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 lg:grid-cols-[.9fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-black tracking-[0.24em] text-cyan-200">THEME PRESETS</p>
            <h2 className="mt-3 text-3xl font-black tracking-[-.045em] sm:text-5xl">하나의 작품, 다른 우주.</h2>
            <p className="mt-4 max-w-lg leading-7 text-white/60">이 정적 미리보기에서도 테마를 바꾸면 3D 조명·공간색·파티클이 함께 전환됩니다.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {themePresets.map((theme, index) => {
              const selected = index === themeIndex;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setThemeIndex(index)}
                  className={`rounded-3xl border p-5 text-left transition ${selected ? "border-cyan-100/55 bg-cyan-100/10 shadow-[0_0_34px_rgba(74,227,255,.15)]" : "border-white/10 bg-white/[.035] hover:border-white/25"}`}
                >
                  <span className="mb-8 flex gap-1.5">
                    {theme.dominantColors.map((color) => <i key={color} className="h-5 w-5 rounded-full border border-white/30" style={{ backgroundColor: color }} />)}
                  </span>
                  <span className="block text-base font-black">{theme.name}</span>
                  <span className="mt-1 block text-sm text-white/48">{theme.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#050617] px-5 py-7 text-center text-sm text-white/45">
        GitHub Pages 정적 미리보기입니다. 작품 업로드, 로그인, AI 분석 및 저장 기능은 <a className="font-bold text-cyan-200 underline underline-offset-4" href={liveUrl} target="_blank" rel="noreferrer">실제 DreamScape 서비스</a>에서 이용할 수 있습니다.
      </footer>
    </main>
  );
}
