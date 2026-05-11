import React from 'react';

export default function Lighting() {
  return (
    <>
      {/* 주 광원 - 시안 색상 */}
      <directionalLight
        position={[5, 10, 5]}
        intensity={1.2}
        color="#00f0ff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      {/* 보조 광원 - 핑크 */}
      <pointLight position={[-5, 5, 5]} intensity={0.8} color="#ff006e" />

      {/* 보조 광원 - 자주색 */}
      <pointLight position={[0, 8, -5]} intensity={0.6} color="#b537f2" />

      {/* 환경광 */}
      <ambientLight intensity={0.5} color="#ffffff" />

      {/* 헤미스피어 라이트 (하늘 색상) */}
      <hemisphereLight
        args={["#667eea", "#1a1f3a", 0.6]}
      />
    </>
  );
}
