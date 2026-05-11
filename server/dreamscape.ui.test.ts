import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const projectRoot = resolve(__dirname, "..");
const readProjectFile = (relativePath: string) =>
  readFileSync(resolve(projectRoot, relativePath), "utf8");

describe("DreamScape UI integration", () => {
  it("keeps dashboard gallery entry wired to dynamic gallery routes", () => {
    const dashboard = readProjectFile("client/src/pages/Dashboard.tsx");
    const app = readProjectFile("client/src/App.tsx");

    expect(dashboard).toContain("setLocation(`/gallery/${galleryId}`)");
    expect(dashboard).toContain("handleEnterGallery(galleries[0]?.id ?? 1)");
    expect(app).toContain("/gallery/:id");
  });

  it("renders the 3D gallery scene with a surreal room, portal, avatar, and particles", () => {
    const scene = readProjectFile("client/src/components/3D/GalleryScene.tsx");
    const room = readProjectFile("client/src/components/3D/Room.tsx");
    const avatar = readProjectFile("client/src/components/3D/Avatar.tsx");
    const portal = readProjectFile("client/src/components/3D/Portal.tsx");

    expect(scene).toContain("import Room from './Room';");
    expect(scene).toContain("import { resolveArtworkParticleOrigin } from './artworkFrameAnchors';");
    expect(scene).toContain("<Room accentColors={themePreset?.dominantColors} />");
    expect(scene).toContain("origin={artworkParticleOrigin}");
    expect(scene).toContain("<Portal");
    expect(scene).toContain("<Avatar />");
    expect(room).toContain("PaintRiver");
    expect(room).toContain("FloatingFragments");
    expect(room).toContain("CloudSculptures");
    expect(avatar).toContain("keydown");
    expect(portal).toContain("dreamscape:portal-enter");
  });

  it("uses the requested cosmic glassmorphism art direction across main pages", () => {
    const home = readProjectFile("client/src/pages/Home.tsx");
    const dashboard = readProjectFile("client/src/pages/Dashboard.tsx");
    const town = readProjectFile("client/src/pages/Town.tsx");
    const gallery = readProjectFile("client/src/pages/Gallery.tsx");

    expect(home).toContain("그림이 방 밖으로 흘러나오는 가상 갤러리");
    expect(dashboard).toContain("새 갤러리 방 만들기");
    expect(town).toContain("Low Poly Town Map");
    expect(gallery).toContain("그림에서 흘러나온 방");
    expect([home, dashboard, town, gallery].join("\n")).toContain("backdrop-blur-2xl");
  });

  it("connects particle emission to the exported artwork frame anchor rather than a hard-coded scene coordinate", () => {
    const scene = readProjectFile("client/src/components/3D/GalleryScene.tsx");
    const room = readProjectFile("client/src/components/3D/Room.tsx");
    const anchors = readProjectFile("client/src/components/3D/artworkFrameAnchors.ts");

    expect(room).toContain("export function ArtworkPortalWall");
    expect(anchors).toContain("export const ARTWORK_FRAME_ANCHORS");
    expect(anchors).toContain("resolveArtworkParticleOrigin");
    expect(scene).toContain("resolveArtworkParticleOrigin({ selectedArtworkId, uploadedArtworkActive })");
    expect(scene).toContain("origin={artworkParticleOrigin}");
    expect(scene).not.toContain("origin={[-2.72, 2.12, -4.34]}");
  });

  it("keeps the AI theme panel wired for call, apply, failure, upload save, and visual progress states", () => {
    const gallery = readProjectFile("client/src/pages/Gallery.tsx");

    expect(gallery).toContain("trpc.artwork.analyzeTheme.useMutation");
    expect(gallery).toContain("setSelectedTheme(theme as ThemePreset)");
    expect(gallery).toContain("onError: (error) => toast.error(error.message)");
    expect(gallery).toContain("trpc.artwork.upload.useMutation");
    expect(gallery).toContain("utils.gallery.get.invalidate");
    expect(gallery).toContain("uploadArtwork.isPending");
    expect(gallery).toContain("analyzeTheme.isPending");
    expect(gallery).toContain("handleFileChange");
  });

  it("wires dashboard gallery creation, visibility controls, and room style selection to tRPC mutations", () => {
    const dashboard = readProjectFile("client/src/pages/Dashboard.tsx");

    expect(dashboard).toContain("trpc.gallery.listMine.useQuery");
    expect(dashboard).toContain("trpc.gallery.create.useMutation");
    expect(dashboard).toContain("trpc.gallery.updateSettings.useMutation");
    expect(dashboard).toContain("새 갤러리 방 만들기");
    expect(dashboard).toContain("공개 상태 관리");
    expect(dashboard).toContain("방 스타일 선택");
    expect(dashboard).toContain("visibilityOptions.map");
    expect(dashboard).toContain("roomStyleOptions.map");
    expect(dashboard).toContain("handleUpdateVisibility");
    expect(dashboard).toContain("handleUpdateRoomStyle");
  });
});
