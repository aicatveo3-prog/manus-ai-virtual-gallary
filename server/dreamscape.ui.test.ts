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
    expect(dashboard).toContain("handleEnterGallery(1)");
    expect(app).toContain("/gallery/:id");
  });

  it("renders the 3D gallery scene with a surreal room, portal, avatar, and particles", () => {
    const scene = readProjectFile("client/src/components/3D/GalleryScene.tsx");
    const room = readProjectFile("client/src/components/3D/Room.tsx");
    const avatar = readProjectFile("client/src/components/3D/Avatar.tsx");
    const portal = readProjectFile("client/src/components/3D/Portal.tsx");

    expect(scene).toContain("<Room />");
    expect(scene).toContain("<ParticleSystem />");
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
    expect(dashboard).toContain("방 안에 들어간 세계");
    expect(town).toContain("Low Poly Town Map");
    expect(gallery).toContain("그림에서 흘러나온 방");
    expect([home, dashboard, town, gallery].join("\n")).toContain("backdrop-blur-2xl");
  });
});
