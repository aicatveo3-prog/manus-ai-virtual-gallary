import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft, Settings, Share2 } from "lucide-react";

export default function Gallery() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* 배경 효과 */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* 콘텐츠 */}
      <div className="relative z-10">
        {/* 헤더 */}
        <div className="glass-lg border-b border-white/10 sticky top-0 z-20">
          <div className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                onClick={() => setLocation("/dashboard")}
                className="btn-ghost py-2 px-3"
              >
                <ArrowLeft className="w-4 h-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-bold text-white glow-cyan">
                  My Gallery
                </h1>
                <p className="text-white/60 text-sm">갤러리 공간</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button className="btn-secondary flex items-center gap-2">
                <Share2 className="w-4 h-4" />
                공유
              </Button>
              <Button className="btn-secondary flex items-center gap-2">
                <Settings className="w-4 h-4" />
                설정
              </Button>
            </div>
          </div>
        </div>

        {/* 3D 갤러리 공간 (플레이스홀더) */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="glass-lg p-12 border-2 border-cyan-400/20 rounded-2xl">
            <div className="w-full h-96 bg-gradient-to-br from-purple-900/50 to-cyan-900/50 rounded-lg flex items-center justify-center border border-white/10">
              <div className="text-center">
                <div className="text-6xl mb-4">🎨</div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  3D 갤러리 공간
                </h2>
                <p className="text-white/60 mb-6">
                  Three.js 기반 3D 렌더링이 여기에 표시됩니다
                </p>
                <p className="text-white/40 text-sm">
                  마우스로 드래그하여 시점을 회전하고, WASD로 이동하세요
                </p>
              </div>
            </div>

            {/* 갤러리 정보 */}
            <div className="grid md:grid-cols-3 gap-6 mt-12">
              {[
                { label: "작품 수", value: "5개" },
                { label: "방문자", value: "124명" },
                { label: "좋아요", value: "89" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="text-white/60 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-cyan-400">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 빠른 액션 */}
          <div className="grid md:grid-cols-2 gap-6 mt-12">
            <div className="glass-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">작품 추가</h3>
              <p className="text-white/60 mb-4">
                새로운 작품을 갤러리에 업로드하세요
              </p>
              <Button className="btn-primary w-full">작품 업로드</Button>
            </div>
            <div className="glass-lg p-6">
              <h3 className="text-lg font-bold text-white mb-4">테마 설정</h3>
              <p className="text-white/60 mb-4">
                갤러리의 색상과 분위기를 커스터마이징하세요
              </p>
              <Button className="btn-primary w-full">테마 편집</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
