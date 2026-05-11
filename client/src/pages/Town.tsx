import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Home, Users, Coffee, Shirt } from "lucide-react";

export default function Town() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const buildings = [
    {
      id: 1,
      name: "메인 갤러리",
      description: "플랫폼의 중심 갤러리",
      icon: Home,
      color: "from-cyan-400 to-blue-500",
      visitors: 342,
    },
    {
      id: 2,
      name: "유저 갤러리",
      description: "다른 작가들의 갤러리",
      icon: Users,
      color: "from-purple-400 to-pink-500",
      visitors: 1203,
    },
    {
      id: 3,
      name: "카페",
      description: "작가들이 만나는 공간",
      icon: Coffee,
      color: "from-orange-400 to-red-500",
      visitors: 456,
    },
    {
      id: 4,
      name: "의상 가게",
      description: "아바타 커스터마이징",
      icon: Shirt,
      color: "from-pink-400 to-rose-500",
      visitors: 234,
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
                DreamScape 마을
              </h1>
              <p className="text-white/60">
                다른 작가들의 갤러리를 방문하고 소통하세요
              </p>
            </div>
            <Button
              onClick={() => setLocation("/dashboard")}
              className="btn-secondary"
            >
              대시보드로 돌아가기
            </Button>
          </div>
        </div>

        {/* 3D 마을 공간 (플레이스홀더) */}
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="glass-lg p-12 border-2 border-cyan-400/20 rounded-2xl mb-12">
            <div className="w-full h-96 bg-gradient-to-br from-purple-900/50 to-cyan-900/50 rounded-lg flex items-center justify-center border border-white/10">
              <div className="text-center">
                <div className="text-6xl mb-4">🏘️</div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  3D 마을 공간
                </h2>
                <p className="text-white/60 mb-6">
                  로우 폴리 스타일의 3D 마을이 여기에 표시됩니다
                </p>
                <p className="text-white/40 text-sm">
                  건물을 클릭하여 갤러리에 입장하세요
                </p>
              </div>
            </div>
          </div>

          {/* 건물 목록 */}
          <div>
            <h2 className="text-2xl font-bold text-white mb-8">마을의 건물들</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {buildings.map((building) => {
                const Icon = building.icon;
                return (
                  <div
                    key={building.id}
                    className="glass-lg p-6 hover:border-cyan-400/50 transition-all duration-300 cursor-pointer group"
                  >
                    {/* 건물 아이콘 */}
                    <div
                      className={`w-full h-24 rounded-lg bg-gradient-to-br ${building.color} mb-4 opacity-80 group-hover:opacity-100 transition-opacity flex items-center justify-center`}
                    >
                      <Icon className="w-12 h-12 text-white" />
                    </div>

                    {/* 건물 정보 */}
                    <h3 className="text-lg font-bold text-white mb-1">
                      {building.name}
                    </h3>
                    <p className="text-white/70 text-sm mb-4">
                      {building.description}
                    </p>

                    {/* 방문자 수 */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-cyan-400 text-xs font-semibold">
                        방문자 {building.visitors}명
                      </span>
                    </div>

                    {/* 입장 버튼 */}
                    <Button className="btn-primary w-full py-2 text-sm">
                      입장하기
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 정보 섹션 */}
          <div className="glass-lg p-8 mt-12 border-cyan-400/20">
            <h3 className="text-2xl font-bold text-white mb-6">마을 정보</h3>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  title: "활동 작가",
                  value: "2,341명",
                  description: "현재 활동 중인 작가",
                },
                {
                  title: "갤러리",
                  value: "5,234개",
                  description: "공개된 갤러리",
                },
                {
                  title: "작품",
                  value: "23,456개",
                  description: "전시 중인 작품",
                },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <p className="text-3xl font-bold text-cyan-400 mb-2">
                    {stat.value}
                  </p>
                  <p className="text-white font-semibold mb-1">{stat.title}</p>
                  <p className="text-white/60 text-sm">{stat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
