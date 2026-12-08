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
  CODFIT_BRAND,
  INITIAL_ABOUT,
  INITIAL_CAMPAIGNS,
  INITIAL_COLLECTIONS,
  INITIAL_COUPONS,
  INITIAL_LOOKBOOK,
  INITIAL_PRODUCTS,
} from '../db/seedData.ts';

export type LocalCmsSection = 'campaigns' | 'products' | 'lookbook' | 'collections';

interface StoredRecord<T> {
  id: string;
  draft: T;
  published: T | null;
  displayOrder: number;
  visible: boolean;
  status: CmsPublishStatus;
  updatedAt: string;
}

interface LocalCmsDatabase {
  campaigns: StoredRecord<CmsCampaign>[];
  products: StoredRecord<Product>[];
  lookbook: StoredRecord<CmsLookbookEntry>[];
  collections: StoredRecord<CmsCollection>[];
  about: {
    draft: CmsAbout;
    published: CmsAbout | null;
    status: CmsPublishStatus;
    updatedAt: string;
  };
}

interface LocalAdminCredentials {
  email: string;
  passwordHash: string;
  createdAt: string;
}

const AUTH_STORAGE_KEY = 'codfit_cms_admin_credentials_v1';
const CMS_STORAGE_KEY = 'codfit_cms_content_store_v1';

async function sha256Hex(input: string): Promise<string> {
  if (typeof window !== 'undefined' && window.crypto?.subtle) {
    const encoded = new TextEncoder().encode(`codfit-salt-v1:${input}`);
    const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash if subtle crypto is unavailable in non-HTTPS preview
  let hash = 2166136261;
  const salted = `codfit-salt-v1:${input}`;
  for (let i = 0; i < salted.length; i++) {
    hash ^= salted.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}

function createInitialLocalDb(): LocalCmsDatabase {
  const now = new Date().toISOString();
  return {
    campaigns: INITIAL_CAMPAIGNS.map((c, idx) => ({
      id: c.id,
      draft: { ...c, displayOrder: c.displayOrder ?? idx + 1 },
      published: { ...c, displayOrder: c.displayOrder ?? idx + 1 },
      displayOrder: c.displayOrder ?? idx + 1,
      visible: c.visible !== false,
      status: 'published',
      updatedAt: c.updatedAt || now,
    })),
    products: INITIAL_PRODUCTS.map((p, idx) => ({
      id: p.id,
      draft: { ...p, displayOrder: p.displayOrder ?? idx + 1 },
      published: { ...p, displayOrder: p.displayOrder ?? idx + 1 },
      displayOrder: p.displayOrder ?? idx + 1,
      visible: p.visible !== false,
      status: 'published',
      updatedAt: p.updatedAt || now,
    })),
    lookbook: INITIAL_LOOKBOOK.map((lb, idx) => ({
      id: lb.id,
      draft: { ...lb, displayOrder: lb.displayOrder ?? idx + 1 },
      published: { ...lb, displayOrder: lb.displayOrder ?? idx + 1 },
      displayOrder: lb.displayOrder ?? idx + 1,
      visible: lb.visible !== false,
      status: 'published',
      updatedAt: lb.updatedAt || now,
    })),
    collections: INITIAL_COLLECTIONS.map((col, idx) => ({
      id: col.id,
      draft: { ...col, displayOrder: col.displayOrder ?? idx + 1 },
      published: { ...col, displayOrder: col.displayOrder ?? idx + 1 },
      displayOrder: col.displayOrder ?? idx + 1,
      visible: col.visible !== false,
      status: 'published',
      updatedAt: col.updatedAt || now,
    })),
    about: {
      draft: { ...INITIAL_ABOUT },
      published: { ...INITIAL_ABOUT },
      status: 'published',
      updatedAt: INITIAL_ABOUT.updatedAt || now,
    },
  };
}

function loadLocalDb(): LocalCmsDatabase {
  if (typeof window === 'undefined') return createInitialLocalDb();
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) {
      const seeded = createInitialLocalDb();
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw) as LocalCmsDatabase;
    if (
      !parsed ||
      !Array.isArray(parsed.campaigns) ||
      !Array.isArray(parsed.products) ||
      !Array.isArray(parsed.collections)
    ) {
      const seeded = createInitialLocalDb();
      window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return parsed;
  } catch {
    return createInitialLocalDb();
  }
}

function saveLocalDb(db: LocalCmsDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // ignore storage quota errors
  }
}

