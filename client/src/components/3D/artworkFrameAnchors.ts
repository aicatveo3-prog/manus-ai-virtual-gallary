export type ArtworkFrameAnchorId = 'paint-river' | 'ember-garden' | 'memory-observatory' | 'uploaded-preview' | 'default';

export type Vec3Tuple = [number, number, number];

export type ArtworkParticleOriginInput = {
  selectedArtworkId?: string | null;
  uploadedArtworkActive?: boolean;
};

export const ARTWORK_FRAME_CENTER: Vec3Tuple = [0, 4.1, -6.79];

export const ARTWORK_FRAME_ANCHORS: Record<ArtworkFrameAnchorId, Vec3Tuple> = {
  default: [-1.7, 4.05, -6.48],
  'paint-river': [-1.7, 4.05, -6.48],
  'ember-garden': [0.05, 4.18, -6.46],
  'memory-observatory': [1.7, 4.05, -6.48],
  'uploaded-preview': [0.05, 4.28, -6.42],
};

export function resolveArtworkParticleOrigin({
  selectedArtworkId,
  uploadedArtworkActive = false,
}: ArtworkParticleOriginInput): Vec3Tuple {
  if (uploadedArtworkActive) {
    return ARTWORK_FRAME_ANCHORS['uploaded-preview'];
  }

  if (selectedArtworkId && selectedArtworkId in ARTWORK_FRAME_ANCHORS) {
    return ARTWORK_FRAME_ANCHORS[selectedArtworkId as ArtworkFrameAnchorId];
  }

  return ARTWORK_FRAME_ANCHORS.default;
}
