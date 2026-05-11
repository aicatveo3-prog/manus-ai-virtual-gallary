import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { ArrowLeft, Settings, Share2 } from "lucide-react";
import GalleryScene from "@/components/3D/GalleryScene";
import { useState } from "react";

export default function Gallery() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [isLoading, setIsLoading] = useState(true);

  return (
    <div className="w-full h-screen bg-black relative">
      {/* 3D 갤러리 씬 */}
      <GalleryScene onReady={() => setIsLoading(false)} />

      {/* 헤더 */}
      <div className="absolute top-0 left-0 right-0 z-20 glass-lg border-b border-white/10">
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
              <p className="text-white/60 text-sm">3D 갤러리 공간</p>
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

      {/* 로딩 오버레이 */}
      {isLoading && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="text-center">
            <div className="animate-spin text-4xl mb-4">✨</div>
            <p className="text-white text-lg">갤러리 로딩 중...</p>
          </div>
        </div>
      )}

      {/* 컨트롤 안내 */}
      <div className="fixed bottom-6 left-6 glass-lg p-4 rounded-lg border border-white/10 text-white/60 text-sm max-w-xs z-40">
        <p className="font-semibold text-white mb-2">🎮 컨트롤</p>
        <p>• W/A/S/D: 이동</p>
        <p>• 마우스: 카메라 회전</p>
        <p>• 클릭: 상호작용</p>
      </div>

      {/* 갤러리 정보 (우측 상단) */}
      <div className="fixed top-24 right-6 glass-lg p-6 rounded-lg border border-white/10 max-w-sm z-40">
        <h3 className="text-lg font-bold text-white mb-4">갤러리 정보</h3>
        <div className="space-y-3">
          <div>
            <p className="text-white/60 text-sm">작품 수</p>
            <p className="text-2xl font-bold text-cyan-400">5개</p>
          </div>
          <div>
            <p className="text-white/60 text-sm">방문자</p>
            <p className="text-2xl font-bold text-pink-400">124명</p>
          </div>
          <div>
            <p className="text-white/60 text-sm">좋아요</p>
            <p className="text-2xl font-bold text-purple-400">89</p>
          </div>
        </div>
      </div>
    </div>
  );
}