export function hasLocalCmsCustomizations(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.localStorage.getItem(CMS_STORAGE_KEY));
}

export function getLocalAdminAuthStatus() {
  if (typeof window === 'undefined') {
    return { mode: 'unclaimed' as const, configured: false, claimed: false, authenticated: false };
  }
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) {
      return { mode: 'unclaimed' as const, configured: false, claimed: false, authenticated: false };
    }
    const parsed = JSON.parse(raw) as LocalAdminCredentials;
    if (parsed && parsed.passwordHash) {
      return {
        mode: 'claimed' as const,
        configured: true,
        claimed: true,
        authenticated: false,
        email: parsed.email || 'admin@codfit.in',
      };
    }
  } catch {
    // ignore
  }
  return { mode: 'unclaimed' as const, configured: false, claimed: false, authenticated: false };
}

export async function claimLocalAdminPassword(
  email: string,
  password: string
): Promise<{ ok: true; token: string; email: string } | { ok: false; error: string }> {
  const cleanEmail = email.trim().toLowerCase() || 'admin@codfit.in';
  const passwordHash = await sha256Hex(password);
  const creds: LocalAdminCredentials = {
    email: cleanEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(creds));
  }
  return {
    ok: true,
    token: `local-admin-${Date.now()}`,
    email: cleanEmail,
  };
}

export async function verifyLocalAdminPassword(
  password: string
): Promise<{ ok: true; token: string; email: string } | { ok: false; error: string }> {
  if (typeof window === 'undefined') {
    return { ok: false, error: 'Authentication unavailable.' };
  }
  const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
  if (!raw) {
    return { ok: false, error: 'Admin password not yet configured.' };
  }
  try {
    const creds = JSON.parse(raw) as LocalAdminCredentials;
    const candidateHash = await sha256Hex(password);
    if (creds.passwordHash === candidateHash) {
      return {
        ok: true,
        token: `local-admin-${Date.now()}`,
        email: creds.email || 'admin@codfit.in',
      };
    }
  } catch {
    // ignore
  }
  return { ok: false, error: 'Invalid administrator credentials.' };
}

function formatRecordForAdmin<T extends object>(rec: StoredRecord<T>): T {
  const hasUnpublished =
    !rec.published || JSON.stringify(rec.draft) !== JSON.stringify(rec.published);
  return {
    ...(rec.draft as object),
    id: rec.id,
    displayOrder: rec.displayOrder,
    visible: rec.visible,
    status: rec.status,
    hasUnpublishedChanges: hasUnpublished,
    updatedAt: rec.updatedAt,
  } as T;
}

export function getLocalAdminCmsState() {
  const db = loadLocalDb();
  const sortRecords = <T>(arr: StoredRecord<T>[]) =>
    [...arr].sort((a, b) => a.displayOrder - b.displayOrder);

  const aboutHasUnpublished =
    !db.about.published ||
    JSON.stringify(db.about.draft) !== JSON.stringify(db.about.published);

  return {
    campaigns: sortRecords(db.campaigns).map((r) => formatRecordForAdmin(r)),
    products: sortRecords(db.products).map((r) => formatRecordForAdmin(r)),
    lookbook: sortRecords(db.lookbook).map((r) => formatRecordForAdmin(r)),
    collections: sortRecords(db.collections).map((r) => formatRecordForAdmin(r)),
    about: {
      ...db.about.draft,
      status: db.about.status,
      hasUnpublishedChanges: aboutHasUnpublished,
      updatedAt: db.about.updatedAt,
    } as CmsAbout,
  };
}

export function saveLocalSectionItem(
  section: LocalCmsSection,
  rawItem: any,
  mode: 'draft' | 'publish'
) {
  const db = loadLocalDb();
  const list = db[section] as StoredRecord<any>[];
  const now = new Date().toISOString();
  const id =
    typeof rawItem.id === 'string' && rawItem.id.trim()
      ? rawItem.id.trim()
      : `${section.slice(0, 3)}-${Date.now()}`;

  const existingIdx = list.findIndex((r) => r.id === id);
  const existing = existingIdx >= 0 ? list[existingIdx] : null;

  const displayOrder =
    typeof rawItem.displayOrder === 'number'
      ? rawItem.displayOrder
      : existing?.displayOrder ?? list.length + 1;
  const visible = typeof rawItem.visible === 'boolean' ? rawItem.visible : existing?.visible ?? true;
  const nextStatus: CmsPublishStatus =
    mode === 'publish' ? 'published' : existing?.published ? 'published' : 'draft';

  const normalizedDraft = {
    ...rawItem,
    id,
    displayOrder,
    visible,
    status: nextStatus,
    updatedAt: now,
  };

  const nextPublished = mode === 'publish' ? normalizedDraft : existing?.published ?? null;

  const record: StoredRecord<any> = {
    id,
    draft: normalizedDraft,
    published: nextPublished,
    displayOrder,
    visible,
    status: nextStatus,
    updatedAt: now,
  };

  if (existingIdx >= 0) {
    list[existingIdx] = record;
  } else {
    list.push(record);
  }

  saveLocalDb(db);
  return formatRecordForAdmin(record);
}

