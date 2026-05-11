import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Plus, LogOut, MapPin } from "lucide-react";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();

  const handleLogout = async () => {
    await logout();
    setLocation("/");
  };

  const handleGoToTown = () => {
    setLocation("/town");
  };

  // 샘플 갤러리 데이터
  const galleries = [
    {
      id: 1,
      name: "My First Gallery",
      description: "첫 번째 갤러리 공간",
      artworks: 3,
      color: "from-cyan-400 to-blue-500",
    },
    {
      id: 2,
      name: "Dream Space",
      description: "꿈과 상상의 공간",
      artworks: 5,
      color: "from-purple-400 to-pink-500",
    },
  ];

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
            <div>
              <h1 className="text-3xl font-bold text-white glow-cyan mb-1">
                DreamScape
              </h1>
              <p className="text-white/60">환영합니다, {user?.name}!</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleGoToTown}
                className="btn-secondary flex items-center gap-2"
              >
                <MapPin className="w-4 h-4" />
                마을 탐방
              </Button>
              <Button onClick={handleLogout} className="btn-ghost flex items-center gap-2">
                <LogOut className="w-4 h-4" />
                로그아웃
              </Button>
            </div>
          </div>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          {/* 갤러리 섹션 */}
          <div className="mb-12">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  내 갤러리
                </h2>
                <p className="text-white/60">
                  당신의 예술 세계를 만들고 관리하세요
                </p>
              </div>
              <Button className="btn-primary flex items-center gap-2">
                <Plus className="w-5 h-5" />
                새 갤러리 만들기
              </Button>
            </div>

            {/* 갤러리 그리드 */}
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleries.map((gallery) => (
                <div
                  key={gallery.id}
                  className="glass-lg p-6 hover:border-cyan-400/50 transition-all duration-300 cursor-pointer group"
                >
                  {/* 갤러리 썸네일 */}
                  <div
                    className={`w-full h-40 rounded-lg bg-gradient-to-br ${gallery.color} mb-4 opacity-80 group-hover:opacity-100 transition-opacity`}
                  />

                  {/* 갤러리 정보 */}
                  <h3 className="text-xl font-bold text-white mb-1">
                    {gallery.name}
                  </h3>
                  <p className="text-white/70 text-sm mb-4">
                    {gallery.description}
                  </p>

                  {/* 작품 수 */}
                  <div className="flex items-center justify-between">
                    <span className="text-cyan-400 text-sm font-semibold">
                      작품 {gallery.artworks}개
                    </span>
                    <Button className="btn-ghost py-1 px-3 text-sm">
                      입장
                    </Button>
                  </div>
                </div>
              ))}

              {/* 새 갤러리 추가 카드 */}
              <div className="glass-lg p-6 border-2 border-dashed border-white/20 hover:border-cyan-400/50 transition-all duration-300 cursor-pointer flex items-center justify-center min-h-64 group">
                <div className="text-center">
                  <div className="w-12 h-12 rounded-lg bg-white/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-white/20 transition-colors">
                    <Plus className="w-6 h-6 text-white/60 group-hover:text-cyan-400 transition-colors" />
                  </div>
                  <p className="text-white/60 group-hover:text-white transition-colors">
                    새 갤러리 만들기
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 빠른 시작 섹션 */}
          <div className="glass-lg p-8 border-cyan-400/20">
            <h3 className="text-2xl font-bold text-white mb-6">빠른 시작</h3>
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  title: "작품 업로드",
                  description: "당신의 작품을 갤러리에 추가하세요",
                  action: "업로드",
                },
                {
                  title: "AI 테마 생성",
                  description: "작품에 맞는 갤러리 테마를 자동 생성",
                  action: "시작",
                },
                {
                  title: "마을 탐방",
                  description: "다른 작가들의 갤러리를 방문하세요",
                  action: "탐방",
                },
              ].map((item, i) => (
                <div key={i} className="text-center">
                  <h4 className="text-lg font-semibold text-white mb-2">
                    {item.title}
                  </h4>
                  <p className="text-white/60 text-sm mb-4">
                    {item.description}
                  </p>
                  <Button className="btn-secondary py-2 px-4 text-sm">
                    {item.action}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
