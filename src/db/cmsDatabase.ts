import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { asc, desc, eq } from 'drizzle-orm';
import {
  CmsAbout,
  CmsCampaign,
  CmsCollection,
  CmsLookbookEntry,
  CmsPublishStatus,
  Product,
  PublicContentPayload,
} from '../types.ts';
import {
  CODFIT_ACCESSORIES_IMAGES,
  CODFIT_BRAND,
  CODFIT_SHIRTS_TEES_IMAGES,
  CODFIT_SUNGLASSES_IMAGES,
  INITIAL_ABOUT,
  INITIAL_CAMPAIGNS,
  INITIAL_COLLECTIONS,
  INITIAL_COUPONS,
  INITIAL_LOOKBOOK,
  INITIAL_PRODUCTS,
} from './seedData.ts';
import {
  aboutContent,
  adminUsers,
  campaigns,
  collections,
  lookbook,
  lookbookImages,
  mediaUploads,
  productImages,
  products,
} from './schema.ts';
import {
  getCurrentDatabaseStatus,
  getPgDrizzle,
  isPostgresActive,
  verifyAndInitializePostgres,
} from './postgres.ts';

export type CmsSectionName = 'campaigns' | 'products' | 'lookbook' | 'collections';

const TABLE_BY_SECTION: Record<CmsSectionName, string> = {
  campaigns: 'cms_campaigns',
  products: 'cms_products',
  lookbook: 'cms_lookbook',
  collections: 'cms_collections',
};

function resolveWritableDataPath(): string {
  if (!process.env.VERCEL) {
    try {
      const localDir = path.resolve(process.cwd(), 'data');
      fs.mkdirSync(localDir, { recursive: true });
      fs.accessSync(localDir, fs.constants.W_OK);
      return path.join(localDir, 'codfit.db');
    } catch {
      // Fall back to os.tmpdir() on read-only filesystems
    }
  }
  try {
    const tmpDir = path.join(os.tmpdir(), 'codfit-data');
    fs.mkdirSync(tmpDir, { recursive: true });
    return path.join(tmpDir, 'codfit.db');
  } catch {
    return ':memory:';
  }
}

let dbInstance: DatabaseSync | null = null;
let pgSeeded = false;
let publicContentCache: PublicContentPayload | null = null;

export function invalidatePublicContentCache() {
  publicContentCache = null;
}

function nowIso(): string {
  return new Date().toISOString();
}