export function publishLocalSingleItem(section: LocalCmsSection, id: string) {
  const db = loadLocalDb();
  const list = db[section] as StoredRecord<any>[];
  const target = list.find((r) => r.id === id);
  if (!target) return null;
  const now = new Date().toISOString();
  target.status = 'published';
  target.draft = { ...target.draft, status: 'published', updatedAt: now };
  target.published = { ...target.draft };
  target.updatedAt = now;
  saveLocalDb(db);
  return formatRecordForAdmin(target);
}

export function reorderLocalSectionItems(section: LocalCmsSection, orderedIds: string[]) {
  const db = loadLocalDb();
  const list = db[section] as StoredRecord<any>[];
  orderedIds.forEach((id, index) => {
    const rec = list.find((r) => r.id === id);
    if (rec) {
      rec.displayOrder = index + 1;
      rec.draft = { ...rec.draft, displayOrder: index + 1 };
      if (rec.published) {
        rec.published = { ...rec.published, displayOrder: index + 1 };
      }
    }
  });
  saveLocalDb(db);
  return getLocalAdminCmsState();
}

export function deleteLocalSectionItem(section: LocalCmsSection, id: string): boolean {
  const db = loadLocalDb();
  const list = db[section] as StoredRecord<any>[];
  const next = list.filter((r) => r.id !== id);
  if (next.length === list.length) return false;
  (db as any)[section] = next;
  saveLocalDb(db);
  return true;
}

export function saveLocalAboutCms(about: CmsAbout, mode: 'draft' | 'publish'): CmsAbout {
  const db = loadLocalDb();
  const now = new Date().toISOString();
  const nextStatus: CmsPublishStatus =
    mode === 'publish' ? 'published' : db.about.published ? 'published' : 'draft';
  const normalized: CmsAbout = {
    ...about,
    id: 'about-main',
    status: nextStatus,
    updatedAt: now,
  };
  db.about.draft = normalized;
  if (mode === 'publish') {
    db.about.published = { ...normalized };
  }
  db.about.status = nextStatus;
  db.about.updatedAt = now;
  saveLocalDb(db);
  return getLocalAdminCmsState().about;
}

export function publishAllLocalDrafts() {
  const db = loadLocalDb();
  const now = new Date().toISOString();
  const sections: LocalCmsSection[] = ['campaigns', 'products', 'lookbook', 'collections'];
  for (const sec of sections) {
    for (const rec of db[sec]) {
      rec.status = 'published';
      rec.draft = { ...rec.draft, status: 'published', updatedAt: now };
      rec.published = { ...rec.draft };
      rec.updatedAt = now;
    }
  }
  db.about.status = 'published';
  db.about.draft = { ...db.about.draft, status: 'published', updatedAt: now };
  db.about.published = { ...db.about.draft };
  db.about.updatedAt = now;
  saveLocalDb(db);
  return getLocalAdminCmsState();
}

export function getLocalPublicContentPayload(): PublicContentPayload {
  const db = loadLocalDb();
  const extractPublished = <T extends object>(arr: StoredRecord<T>[]): T[] =>
    [...arr]
      .filter((r) => r.visible && r.published !== null)
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map(
        (r) =>
          ({
            ...(r.published as object),
            displayOrder: r.displayOrder,
            visible: true,
            status: 'published',
          } as T)
      );

  return {
    brand: CODFIT_BRAND,
    campaigns: extractPublished(db.campaigns),
    products: extractPublished(db.products),
    lookbook: extractPublished(db.lookbook),
    collections: extractPublished(db.collections),
    about: db.about.published || INITIAL_ABOUT,
    coupons: INITIAL_COUPONS,
  };
}
