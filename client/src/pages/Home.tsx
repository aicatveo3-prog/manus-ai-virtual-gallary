import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { getLoginUrl } from "@/const";
import { Sparkles, Zap, Users, Palette } from "lucide-react";
import { useLocation } from "wouter";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  // 배경 별 생성
  const stars = Array.from({ length: 100 }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    top: Math.random() * 100,
    size: Math.random() * 2 + 0.5,
    duration: Math.random() * 3 + 2,
  }));

  if (isAuthenticated && !loading) {
    setLocation("/dashboard");
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 relative overflow-hidden">
      {/* 별 배경 */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              left: `${star.left}%`,
              top: `${star.top}%`,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: Math.random() * 0.7 + 0.3,
              animation: `twinkle ${star.duration}s infinite`,
            }}
          />
        ))}
      </div>

      {/* 성운 글로우 */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-purple-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-cyan-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />

      {/* 콘텐츠 */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4">
        <div className="max-w-4xl w-full">
          {/* 헤더 */}
          <div className="text-center mb-16 animate-fade-in">
            <h1 className="text-6xl md:text-7xl font-bold mb-6 glow-cyan">
              DreamScape
            </h1>
            <p className="text-xl md:text-2xl text-white/80 mb-4">
              당신의 예술 세계를 3D 우주에 펼쳐보세요
            </p>
            <p className="text-lg text-white/60">
              작품에서 영감을 받은 몰입형 갤러리 공간을 만들고, 다른 작가들과 만나세요
            </p>
          </div>

          {/* 기능 카드 */}
          <div className="grid md:grid-cols-2 gap-6 mb-16">
            {[
              {
                icon: Palette,
                title: "당신의 갤러리",
                description: "작품에 맞는 3D 공간을 만들고 커스터마이징하세요",
                color: "from-cyan-400 to-blue-500",
              },
              {
                icon: Sparkles,
                title: "AI 테마 생성",
                description: "작품을 업로드하면 AI가 최적의 갤러리 테마를 추천합니다",
                color: "from-purple-400 to-pink-500",
              },
              {
                icon: Users,
                title: "커뮤니티",
                description: "마을에서 다른 작가들의 갤러리를 방문하고 소통하세요",
                color: "from-pink-400 to-red-500",
              },
              {
                icon: Zap,
                title: "작품 거래",
                description: "당신의 작품을 판매하고 다른 작가의 작품을 구매하세요",
                color: "from-yellow-400 to-orange-500",
              },
            ].map((feature, i) => {
              const Icon = feature.icon;
              return (
                <div
                  key={i}
                  className="glass-lg p-8 hover:border-cyan-400/50 transition-all duration-300 group cursor-pointer animate-fade-in"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  <div
                    className={`w-12 h-12 rounded-lg bg-gradient-to-br ${feature.color} p-2.5 mb-4 group-hover:scale-110 transition-transform`}
                  >
                    <Icon className="w-full h-full text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-white/70">{feature.description}</p>
                </div>
              );
            })}
          </div>

          {/* CTA 버튼 */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12 animate-fade-in">
            <a href={getLoginUrl()}>
              <Button className="btn-primary px-8 py-3 text-lg">
                시작하기
              </Button>
            </a>
            <Button className="btn-secondary px-8 py-3 text-lg">
              더 알아보기
            </Button>
          </div>

          {/* 하단 텍스트 */}
          <div className="text-center text-white/50 text-sm">
            <p>© 2026 DreamScape. 당신의 예술 세계를 만들어보세요.</p>
          </div>
        </div>
      </div>

      {/* CSS 애니메이션 */}
      <style>{`
        @keyframes twinkle {
          0%, 100% { opacity: 0.3; }
          50% { opacity: 1; }
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
}
