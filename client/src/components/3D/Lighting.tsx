import React from 'react';

export interface LightingConfig {
  type?: 'ambient' | 'rim' | 'spot' | 'mixed' | string;
  intensity?: number;
  spread?: number;
}

interface LightingProps {
  colors?: string[];
  config?: LightingConfig;
}

function clamp(value: number | undefined, min: number, max: number, fallback: number) {
  if (typeof value !== 'number' || Number.isNaN(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export default function Lighting({ colors = ["#00f0ff", "#ff006e", "#b537f2"], config }: LightingProps) {
  const [primary, secondary, tertiary] = colors.length >= 3 ? colors : ["#00f0ff", "#ff006e", "#b537f2"];
  const intensity = clamp(config?.intensity, 0.4, 1.6, 1.05);
  const spread = clamp(config?.spread, 0.2, 1.8, 0.75);
  const isAmbient = config?.type === 'ambient';
  const isSpot = config?.type === 'spot';
  const isRim = config?.type === 'rim';

  return (
    <>
      <directionalLight
        position={[5 * spread, 10, 5 * spread]}
        intensity={(isAmbient ? 0.84 : 1.18) * intensity}
        color={primary}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-far={50}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />

      <pointLight position={[-5.4 * spread, 5, 5.2]} intensity={(isRim ? 1.15 : 0.82) * intensity} color={secondary} />
      <pointLight position={[0, 8, -5.4 * spread]} intensity={(isAmbient ? 0.95 : 0.66) * intensity} color={tertiary} />
      <pointLight position={[3.5, 2.6, -3.8]} intensity={(isSpot ? 0.78 : 0.45) * intensity} color={primary} />
      {isSpot && <spotLight position={[-2.7, 4.4, -1.7]} angle={0.42 + spread * 0.06} penumbra={0.78} intensity={1.8 * intensity} color={primary} castShadow />}

      <ambientLight intensity={(isAmbient ? 0.62 : 0.42) * intensity} color="#ffffff" />
      <hemisphereLight args={[primary, "#08091e", (isAmbient ? 0.72 : 0.56) * intensity]} />
    </>
  );
}