function getSqliteDb(): DatabaseSync {
  if (dbInstance) return dbInstance;
  const dbPath = resolveWritableDataPath();
  const db = new DatabaseSync(dbPath);
  if (dbPath !== ':memory:') {
    try {
      db.exec('PRAGMA journal_mode = WAL;');
    } catch {
      // ignore WAL pragma on tmpfs
    }
  }
  db.exec(`
    CREATE TABLE IF NOT EXISTS admin_credentials (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      email TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_campaigns (
      id TEXT PRIMARY KEY,
      draft_json TEXT NOT NULL,
      published_json TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      visible INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'published',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_products (
      id TEXT PRIMARY KEY,
      draft_json TEXT NOT NULL,
      published_json TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      visible INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'published',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_lookbook (
      id TEXT PRIMARY KEY,
      draft_json TEXT NOT NULL,
      published_json TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      visible INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'published',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_about (
      id TEXT PRIMARY KEY,
      draft_json TEXT NOT NULL,
      published_json TEXT,
      status TEXT NOT NULL DEFAULT 'published',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cms_collections (
      id TEXT PRIMARY KEY,
      draft_json TEXT NOT NULL,
      published_json TEXT,
      display_order INTEGER NOT NULL DEFAULT 0,
      visible INTEGER NOT NULL DEFAULT 1,
      status TEXT NOT NULL DEFAULT 'published',
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS media_uploads (
      filename TEXT PRIMARY KEY,
      mime_type TEXT NOT NULL,
      data_base64 TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);
  dbInstance = db;
  seedSqliteDatabaseIfEmpty(db);
  return db;
}

function seedSqliteDatabaseIfEmpty(db: DatabaseSync) {
  const timestamp = nowIso();

  // 1. Seed Campaigns
  const campCount = (db.prepare('SELECT COUNT(*) as c FROM cms_campaigns').get() as { c: number }).c;
  if (campCount === 0) {
    const initialCampaigns: CmsCampaign[] = [
      {
        id: 'camp-01',
        title: 'CODFIT CONTEMPORARY MENSWEAR',
        eyebrow: 'FW/2026 NEW COLLECTION',
        description:
          'Transit Series Drop 01 — signature shirts, graphic tees, Italian-cut eyewear, and 316L steel hardware.',
        bannerImage: '/assets/aistudio/image_d4d493e7.png',
        ctaText: 'EXPLORE DROP 01',
        targetSection: 'shirts-tees-drop-section',
        displayOrder: 1,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
    ];
    const insertCamp = db.prepare(
      'INSERT INTO cms_campaigns (id, draft_json, published_json, display_order, visible, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const c of initialCampaigns) {
      const json = JSON.stringify(c);
      insertCamp.run(c.id, json, json, c.displayOrder, c.visible ? 1 : 0, c.status, timestamp);
    }
  }

  // 2. Seed Products
  const prodCount = (db.prepare('SELECT COUNT(*) as c FROM cms_products').get() as { c: number }).c;
  if (prodCount === 0) {
    const insertProd = db.prepare(
      'INSERT INTO cms_products (id, draft_json, published_json, display_order, visible, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    INITIAL_PRODUCTS.forEach((prod, index) => {
      const normalized: Product = {
        ...prod,
        is3DShowcaseAvailable: false,
        displayOrder: index + 1,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      };
      const json = JSON.stringify(normalized);
      insertProd.run(normalized.id, json, json, index + 1, 1, 'published', timestamp);
    });
  }

  // 3. Seed Lookbook ("IN THE WILD.")
  const lbCount = (db.prepare('SELECT COUNT(*) as c FROM cms_lookbook').get() as { c: number }).c;
  if (lbCount === 0) {
    const initialLookbook: CmsLookbookEntry[] = [
      {
        id: 'lb-01',
        title: 'CODFIT Heritage Check & Star Plaid Shirts',
        description: 'Brushed yarn-dyed flannel and star-splatter plaid shirts in urban transit rotation.',
        tag: 'SHIRTING ARCHIVE',
        images: [
          CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
          CODFIT_SHIRTS_TEES_IMAGES.espressoStarPlaid,
          CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid,
        ],
        linkedProductId: 'cf-cl-008',
        displayOrder: 1,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
      {
        id: 'lb-02',
        title: 'CODFIT Graphic Long-Sleeve Streetwear Archive',
        description: 'Heavyweight 420 GSM acid-wash and motorsport graphic jerseys with grommet detailing.',
        tag: 'GRAPHIC TEES',
        images: [
          CODFIT_SHIRTS_TEES_IMAGES.firstTailor888Tee,
          CODFIT_SHIRTS_TEES_IMAGES.tarotEyeletTee,
          CODFIT_SHIRTS_TEES_IMAGES.burgundyCultTee,
        ],
        linkedProductId: 'cf-cl-010',
        displayOrder: 2,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
      {
        id: 'lb-03',
        title: 'CODFIT RB0502S Polarized & Velocity Y2K Speed Shields',
        description: 'Italian-cut polarized acetate eyewear alongside curved iridescent UV400 shields.',
        tag: 'EYEWEAR DROP',
        images: [
          CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
          CODFIT_SUNGLASSES_IMAGES.yellowNightPolarized,
          CODFIT_SUNGLASSES_IMAGES.emeraldCrystal,
        ],
        linkedProductId: 'cf-sg-005',
        displayOrder: 3,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
      {
        id: 'lb-04',
        title: 'CODFIT Contrast-Stitch & Box Graphic Tees',
        description: 'Drop-shoulder contrast flatlock knitwear engineered for layered city silhouettes.',
        tag: 'NIGHT ROTATION',
        images: [
          CODFIT_SHIRTS_TEES_IMAGES.dirtTheoryBlackTee,
          CODFIT_SHIRTS_TEES_IMAGES.raveLilacTee,
          CODFIT_SHIRTS_TEES_IMAGES.navyLoveRageTee,
        ],
        linkedProductId: 'cf-cl-014',
        displayOrder: 4,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
      {
        id: 'lb-05',
        title: 'CODFIT 316L Chains & Gothic Pendant Hardware',
        description: 'Anti-tarnish 316L stainless snake chains topped with pavé & emerald sculpted pendants.',
        tag: '316L HARDWARE',
        images: [
          CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
          CODFIT_ACCESSORIES_IMAGES.emeraldStarPendant,
          CODFIT_ACCESSORIES_IMAGES.rubyCrossPendant,
        ],
        linkedProductId: 'cf-ac-006',
        displayOrder: 5,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
    ];
    const insertLb = db.prepare(
      'INSERT INTO cms_lookbook (id, draft_json, published_json, display_order, visible, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const lb of initialLookbook) {
      const json = JSON.stringify(lb);
      insertLb.run(lb.id, json, json, lb.displayOrder, lb.visible ? 1 : 0, lb.status, timestamp);
    }
  }

  // 4. Seed About Section ("STYLE IS MORE THAN WHAT YOU WEAR.")
  const aboutCount = (db.prepare('SELECT COUNT(*) as c FROM cms_about').get() as { c: number }).c;
  const updatedAboutData: CmsAbout = {
    id: 'about-main',
    eyebrow: 'BRAND STORY · @codfit._',
    heading: 'STYLE IS MORE THAN WHAT YOU WEAR.',
    paragraphs: [
      'Made for the streets, built for everyday expression.',
      'At CODFIT, we bring together modern streetwear, relaxed silhouettes and bold designs. From oversized graphic tees to statement shirts and baggy denim, every fit is made to express your individuality.',
    ],
    metaItems: [
      { label: 'STYLE', value: 'Street Culture' },
      { label: 'FIT', value: 'Relaxed & Oversized' },
      { label: 'COLLECTION', value: 'Tees + Shirts + Denim' },
    ],
    ctaText: 'INSPECT LOOK',
    caption: 'LOOKBOOK — CODFIT STREET ARCHIVE & RB0502S POLARIZED (@codfit._)',
    images: [
      {
        id: 'abt-img-1',
        url: '/assets/aistudio/image_8c051f5c.png',
        caption: 'CODFIT Streetwear Lookbook',
        displayOrder: 1,
      },
      {
        id: 'abt-img-2',
        url: CODFIT_SUNGLASSES_IMAGES.jetBlackPolarized,
        caption: 'CODFIT RB0502S Jet Black Polarized Sunglasses',
        displayOrder: 2,
      },
    ],
    status: 'published',
    updatedAt: timestamp,
  };

  if (aboutCount === 0) {
    const json = JSON.stringify(updatedAboutData);
    db.prepare(
      'INSERT INTO cms_about (id, draft_json, published_json, status, updated_at) VALUES (?, ?, ?, ?, ?)'
    ).run(updatedAboutData.id, json, json, 'published', timestamp);
  } else {
    const existingAbout = db
      .prepare('SELECT draft_json, published_json FROM cms_about WHERE id = ?')
      .get('about-main') as { draft_json: string; published_json: string | null } | undefined;
    if (
      existingAbout &&
      (existingAbout.draft_json.includes('Cut for long commutes') ||
        existingAbout.published_json?.includes('Cut for long commutes'))
    ) {
      const currentParsed = JSON.parse(
        existingAbout.published_json || existingAbout.draft_json
      ) as CmsAbout;
      const migrated: CmsAbout = {
        ...currentParsed,
        eyebrow: updatedAboutData.eyebrow,
        paragraphs: updatedAboutData.paragraphs,
        metaItems: updatedAboutData.metaItems,
        updatedAt: timestamp,
      };
      const json = JSON.stringify(migrated);
      db.prepare(
        'UPDATE cms_about SET draft_json = ?, published_json = ?, updated_at = ? WHERE id = ?'
      ).run(json, json, timestamp, 'about-main');
    }
  }

  // 5. Seed Collections
  const colCount = (db.prepare('SELECT COUNT(*) as c FROM cms_collections').get() as { c: number }).c;
  if (colCount === 0) {
    const initialCollections: CmsCollection[] = [
      {
        id: 'col-shirts-tees',
        name: 'SHIRTS & TEES DROP.',
        eyebrow: 'CODFIT APPAREL ARCHIVE · @codfit._',
        description:
          'Star-splatter woven button-down shirts and heavyweight boutique graphic long-sleeve tees in true garment color — from boxy washed jerseys to tailored heritage checks.',
        coverImage: CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
        images: [
          CODFIT_SHIRTS_TEES_IMAGES.minimalistPlaidLookbook,
          CODFIT_SHIRTS_TEES_IMAGES.navyStarPlaid,
          CODFIT_SHIRTS_TEES_IMAGES.tarotEyeletTee,
        ],
        departmentLink: 'Clothing',
        displayOrder: 1,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
      {
        id: 'col-sunglasses',
        name: 'SUNGLASSES DROP.',
        eyebrow: 'CODFIT EYEWEAR ARCHIVE · @codfit._',
        description:
          'Italian-cut RB0502S 48□23-142 acetate in polarized & translucent crystal colorways alongside our flagship Y2K wraparound speed shields — captured in true finish.',
        coverImage: CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
        images: [
          CODFIT_SUNGLASSES_IMAGES.sportShieldWall,
          CODFIT_SUNGLASSES_IMAGES.jetBlackPolarized,
          CODFIT_SUNGLASSES_IMAGES.emeraldCrystal,
        ],
        departmentLink: 'Sunglasses',
        displayOrder: 2,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
      {
        id: 'col-accessories',
        name: 'ACCESSORIES DROP.',
        eyebrow: 'CODFIT 316L STEEL CHAINS & PENDANTS · @codfit._',
        description:
          'Anti-tarnish 316L steel snake chains, Pavé & Ruby Gothic Crosses, Emerald 4-Point Stars, and Mother-of-Pearl medallions.',
        coverImage: CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
        images: [
          CODFIT_ACCESSORIES_IMAGES.paveCrossPendant,
          CODFIT_ACCESSORIES_IMAGES.emeraldStarPendant,
          CODFIT_ACCESSORIES_IMAGES.rubyCrossPendant,
        ],
        departmentLink: 'Accessories',
        displayOrder: 3,
        visible: true,
        status: 'published',
        updatedAt: timestamp,
      },
    ];
    const insertCol = db.prepare(
      'INSERT INTO cms_collections (id, draft_json, published_json, display_order, visible, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    for (const col of initialCollections) {
      const json = JSON.stringify(col);
      insertCol.run(col.id, json, json, col.displayOrder, col.visible ? 1 : 0, col.status, timestamp);
    }
  }
}

// =============================================================================
// INITIALIZE DATABASE ENGINE & SEED POSTGRESQL FROM EXISTING DATA WHEN ACTIVE
// =============================================================================

export async function initializeDatabaseEngine() {
  // Always ensure the local fallback database is initialized and intact
  const sqlite = getSqliteDb();

  // Attempt to connect & migrate PostgreSQL if DATABASE_URL is configured
  const pgStatus = await verifyAndInitializePostgres();
  if (pgStatus.connected) {
    await ensurePostgresSeededFromLocal(sqlite);
  }
  // Pre-warm public content cache for instant initial load
  try {
    await getPublicContent();
  } catch {
    // ignore pre-warm errors
  }
  return getCurrentDatabaseStatus();
}

async function ensurePostgresSeededFromLocal(sqlite: DatabaseSync) {
  if (pgSeeded) return;
  const pgDb = getPgDrizzle();
  if (!pgDb) return;

  try {
    // 1. Sync admin_users if PostgreSQL has none and SQLite or ADMIN_PASSCODE has one
    const existingAdmins = await pgDb.select().from(adminUsers);
    if (existingAdmins.length === 0) {
      let sqliteAdmin = sqlite
        .prepare('SELECT email, password_hash FROM admin_credentials WHERE id = 1')
        .get() as { email: string; password_hash: string } | undefined;
      const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
      if (!sqliteAdmin && envPasscode) {
        const hashed = hashPassword(envPasscode);
        sqlite
          .prepare(
            'INSERT OR REPLACE INTO admin_credentials (id, email, password_hash, created_at) VALUES (1, ?, ?, ?)'
          )
          .run('admin@codfit.in', hashed, nowIso());
        sqliteAdmin = { email: 'admin@codfit.in', password_hash: hashed };
      }
      if (sqliteAdmin) {
        await pgDb
          .insert(adminUsers)
          .values({
            email: sqliteAdmin.email,
            passwordHash: sqliteAdmin.password_hash,
            role: 'admin',
          })
          .onConflictDoNothing();
      }
    }

    // 2. Sync campaigns
    const existingCampaigns = await pgDb.select({ id: campaigns.id }).from(campaigns);
    if (existingCampaigns.length === 0) {
      const sqliteRows = sqlite.prepare('SELECT * FROM cms_campaigns').all() as unknown as RawCmsRow[];
      for (const row of sqliteRows) {
        const draft = JSON.parse(row.draft_json) as CmsCampaign;
        const published = row.published_json ? (JSON.parse(row.published_json) as CmsCampaign) : null;
        await pgDb
          .insert(campaigns)
          .values({
            id: row.id,
            title: draft.title || 'CODFIT CAMPAIGN',
            eyebrow: draft.eyebrow || '',
            description: draft.description || '',
            bannerImage: draft.bannerImage || '',
            ctaText: draft.ctaText || 'EXPLORE DROP',
            targetSection: draft.targetSection || 'catalog',
            displayOrder: row.display_order ?? 1,
            visible: row.visible === 1,
            status: row.status,
            draftJson: draft,
            publishedJson: published,
          })
          .onConflictDoNothing();
      }
    }

    // 3. Sync products + product_images
    const existingProducts = await pgDb.select({ id: products.id }).from(products);
    if (existingProducts.length === 0) {
      const sqliteRows = sqlite.prepare('SELECT * FROM cms_products').all() as unknown as RawCmsRow[];
      for (const row of sqliteRows) {
        const draft = JSON.parse(row.draft_json) as Product;
        const published = row.published_json ? (JSON.parse(row.published_json) as Product) : null;
        await pgDb
          .insert(products)
          .values({
            id: row.id,
            sku: draft.sku || row.id,
            name: draft.name,
            subtitle: draft.subtitle || '',
            department: draft.department || 'Clothing',
            category: draft.category || 'Shirts',
            collection: draft.collection || 'New Arrivals',
            priceINR: Number(draft.priceINR || 0),
            discountPriceINR:
              typeof draft.discountPriceINR === 'number' ? draft.discountPriceINR : null,
            description: draft.description || '',
            editorialNote: draft.editorialNote || '',
            primaryImage: draft.primaryImage || '',
            secondaryImage: draft.secondaryImage || draft.primaryImage || '',
            colorsJson: draft.colors || [],
            sizesJson: draft.sizes || [],
            specsJson: draft.specs || {
              fabricOrMaterial: '',
              origin: 'CODFIT',
              careInstructions: '',
              fitOrDimensions: '',
            },
            reviewsJson: draft.reviews || [],
            displayOrder: row.display_order ?? 1,
            visible: row.visible === 1,
            status: row.status,
            draftJson: draft,
            publishedJson: published,
          })
          .onConflictDoNothing();

        const gallery =
          draft.gallery && draft.gallery.length > 0
            ? draft.gallery
            : [draft.primaryImage, draft.secondaryImage].filter(Boolean);
        for (let i = 0; i < gallery.length; i++) {
          await pgDb.insert(productImages).values({
            productId: row.id,
            imageUrl: gallery[i],
            isPrimary: i === 0,
            displayOrder: i + 1,
          });
        }
      }
    } else {
      // Ensure product reviews for Fazhan, Ajmal, and Shanavas are synced to PostgreSQL
      const reviewTargetIds = ['cf-sg-001', 'cf-cl-004', 'cf-cl-007', 'cf-cl-008', 'cf-cl-011', 'cf-ac-006'];
      for (const targetId of reviewTargetIds) {
        const sqliteRow = sqlite
          .prepare('SELECT * FROM cms_products WHERE id = ?')
          .get(targetId) as unknown as RawCmsRow | undefined;
        if (sqliteRow) {
          const draft = JSON.parse(sqliteRow.draft_json) as Product;
          const published = sqliteRow.published_json
            ? (JSON.parse(sqliteRow.published_json) as Product)
            : draft;
          await pgDb
            .update(products)
            .set({
              reviewsJson: draft.reviews || [],
              draftJson: draft,
              publishedJson: published,
            })
            .where(eq(products.id, targetId));
        }
      }
    }

    // 4. Sync collections
    const existingCollections = await pgDb.select({ id: collections.id }).from(collections);
    if (existingCollections.length === 0) {
      const sqliteRows = sqlite.prepare('SELECT * FROM cms_collections').all() as unknown as RawCmsRow[];
      for (const row of sqliteRows) {
        const draft = JSON.parse(row.draft_json) as CmsCollection;
        const published = row.published_json ? (JSON.parse(row.published_json) as CmsCollection) : null;
        await pgDb
          .insert(collections)
          .values({
            id: row.id,
            name: draft.name,
            eyebrow: draft.eyebrow || '',
            description: draft.description || '',
            coverImage: draft.coverImage || '',
            imagesJson: draft.images || [],
            departmentLink: draft.departmentLink || 'All',
            categoryLink: draft.categoryLink || null,
            displayOrder: row.display_order ?? 1,
            visible: row.visible === 1,
            status: row.status,
            draftJson: draft,
            publishedJson: published,
          })
          .onConflictDoNothing();
      }
    }

    // 5. Sync lookbook + lookbook_images
    const existingLookbook = await pgDb.select({ id: lookbook.id }).from(lookbook);
    if (existingLookbook.length === 0) {
      const sqliteRows = sqlite.prepare('SELECT * FROM cms_lookbook').all() as unknown as RawCmsRow[];
      for (const row of sqliteRows) {
        const draft = JSON.parse(row.draft_json) as CmsLookbookEntry;
        const published = row.published_json
          ? (JSON.parse(row.published_json) as CmsLookbookEntry)
          : null;
        await pgDb
          .insert(lookbook)
          .values({
            id: row.id,
            title: draft.title,
            description: draft.description || '',
            tag: draft.tag || 'LOOKBOOK',
            linkedProductId: draft.linkedProductId || null,
            displayOrder: row.display_order ?? 1,
            visible: row.visible === 1,
            status: row.status,
            draftJson: draft,
            publishedJson: published,
          })
          .onConflictDoNothing();

        const imgs = draft.images || [];
        for (let i = 0; i < imgs.length; i++) {
          await pgDb.insert(lookbookImages).values({
            lookbookId: row.id,
            imageUrl: imgs[i],
            displayOrder: i + 1,
          });
        }
      }
    }

    // 6. Sync about_content
    const existingAbout = await pgDb.select({ id: aboutContent.id }).from(aboutContent);
    if (existingAbout.length === 0) {
      const row = sqlite
        .prepare('SELECT * FROM cms_about WHERE id = ?')
        .get('about-main') as unknown as RawCmsRow | undefined;
      if (row) {
        const draft = JSON.parse(row.draft_json) as CmsAbout;
        const published = row.published_json ? (JSON.parse(row.published_json) as CmsAbout) : null;
        await pgDb
          .insert(aboutContent)
          .values({
            id: 'about-main',
            eyebrow: draft.eyebrow || '',
            heading: draft.heading || 'STYLE IS MORE THAN WHAT YOU WEAR.',
            paragraphsJson: draft.paragraphs || [],
            metaItemsJson: draft.metaItems || [],
            ctaText: draft.ctaText || 'INSPECT LOOK',
            caption: draft.caption || '',
            imagesJson: draft.images || [],
            status: row.status,
            draftJson: draft,
            publishedJson: published,
          })
          .onConflictDoNothing();
      }
    }

    // 7. Sync media_uploads
    const existingMedia = await pgDb.select({ filename: mediaUploads.filename }).from(mediaUploads);
    if (existingMedia.length === 0) {
      const mediaRows = sqlite.prepare('SELECT * FROM media_uploads').all() as unknown as {
        filename: string;
        mime_type: string;
        data_base64: string;
        size_bytes: number;
      }[];
      for (const m of mediaRows) {
        await pgDb
          .insert(mediaUploads)
          .values({
            filename: m.filename,
            mimeType: m.mime_type,
            dataBase64: m.data_base64,
            sizeBytes: m.size_bytes,
          })
          .onConflictDoNothing();
      }
    }

    pgSeeded = true;
  } catch (err) {
    console.warn(
      '[CODFIT Database] Error syncing initial records to PostgreSQL, keeping fallback:',
      err instanceof Error ? err.message : err
    );
  }
}

// =============================================================================
// ADMIN AUTHENTICATION HELPERS (scrypt + env override + Postgres/SQLite)
// =============================================================================

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  const candidate = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, 'hex');
  if (candidate.length !== original.length) return false;
  return crypto.timingSafeEqual(candidate, original);
}

export async function getAdminAuthConfig() {
  const sqlite = getSqliteDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';

  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const rows = await pgDb.select().from(adminUsers).limit(1);
        const row = rows[0];
        if (envPasscode) {
          return {
            mode: 'env' as const,
            configured: true,
            claimed: Boolean(row),
            email: row?.email || 'admin@codfit.in',
          };
        }
        if (row) {
          return { mode: 'claimed' as const, configured: true, claimed: true, email: row.email };
        }
        return { mode: 'unclaimed' as const, configured: false, claimed: false };
      } catch (err) {
        console.warn('[CODFIT Auth] PostgreSQL query error, using fallback:', err);
      }
    }
  }

  const row = sqlite
    .prepare('SELECT email, password_hash, created_at FROM admin_credentials WHERE id = 1')
    .get() as { email: string; password_hash: string; created_at: string } | undefined;

  if (envPasscode) {
    return {
      mode: 'env' as const,
      configured: true,
      claimed: Boolean(row),
      email: row?.email || 'admin@codfit.in',
    };
  }
  if (row) {
    return { mode: 'claimed' as const, configured: true, claimed: true, email: row.email };
  }
  return { mode: 'unclaimed' as const, configured: false, claimed: false };
}

export async function claimInitialAdminPassword(
  email: string,
  password: string
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const sqlite = getSqliteDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';
  if (envPasscode) {
    return { ok: false, error: 'Admin passcode is managed by environment configuration.' };
  }

  const cleanEmail = email.trim().toLowerCase() || 'admin@codfit.in';
  const passwordHash = hashPassword(password);

  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const existing = await pgDb.select().from(adminUsers).limit(1);
        if (existing.length > 0) {
          return { ok: false, error: 'Admin password has already been claimed. Please sign in.' };
        }
        await pgDb.insert(adminUsers).values({
          email: cleanEmail,
          passwordHash,
          role: 'admin',
        });
        // Keep local fallback synchronized
        sqlite
          .prepare(
            'INSERT OR REPLACE INTO admin_credentials (id, email, password_hash, created_at) VALUES (1, ?, ?, ?)'
          )
          .run(cleanEmail, passwordHash, nowIso());
        return { ok: true, email: cleanEmail };
      } catch (err) {
        console.warn('[CODFIT Auth] Failed to claim admin in PostgreSQL, falling back:', err);
      }
    }
  }

  const existing = sqlite.prepare('SELECT id FROM admin_credentials WHERE id = 1').get();
  if (existing) {
    return { ok: false, error: 'Admin password has already been claimed. Please sign in.' };
  }
  try {
    sqlite
      .prepare(
        'INSERT INTO admin_credentials (id, email, password_hash, created_at) VALUES (1, ?, ?, ?)'
      )
      .run(cleanEmail, passwordHash, nowIso());
    return { ok: true, email: cleanEmail };
  } catch {
    return { ok: false, error: 'Admin credentials already exist.' };
  }
}

export async function verifyAdminCredentials(
  password: string
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const sqlite = getSqliteDb();
  const envPasscode = process.env.ADMIN_PASSCODE?.trim() || '';

  let storedRow: { email: string; password_hash: string } | undefined;

  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const rows = await pgDb.select().from(adminUsers).limit(1);
        if (rows[0]) {
          storedRow = { email: rows[0].email, password_hash: rows[0].passwordHash };
        }
      } catch (err) {
        console.warn('[CODFIT Auth] PostgreSQL credential lookup failed, using fallback:', err);
      }
    }
  }

  if (!storedRow) {
    storedRow = sqlite
      .prepare('SELECT email, password_hash FROM admin_credentials WHERE id = 1')
      .get() as { email: string; password_hash: string } | undefined;
  }

  if (envPasscode) {
    const a = crypto.createHash('sha256').update(password).digest();
    const b = crypto.createHash('sha256').update(envPasscode).digest();
    if (crypto.timingSafeEqual(a, b)) {
      return { ok: true, email: storedRow?.email || 'admin@codfit.in' };
    }
    return { ok: false, error: 'Invalid administrator credentials.' };
  }

  if (!storedRow) {
    return { ok: false, error: 'Admin password not yet configured.' };
  }

  if (verifyPasswordHash(password, storedRow.password_hash)) {
    return { ok: true, email: storedRow.email };
  }
  return { ok: false, error: 'Invalid administrator credentials.' };
}

export async function updateFixedAdminPassword(
  email: string,
  newPassword: string
): Promise<{ ok: true; email: string } | { ok: false; error: string }> {
  const sqlite = getSqliteDb();
  const cleanEmail = email.trim().toLowerCase() || 'admin@codfit.in';
  const passwordHash = hashPassword(newPassword);

  sqlite
    .prepare(
      'INSERT OR REPLACE INTO admin_credentials (id, email, password_hash, created_at) VALUES (1, ?, ?, ?)'
    )
    .run(cleanEmail, passwordHash, nowIso());

  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const existing = await pgDb.select().from(adminUsers).limit(1);
        if (existing[0]) {
          await pgDb
            .update(adminUsers)
            .set({ email: cleanEmail, passwordHash })
            .where(eq(adminUsers.id, existing[0].id));
        } else {
          await pgDb.insert(adminUsers).values({
            email: cleanEmail,
            passwordHash,
            role: 'admin',
          });
        }
      } catch (err) {
        console.warn('[CODFIT Auth] PostgreSQL password update fallback:', err);
      }
    }
  }

  return { ok: true, email: cleanEmail };
}

// =============================================================================
// PERSISTENT MEDIA UPLOAD STORAGE (PostgreSQL + SQLite + Disk Cache)
// =============================================================================

export async function persistUploadedImage(
  filename: string,
  mimeType: string,
  buffer: Buffer
): Promise<void> {
  const sqlite = getSqliteDb();
  const dataBase64 = buffer.toString('base64');
  const sizeBytes = buffer.length;

  // Always save to local SQLite so existing data is preserved
  sqlite
    .prepare(
      'INSERT OR REPLACE INTO media_uploads (filename, mime_type, data_base64, size_bytes, created_at) VALUES (?, ?, ?, ?, ?)'
    )
    .run(filename, mimeType, dataBase64, sizeBytes, nowIso());

  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        await pgDb
          .insert(mediaUploads)
          .values({
            filename,
            mimeType,
            dataBase64,
            sizeBytes,
          })
          .onConflictDoUpdate({
            target: mediaUploads.filename,
            set: { mimeType, dataBase64, sizeBytes },
          });
      } catch (err) {
        console.warn('[CODFIT Media] Failed to persist image to PostgreSQL:', err);
      }
    }
  }
}

export async function getPersistedUploadedImage(
  filename: string
): Promise<{ mimeType: string; buffer: Buffer } | null> {
  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const rows = await pgDb
          .select()
          .from(mediaUploads)
          .where(eq(mediaUploads.filename, filename))
          .limit(1);
        if (rows[0]) {
          return {
            mimeType: rows[0].mimeType,
            buffer: Buffer.from(rows[0].dataBase64, 'base64'),
          };
        }
      } catch (err) {
        console.warn('[CODFIT Media] PostgreSQL image read fallback:', err);
      }
    }
  }

  const sqlite = getSqliteDb();
  const row = sqlite
    .prepare('SELECT mime_type, data_base64 FROM media_uploads WHERE filename = ?')
    .get(filename) as { mime_type: string; data_base64: string } | undefined;
  if (!row) return null;
  return {
    mimeType: row.mime_type,
    buffer: Buffer.from(row.data_base64, 'base64'),
  };
}

// =============================================================================
// CMS READ / WRITE / DRAFT / PUBLISH / REORDER OPERATIONS
// =============================================================================

interface RawCmsRow {
  id: string;
  draft_json: string;
  published_json: string | null;
  display_order?: number;
  visible?: number;
  status: CmsPublishStatus;
  updated_at: string;
}

function parseRowForAdmin<T extends object>(row: RawCmsRow): T {
  const draftObj = JSON.parse(row.draft_json) as T & {
    displayOrder?: number;
    visible?: boolean;
    status?: CmsPublishStatus;
    hasUnpublishedChanges?: boolean;
    updatedAt?: string;
  };
  const hasUnpublished = !row.published_json || row.draft_json !== row.published_json;
  return {
    ...draftObj,
    id: row.id,
    ...(typeof row.display_order === 'number' ? { displayOrder: row.display_order } : {}),
    ...(typeof row.visible === 'number' ? { visible: row.visible === 1 } : {}),
    status: row.status,
    hasUnpublishedChanges: hasUnpublished,
    updatedAt: row.updated_at,
  } as T;
}

export async function getAdminCmsState() {
  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const [campRows, prodRows, lbRows, abtRows, colRows] = await Promise.all([
          pgDb
            .select()
            .from(campaigns)
            .orderBy(asc(campaigns.displayOrder), desc(campaigns.updatedAt)),
          pgDb
            .select()
            .from(products)
            .orderBy(asc(products.displayOrder), desc(products.updatedAt)),
          pgDb
            .select()
            .from(lookbook)
            .orderBy(asc(lookbook.displayOrder), desc(lookbook.updatedAt)),
          pgDb.select().from(aboutContent).where(eq(aboutContent.id, 'about-main')).limit(1),
          pgDb
            .select()
            .from(collections)
            .orderBy(asc(collections.displayOrder), desc(collections.updatedAt)),
        ]);

        const mapPgItem = <T extends object>(r: {
          id: string;
          draftJson: T;
          publishedJson: T | null;
          displayOrder?: number;
          visible?: boolean;
          status: CmsPublishStatus;
          updatedAt: Date;
        }): T => {
          const draftStr = JSON.stringify(r.draftJson);
          const pubStr = r.publishedJson ? JSON.stringify(r.publishedJson) : null;
          return {
            ...(r.draftJson as object),
            id: r.id,
            ...(typeof r.displayOrder === 'number' ? { displayOrder: r.displayOrder } : {}),
            ...(typeof r.visible === 'boolean' ? { visible: r.visible } : {}),
            status: r.status,
            hasUnpublishedChanges: !pubStr || draftStr !== pubStr,
            updatedAt: r.updatedAt.toISOString(),
          } as T;
        };

        return {
          campaigns: campRows.map((r) => mapPgItem<CmsCampaign>(r)),
          products: prodRows.map((r) => mapPgItem<Product>(r)),
          lookbook: lbRows.map((r) => mapPgItem<CmsLookbookEntry>(r)),
          about: abtRows[0] ? mapPgItem<CmsAbout>(abtRows[0]) : null,
          collections: colRows.map((r) => mapPgItem<CmsCollection>(r)),
          database: getCurrentDatabaseStatus(),
        };
      } catch (err) {
        console.warn('[CODFIT CMS] PostgreSQL read error, falling back to SQLite:', err);
      }
    }
  }

  const db = getSqliteDb();
  const campaignsRows = db
    .prepare('SELECT * FROM cms_campaigns ORDER BY display_order ASC, updated_at DESC')
    .all() as unknown as RawCmsRow[];
  const productsRows = db
    .prepare('SELECT * FROM cms_products ORDER BY display_order ASC, updated_at DESC')
    .all() as unknown as RawCmsRow[];
  const lookbookRows = db
    .prepare('SELECT * FROM cms_lookbook ORDER BY display_order ASC, updated_at DESC')
    .all() as unknown as RawCmsRow[];
  const aboutRow = db.prepare('SELECT * FROM cms_about WHERE id = ?').get('about-main') as unknown as
    | RawCmsRow
    | undefined;
  const collectionsRows = db
    .prepare('SELECT * FROM cms_collections ORDER BY display_order ASC, updated_at DESC')
    .all() as unknown as RawCmsRow[];

  return {
    campaigns: campaignsRows.map((r) => parseRowForAdmin<CmsCampaign>(r)),
    products: productsRows.map((r) => parseRowForAdmin<Product>(r)),
    lookbook: lookbookRows.map((r) => parseRowForAdmin<CmsLookbookEntry>(r)),
    about: aboutRow ? parseRowForAdmin<CmsAbout>(aboutRow) : null,
    collections: collectionsRows.map((r) => parseRowForAdmin<CmsCollection>(r)),
    database: getCurrentDatabaseStatus(),
  };
}

export async function getPublicContent(): Promise<PublicContentPayload> {
  if (publicContentCache) {
    return publicContentCache;
  }
  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const [campRows, prodRows, lbRows, abtRows, colRows] = await Promise.all([
          pgDb
            .select()
            .from(campaigns)
            .where(eq(campaigns.visible, true))
            .orderBy(asc(campaigns.displayOrder)),
          pgDb
            .select()
            .from(products)
            .where(eq(products.visible, true))
            .orderBy(asc(products.displayOrder)),
          pgDb
            .select()
            .from(lookbook)
            .where(eq(lookbook.visible, true))
            .orderBy(asc(lookbook.displayOrder)),
          pgDb.select().from(aboutContent).where(eq(aboutContent.id, 'about-main')).limit(1),
          pgDb
            .select()
            .from(collections)
            .where(eq(collections.visible, true))
            .orderBy(asc(collections.displayOrder)),
        ]);

        const pubCampaigns = campRows
          .filter((r) => r.publishedJson !== null)
          .map((r) => ({
            ...r.publishedJson!,
            displayOrder: r.displayOrder,
            visible: true,
            status: 'published' as const,
          }));

        const pubProducts = prodRows
          .filter((r) => r.publishedJson !== null)
          .map((r) => ({
            ...r.publishedJson!,
            displayOrder: r.displayOrder,
            visible: true,
            status: 'published' as const,
          }));

        const pubLookbook = lbRows
          .filter((r) => r.publishedJson !== null)
          .map((r) => ({
            ...r.publishedJson!,
            displayOrder: r.displayOrder,
            visible: true,
            status: 'published' as const,
          }));

        const pubAbout: CmsAbout =
          abtRows[0] && abtRows[0].publishedJson
            ? {
                ...abtRows[0].publishedJson,
                status: 'published',
              }
            : {
                id: 'about-main',
                eyebrow: 'BRAND STORY · @codfit._',
                heading: 'STYLE IS MORE THAN WHAT YOU WEAR.',
                paragraphs: [],
                metaItems: [],
                ctaText: 'INSPECT LOOK',
                caption: '',
                images: [],
                status: 'published',
              };

        const pubCollections = colRows
          .filter((r) => r.publishedJson !== null)
          .map((r) => ({
            ...r.publishedJson!,
            displayOrder: r.displayOrder,
            visible: true,
            status: 'published' as const,
          }));

        const payload: PublicContentPayload = {
          brand: CODFIT_BRAND,
          campaigns: pubCampaigns.length > 0 ? pubCampaigns : INITIAL_CAMPAIGNS,
          products: pubProducts.length > 0 ? pubProducts : INITIAL_PRODUCTS,
          lookbook: pubLookbook.length > 0 ? pubLookbook : INITIAL_LOOKBOOK,
          about: pubAbout.paragraphs.length > 0 ? pubAbout : INITIAL_ABOUT,
          collections: pubCollections.length > 0 ? pubCollections : INITIAL_COLLECTIONS,
          coupons: INITIAL_COUPONS,
        };
        publicContentCache = payload;
        return payload;
      } catch (err) {
        console.warn('[CODFIT Public Content] PostgreSQL query error, using fallback:', err);
      }
    }
  }

  const db = getSqliteDb();

  const campaignsRows = db
    .prepare(
      'SELECT * FROM cms_campaigns WHERE visible = 1 AND published_json IS NOT NULL ORDER BY display_order ASC'
    )
    .all() as unknown as RawCmsRow[];

  const productsRows = db
    .prepare(
      'SELECT * FROM cms_products WHERE visible = 1 AND published_json IS NOT NULL ORDER BY display_order ASC'
    )
    .all() as unknown as RawCmsRow[];

  const lookbookRows = db
    .prepare(
      'SELECT * FROM cms_lookbook WHERE visible = 1 AND published_json IS NOT NULL ORDER BY display_order ASC'
    )
    .all() as unknown as RawCmsRow[];

  const aboutRow = db
    .prepare('SELECT * FROM cms_about WHERE id = ? AND published_json IS NOT NULL')
    .get('about-main') as unknown as RawCmsRow | undefined;

  const collectionsRows = db
    .prepare(
      'SELECT * FROM cms_collections WHERE visible = 1 AND published_json IS NOT NULL ORDER BY display_order ASC'
    )
    .all() as unknown as RawCmsRow[];

  const pubCampaigns = campaignsRows.map((r) => ({
    ...(JSON.parse(r.published_json!) as CmsCampaign),
    displayOrder: r.display_order ?? 0,
    visible: true,
    status: 'published' as const,
  }));

  const pubProducts = productsRows.map((r) => ({
    ...(JSON.parse(r.published_json!) as Product),
    displayOrder: r.display_order ?? 0,
    visible: true,
    status: 'published' as const,
  }));

  const pubLookbook = lookbookRows.map((r) => ({
    ...(JSON.parse(r.published_json!) as CmsLookbookEntry),
    displayOrder: r.display_order ?? 0,
    visible: true,
    status: 'published' as const,
  }));

  const pubAbout = aboutRow
    ? ({
        ...(JSON.parse(aboutRow.published_json!) as CmsAbout),
        status: 'published',
      } as CmsAbout)
    : {
        id: 'about-main',
        eyebrow: 'BRAND STORY · @codfit._',
        heading: 'STYLE IS MORE THAN WHAT YOU WEAR.',
        paragraphs: [],
        metaItems: [],
        ctaText: 'INSPECT LOOK',
        caption: '',
        images: [],
        status: 'published' as const,
      };

  const pubCollections = collectionsRows.map((r) => ({
    ...(JSON.parse(r.published_json!) as CmsCollection),
    displayOrder: r.display_order ?? 0,
    visible: true,
    status: 'published' as const,
  }));

  const fallbackPayload: PublicContentPayload = {
    brand: CODFIT_BRAND,
    campaigns: pubCampaigns.length > 0 ? pubCampaigns : INITIAL_CAMPAIGNS,
    products: pubProducts.length > 0 ? pubProducts : INITIAL_PRODUCTS,
    lookbook: pubLookbook.length > 0 ? pubLookbook : INITIAL_LOOKBOOK,
    about: pubAbout.paragraphs.length > 0 ? pubAbout : INITIAL_ABOUT,
    collections: pubCollections.length > 0 ? pubCollections : INITIAL_COLLECTIONS,
    coupons: INITIAL_COUPONS,
  };
  publicContentCache = fallbackPayload;
  return fallbackPayload;
}

async function syncSectionItemToPostgres(
  section: CmsSectionName,
  row: RawCmsRow
): Promise<void> {
  if (!isPostgresActive()) return;
  const pgDb = getPgDrizzle();
  if (!pgDb) return;

  try {
    const draft = JSON.parse(row.draft_json);
    const published = row.published_json ? JSON.parse(row.published_json) : null;
    const displayOrder = row.display_order ?? 1;
    const visible = row.visible === 1;
    const status = row.status;
    const updatedAt = new Date(row.updated_at);

    if (section === 'campaigns') {
      const c = draft as CmsCampaign;
      await pgDb
        .insert(campaigns)
        .values({
          id: row.id,
          title: c.title || 'CODFIT CAMPAIGN',
          eyebrow: c.eyebrow || '',
          description: c.description || '',
          bannerImage: c.bannerImage || '',
          ctaText: c.ctaText || 'EXPLORE DROP',
          targetSection: c.targetSection || 'catalog',
          displayOrder,
          visible,
          status,
          draftJson: c,
          publishedJson: published,
          updatedAt,
        })
        .onConflictDoUpdate({
          target: campaigns.id,
          set: {
            title: c.title || 'CODFIT CAMPAIGN',
            eyebrow: c.eyebrow || '',
            description: c.description || '',
            bannerImage: c.bannerImage || '',
            ctaText: c.ctaText || 'EXPLORE DROP',
            targetSection: c.targetSection || 'catalog',
            displayOrder,
            visible,
            status,
            draftJson: c,
            publishedJson: published,
            updatedAt,
          },
        });
    } else if (section === 'products') {
      const p = draft as Product;
      await pgDb
        .insert(products)
        .values({
          id: row.id,
          sku: p.sku || row.id,
          name: p.name,
          subtitle: p.subtitle || '',
          department: p.department || 'Clothing',
          category: p.category || 'Shirts',
          collection: p.collection || 'New Arrivals',
          priceINR: Number(p.priceINR || 0),
          discountPriceINR: typeof p.discountPriceINR === 'number' ? p.discountPriceINR : null,
          description: p.description || '',
          editorialNote: p.editorialNote || '',
          primaryImage: p.primaryImage || '',
          secondaryImage: p.secondaryImage || p.primaryImage || '',
          colorsJson: p.colors || [],
          sizesJson: p.sizes || [],
          specsJson: p.specs || {
            fabricOrMaterial: '',
            origin: 'CODFIT',
            careInstructions: '',
            fitOrDimensions: '',
          },
          reviewsJson: p.reviews || [],
          displayOrder,
          visible,
          status,
          draftJson: p,
          publishedJson: published,
          updatedAt,
        })
        .onConflictDoUpdate({
          target: products.id,
          set: {
            sku: p.sku || row.id,
            name: p.name,
            subtitle: p.subtitle || '',
            department: p.department || 'Clothing',
            category: p.category || 'Shirts',
            collection: p.collection || 'New Arrivals',
            priceINR: Number(p.priceINR || 0),
            discountPriceINR: typeof p.discountPriceINR === 'number' ? p.discountPriceINR : null,
            description: p.description || '',
            editorialNote: p.editorialNote || '',
            primaryImage: p.primaryImage || '',
            secondaryImage: p.secondaryImage || p.primaryImage || '',
            colorsJson: p.colors || [],
            sizesJson: p.sizes || [],
            specsJson: p.specs || {
              fabricOrMaterial: '',
              origin: 'CODFIT',
              careInstructions: '',
              fitOrDimensions: '',
            },
            reviewsJson: p.reviews || [],
            displayOrder,
            visible,
            status,
            draftJson: p,
            publishedJson: published,
            updatedAt,
          },
        });

      // Replace relational product_images rows for this product
      await pgDb.delete(productImages).where(eq(productImages.productId, row.id));
      const gallery =
        p.gallery && p.gallery.length > 0
          ? p.gallery
          : [p.primaryImage, p.secondaryImage].filter(Boolean);
      for (let i = 0; i < gallery.length; i++) {
        await pgDb.insert(productImages).values({
          productId: row.id,
          imageUrl: gallery[i],
          isPrimary: i === 0,
          displayOrder: i + 1,
        });
      }
    } else if (section === 'collections') {
      const col = draft as CmsCollection;
      await pgDb
        .insert(collections)
        .values({
          id: row.id,
          name: col.name,
          eyebrow: col.eyebrow || '',
          description: col.description || '',
          coverImage: col.coverImage || '',
          imagesJson: col.images || [],
          departmentLink: col.departmentLink || 'All',
          categoryLink: col.categoryLink || null,
          displayOrder,
          visible,
          status,
          draftJson: col,
          publishedJson: published,
          updatedAt,
        })
        .onConflictDoUpdate({
          target: collections.id,
          set: {
            name: col.name,
            eyebrow: col.eyebrow || '',
            description: col.description || '',
            coverImage: col.coverImage || '',
            imagesJson: col.images || [],
            departmentLink: col.departmentLink || 'All',
            categoryLink: col.categoryLink || null,
            displayOrder,
            visible,
            status,
            draftJson: col,
            publishedJson: published,
            updatedAt,
          },
        });
    } else if (section === 'lookbook') {
      const lb = draft as CmsLookbookEntry;
      await pgDb
        .insert(lookbook)
        .values({
          id: row.id,
          title: lb.title,
          description: lb.description || '',
          tag: lb.tag || 'LOOKBOOK',
          linkedProductId: lb.linkedProductId || null,
          displayOrder,
          visible,
          status,
          draftJson: lb,
          publishedJson: published,
          updatedAt,
        })
        .onConflictDoUpdate({
          target: lookbook.id,
          set: {
            title: lb.title,
            description: lb.description || '',
            tag: lb.tag || 'LOOKBOOK',
            linkedProductId: lb.linkedProductId || null,
            displayOrder,
            visible,
            status,
            draftJson: lb,
            publishedJson: published,
            updatedAt,
          },
        });

      // Replace relational lookbook_images rows for this lookbook entry
      await pgDb.delete(lookbookImages).where(eq(lookbookImages.lookbookId, row.id));
      const imgs = lb.images || [];
      for (let i = 0; i < imgs.length; i++) {
        await pgDb.insert(lookbookImages).values({
          lookbookId: row.id,
          imageUrl: imgs[i],
          displayOrder: i + 1,
        });
      }
    }
  } catch (err) {
    console.warn(`[CODFIT CMS] Failed to sync ${section}/${row.id} to PostgreSQL:`, err);
  }
}

export async function upsertSectionItem<
  T extends { id?: string; displayOrder?: number; visible?: boolean }
>(section: CmsSectionName, item: T, mode: 'draft' | 'publish') {
  const db = getSqliteDb();
  const table = TABLE_BY_SECTION[section];
  const id =
    item.id?.trim() || `${section.slice(0, 4)}-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
  const existing = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as unknown as
    | RawCmsRow
    | undefined;

  let displayOrder = item.displayOrder;
  if (typeof displayOrder !== 'number') {
    if (existing && typeof existing.display_order === 'number') {
      displayOrder = existing.display_order;
    } else {
      const maxRow = db.prepare(`SELECT MAX(display_order) as maxOrder FROM ${table}`).get() as {
        maxOrder: number | null;
      };
      displayOrder = (maxRow?.maxOrder ?? 0) + 1;
    }
  }

  const visible =
    typeof item.visible === 'boolean' ? item.visible : existing ? existing.visible === 1 : true;
  const timestamp = nowIso();
  const status: CmsPublishStatus =
    mode === 'publish' ? 'published' : existing?.published_json ? 'published' : 'draft';

  const cleanPayload = {
    ...item,
    id,
    displayOrder,
    visible,
    status,
    updatedAt: timestamp,
  };
  const draftJson = JSON.stringify(cleanPayload);

  if (existing) {
    const publishedJson = mode === 'publish' ? draftJson : existing.published_json;
    const nextStatus: CmsPublishStatus =
      mode === 'publish' ? 'published' : existing.published_json ? existing.status : 'draft';
    db.prepare(
      `UPDATE ${table} SET draft_json = ?, published_json = ?, display_order = ?, visible = ?, status = ?, updated_at = ? WHERE id = ?`
    ).run(draftJson, publishedJson, displayOrder, visible ? 1 : 0, nextStatus, timestamp, id);
  } else {
    const publishedJson = mode === 'publish' ? draftJson : null;
    db.prepare(
      `INSERT INTO ${table} (id, draft_json, published_json, display_order, visible, status, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      id,
      draftJson,
      publishedJson,
      displayOrder,
      visible ? 1 : 0,
      mode === 'publish' ? 'published' : 'draft',
      timestamp
    );
  }

  const updatedRow = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as unknown as RawCmsRow;
  await syncSectionItemToPostgres(section, updatedRow);
  invalidatePublicContentCache();
  return parseRowForAdmin<T>(updatedRow);
}

export async function deleteSectionItem(section: CmsSectionName, id: string): Promise<boolean> {
  const db = getSqliteDb();
  const table = TABLE_BY_SECTION[section];
  const result = db.prepare(`DELETE FROM ${table} WHERE id = ?`).run(id);

  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        if (section === 'campaigns') {
          await pgDb.delete(campaigns).where(eq(campaigns.id, id));
        } else if (section === 'products') {
          await pgDb.delete(products).where(eq(products.id, id));
        } else if (section === 'lookbook') {
          await pgDb.delete(lookbook).where(eq(lookbook.id, id));
        } else if (section === 'collections') {
          await pgDb.delete(collections).where(eq(collections.id, id));
        }
      } catch (err) {
        console.warn(`[CODFIT CMS] Failed to delete ${section}/${id} from PostgreSQL:`, err);
      }
    }
  }

  invalidatePublicContentCache();
  return result.changes > 0;
}

export async function reorderSectionItems(
  section: CmsSectionName,
  orderedIds: string[]
): Promise<void> {
  const db = getSqliteDb();
  const table = TABLE_BY_SECTION[section];
  const timestamp = nowIso();
  for (let idx = 0; idx < orderedIds.length; idx++) {
    const id = orderedIds[idx];
    const row = db
      .prepare(`SELECT draft_json, published_json FROM ${table} WHERE id = ?`)
      .get(id) as unknown as { draft_json: string; published_json: string | null } | undefined;
    if (!row) continue;
    const nextOrder = idx + 1;
    const draftObj = JSON.parse(row.draft_json);
    draftObj.displayOrder = nextOrder;
    const nextDraft = JSON.stringify(draftObj);
    let nextPublished = row.published_json;
    if (nextPublished) {
      const pubObj = JSON.parse(nextPublished);
      pubObj.displayOrder = nextOrder;
      nextPublished = JSON.stringify(pubObj);
    }
    db.prepare(
      `UPDATE ${table} SET display_order = ?, draft_json = ?, published_json = ?, updated_at = ? WHERE id = ?`
    ).run(nextOrder, nextDraft, nextPublished, timestamp, id);

    const updatedRow = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as unknown as RawCmsRow;
    await syncSectionItemToPostgres(section, updatedRow);
  }
  invalidatePublicContentCache();
}

export async function publishSingleSectionItem(section: CmsSectionName, id: string) {
  const db = getSqliteDb();
  const table = TABLE_BY_SECTION[section];
  const row = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as unknown as
    | RawCmsRow
    | undefined;
  if (!row) return null;
  const timestamp = nowIso();
  const draftObj = JSON.parse(row.draft_json);
  draftObj.status = 'published';
  draftObj.updatedAt = timestamp;
  const publishedJson = JSON.stringify(draftObj);
  db.prepare(
    `UPDATE ${table} SET draft_json = ?, published_json = ?, status = 'published', updated_at = ? WHERE id = ?`
  ).run(publishedJson, publishedJson, timestamp, id);
  const updated = db.prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id) as unknown as RawCmsRow;
  await syncSectionItemToPostgres(section, updated);
  invalidatePublicContentCache();
  return parseRowForAdmin(updated);
}

export async function updateAboutCms(
  payload: CmsAbout,
  mode: 'draft' | 'publish'
): Promise<CmsAbout> {
  const db = getSqliteDb();
  const timestamp = nowIso();
  const existing = db.prepare('SELECT * FROM cms_about WHERE id = ?').get('about-main') as unknown as
    | RawCmsRow
    | undefined;

  const normalized: CmsAbout = {
    ...payload,
    id: 'about-main',
    images: (payload.images || []).map((img, i) => ({ ...img, displayOrder: i + 1 })),
    status: mode === 'publish' ? 'published' : existing?.published_json ? 'published' : 'draft',
    updatedAt: timestamp,
  };
  const draftJson = JSON.stringify(normalized);
  const publishedJson = mode === 'publish' ? draftJson : existing?.published_json || null;
  const nextStatus: CmsPublishStatus =
    mode === 'publish' ? 'published' : existing?.published_json ? 'published' : 'draft';

  if (existing) {
    db.prepare(
      'UPDATE cms_about SET draft_json = ?, published_json = ?, status = ?, updated_at = ? WHERE id = ?'
    ).run(draftJson, publishedJson, nextStatus, timestamp, 'about-main');
  } else {
    db.prepare(
      'INSERT INTO cms_about (id, draft_json, published_json, status, updated_at) VALUES (?, ?, ?, ?, ?)'
    ).run('about-main', draftJson, publishedJson, nextStatus, timestamp);
  }

  if (isPostgresActive()) {
    const pgDb = getPgDrizzle();
    if (pgDb) {
      try {
        const pubObj = publishedJson ? (JSON.parse(publishedJson) as CmsAbout) : null;
        await pgDb
          .insert(aboutContent)
          .values({
            id: 'about-main',
            eyebrow: normalized.eyebrow || '',
            heading: normalized.heading,
            paragraphsJson: normalized.paragraphs || [],
            metaItemsJson: normalized.metaItems || [],
            ctaText: normalized.ctaText || 'INSPECT LOOK',
            caption: normalized.caption || '',
            imagesJson: normalized.images || [],
            status: nextStatus,
            draftJson: normalized,
            publishedJson: pubObj,
            updatedAt: new Date(timestamp),
          })
          .onConflictDoUpdate({
            target: aboutContent.id,
            set: {
              eyebrow: normalized.eyebrow || '',
              heading: normalized.heading,
              paragraphsJson: normalized.paragraphs || [],
              metaItemsJson: normalized.metaItems || [],
              ctaText: normalized.ctaText || 'INSPECT LOOK',
              caption: normalized.caption || '',
              imagesJson: normalized.images || [],
              status: nextStatus,
              draftJson: normalized,
              publishedJson: pubObj,
              updatedAt: new Date(timestamp),
            },
          });
      } catch (err) {
        console.warn('[CODFIT CMS] Failed to sync about_content to PostgreSQL:', err);
      }
    }
  }

  const updated = db.prepare('SELECT * FROM cms_about WHERE id = ?').get('about-main') as unknown as RawCmsRow;
  invalidatePublicContentCache();
  return parseRowForAdmin<CmsAbout>(updated);
}

export async function publishAllDrafts(): Promise<void> {
  const db = getSqliteDb();
  const timestamp = nowIso();
  const sectionMap: { section: CmsSectionName; table: string }[] = [
    { section: 'campaigns', table: 'cms_campaigns' },
    { section: 'products', table: 'cms_products' },
    { section: 'lookbook', table: 'cms_lookbook' },
    { section: 'collections', table: 'cms_collections' },
  ];

  for (const { section, table } of sectionMap) {
    const rows = db.prepare(`SELECT * FROM ${table}`).all() as unknown as RawCmsRow[];
    for (const r of rows) {
      if (!r.published_json || r.draft_json !== r.published_json || r.status !== 'published') {
        const obj = JSON.parse(r.draft_json);
        obj.status = 'published';
        obj.updatedAt = timestamp;
        const json = JSON.stringify(obj);
        db.prepare(
          `UPDATE ${table} SET draft_json = ?, published_json = ?, status = 'published', updated_at = ? WHERE id = ?`
        ).run(json, json, timestamp, r.id);
        const updatedRow = db
          .prepare(`SELECT * FROM ${table} WHERE id = ?`)
          .get(r.id) as unknown as RawCmsRow;
        await syncSectionItemToPostgres(section, updatedRow);
      }
    }
  }

  const aboutRow = db.prepare('SELECT * FROM cms_about WHERE id = ?').get('about-main') as unknown as
    | RawCmsRow
    | undefined;
  if (aboutRow && (!aboutRow.published_json || aboutRow.draft_json !== aboutRow.published_json)) {
    const obj = JSON.parse(aboutRow.draft_json) as CmsAbout;
    await updateAboutCms(obj, 'publish');
  }
  invalidatePublicContentCache();
}

export async function addProductReviewInDb(
  productId: string,
  review: { author: string; roleOrCity: string; rating: number; title: string; comment: string }
) {
  const db = getSqliteDb();
  const row = db.prepare('SELECT * FROM cms_products WHERE id = ?').get(productId) as unknown as
    | RawCmsRow
    | undefined;
  if (!row) return null;

  const createdReview = {
    id: `rev-${Date.now()}`,
    author: review.author || 'Private Client',
    roleOrCity: review.roleOrCity || 'Verified Client',
    rating: Math.min(5, Math.max(1, Number(review.rating) || 5)),
    date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    title: review.title || 'Verified Review',
    comment: review.comment || '',
    verifiedPurchase: true,
  };

  const draftProd = JSON.parse(row.draft_json) as Product;
  draftProd.reviews = [createdReview, ...(draftProd.reviews || [])];
  const nextDraft = JSON.stringify(draftProd);

  let nextPublished = row.published_json;
  if (nextPublished) {
    const pubProd = JSON.parse(nextPublished) as Product;
    pubProd.reviews = [createdReview, ...(pubProd.reviews || [])];
    nextPublished = JSON.stringify(pubProd);
  }

  db.prepare('UPDATE cms_products SET draft_json = ?, published_json = ?, updated_at = ? WHERE id = ?').run(
    nextDraft,
    nextPublished,
    nowIso(),
    productId
  );

  const updatedRow = db
    .prepare('SELECT * FROM cms_products WHERE id = ?')
    .get(productId) as unknown as RawCmsRow;
  await syncSectionItemToPostgres('products', updatedRow);
  invalidatePublicContentCache();

  return createdReview;
}
