import { and, desc, eq, or } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { Artwork, Gallery, InsertArtwork, InsertGallery, InsertUser, artworks, galleries, users } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function listGalleriesForOwner(ownerId: number): Promise<Gallery[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(galleries).where(eq(galleries.ownerId, ownerId)).orderBy(desc(galleries.updatedAt));
}

export async function listPublicGalleries(): Promise<Gallery[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(galleries).where(eq(galleries.visibility, "public")).orderBy(desc(galleries.updatedAt)).limit(24);
}

export async function createGallery(input: InsertGallery): Promise<Gallery> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const result = await db.insert(galleries).values(input).$returningId();
  const insertedId = result[0]?.id;
  if (!insertedId) throw new Error("Gallery creation failed");

  const [gallery] = await db.select().from(galleries).where(eq(galleries.id, insertedId)).limit(1);
  if (!gallery) throw new Error("Created gallery was not found");
  return gallery;
}

export async function updateGallerySettings(input: {
  galleryId: number;
  ownerId: number;
  title?: string;
  description?: string | null;
  visibility?: "private" | "public" | "unlisted";
  roomStyle?: "nebula" | "paintRiver" | "cloudArchive" | "lunarStage";
  themePreset?: string | null;
}): Promise<Gallery> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const updateSet: Partial<InsertGallery> = {};
  if (input.title !== undefined) updateSet.title = input.title;
  if (input.description !== undefined) updateSet.description = input.description;
  if (input.visibility !== undefined) updateSet.visibility = input.visibility;
  if (input.roomStyle !== undefined) updateSet.roomStyle = input.roomStyle;
  if (input.themePreset !== undefined) updateSet.themePreset = input.themePreset;

  await db.update(galleries).set(updateSet).where(and(eq(galleries.id, input.galleryId), eq(galleries.ownerId, input.ownerId)));
  const [gallery] = await db.select().from(galleries).where(and(eq(galleries.id, input.galleryId), eq(galleries.ownerId, input.ownerId))).limit(1);
  if (!gallery) throw new Error("Gallery not found or permission denied");
  return gallery;
}

export async function getGalleryForViewer(galleryId: number, viewerId?: number): Promise<Gallery | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const visibilityClause = viewerId
    ? or(eq(galleries.ownerId, viewerId), eq(galleries.visibility, "public"), eq(galleries.visibility, "unlisted"))
    : or(eq(galleries.visibility, "public"), eq(galleries.visibility, "unlisted"));

  const [gallery] = await db.select().from(galleries).where(and(eq(galleries.id, galleryId), visibilityClause)).limit(1);
  return gallery;
}

export async function getGalleryOwnedByUser(galleryId: number, ownerId: number): Promise<Gallery | undefined> {
  const db = await getDb();
  if (!db) return undefined;

  const [gallery] = await db.select().from(galleries).where(and(eq(galleries.id, galleryId), eq(galleries.ownerId, ownerId))).limit(1);
  return gallery;
}

export async function listArtworksForGallery(galleryId: number): Promise<Artwork[]> {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(artworks).where(eq(artworks.galleryId, galleryId)).orderBy(desc(artworks.createdAt));
}

export async function createArtwork(input: InsertArtwork): Promise<Artwork> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const result = await db.insert(artworks).values(input).$returningId();
  const insertedId = result[0]?.id;
  if (!insertedId) throw new Error("Artwork creation failed");

  const [artwork] = await db.select().from(artworks).where(eq(artworks.id, insertedId)).limit(1);
  if (!artwork) throw new Error("Created artwork was not found");
  return artwork;
}
