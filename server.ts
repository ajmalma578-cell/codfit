import 'dotenv/config';
import express, { Request, Response, NextFunction } from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  addProductReviewInDb,
  claimInitialAdminPassword,
  CmsSectionName,
  deleteSectionItem,
  getAdminAuthConfig,
  getAdminCmsState,
  getPersistedUploadedImage,
  getPublicContent,
  initializeDatabaseEngine,
  persistUploadedImage,
  publishAllDrafts,
  publishSingleSectionItem,
  reorderSectionItems,
  updateAboutCms,
  updateFixedAdminPassword,
  upsertSectionItem,
  verifyAdminCredentials,
} from './src/db/cmsDatabase.ts';
import { getCurrentDatabaseStatus } from './src/db/postgres.ts';
import { CmsAbout, Order } from './src/types.ts';

const VALID_SECTIONS: ReadonlySet<CmsSectionName> = new Set([
  'campaigns',
  'products',
  'lookbook',
  'collections',
]);

const RUNTIME_SIGNING_SECRET =
  process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

const revokedTokenIds = new Set<string>();
const loginAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

interface SessionTokenPayload {
  sub: string;
  role: 'admin';
  jti: string;
  exp: number;
}

function createSignedAdminToken(email: string): string {
  const payload: SessionTokenPayload = {
    sub: email,
    role: 'admin',
    jti: crypto.randomBytes(16).toString('hex'),
    exp: Date.now() + 12 * 60 * 60 * 1000, // 12 hours
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sigB64 = crypto
    .createHmac('sha256', RUNTIME_SIGNING_SECRET)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sigB64}`;
}

function verifySignedAdminToken(token: string): SessionTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  const expectedSig = crypto
    .createHmac('sha256', RUNTIME_SIGNING_SECRET)
    .update(payloadB64)
    .digest();
  let providedSig: Buffer;
  try {
    providedSig = Buffer.from(sigB64, 'base64url');
  } catch {
    return null;
  }
  if (providedSig.length !== expectedSig.length) return null;
  if (!crypto.timingSafeEqual(providedSig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as SessionTokenPayload;
    if (parsed.role !== 'admin' || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    if (revokedTokenIds.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function extractBearerToken(req: Request): string | null {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  return auth.slice('Bearer '.length).trim() || null;
}

function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Administrator authentication required.' });
    return;
  }
  const session = verifySignedAdminToken(token);
  if (!session) {
    res.status(401).json({ error: 'Invalid or expired administrator session.' });
    return;
  }
  (req as Request & { adminSession?: SessionTokenPayload }).adminSession = session;
  next();
}

function isSafeImageUrl(url: unknown): boolean {
  if (typeof url !== 'string' || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/assets/')) return true;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: 'png', mime: 'image/png' };
  }
  // GIF: GIF87a / GIF89a
  const gifSig = buffer.subarray(0, 6).toString('ascii');
  if (gifSig === 'GIF87a' || gifSig === 'GIF89a') {
    return { ext: 'gif', mime: 'image/gif' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  return null;
}

function resolveWritableUploadsDir(): string {
  if (!process.env.VERCEL) {
    try {
      const localUploads = path.resolve(process.cwd(), 'uploads');
      fs.mkdirSync(localUploads, { recursive: true });
      fs.accessSync(localUploads, fs.constants.W_OK);
      return localUploads;
    } catch {
      // Fall back to os.tmpdir() on read-only filesystems
    }
  }
  const tmpUploads = path.join(os.tmpdir(), 'codfit-uploads');
  try {
    fs.mkdirSync(tmpUploads, { recursive: true });
  } catch {
    // ignore
  }
  return tmpUploads;
}

export const app = express();
const PORT = 3000;

app.use(express.json({ limit: '15mb' }));

// Ensure uploads directory exists and serve uploaded assets safely (with database fallback)
const uploadsDir = resolveWritableUploadsDir();
app.use(
  '/uploads',
  express.static(uploadsDir, {
    setHeaders: (res) => {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=86400');
    },
  })
);

let dbInitPromise: Promise<unknown> | null = null;
function ensureDatabaseReady(): Promise<unknown> {
  if (!dbInitPromise) {
    dbInitPromise = initializeDatabaseEngine().catch((err) => {
      console.warn('[CODFIT Server] Database initialization warning:', err);
    });
  }
  return dbInitPromise;
}

app.use('/api', async (_req, _res, next) => {
  await ensureDatabaseReady();
  next();
});

// Serve persistent uploaded images from PostgreSQL / SQLite if missing from disk cache
app.get('/uploads/:filename', async (req, res) => {
  await ensureDatabaseReady();
  const rawName = String(req.params.filename || '');
  if (!/^[a-zA-Z0-9._-]+$/.test(rawName)) {
    res.status(400).end();
    return;
  }
  const resolvedTarget = path.resolve(uploadsDir, rawName);
  if (!resolvedTarget.startsWith(uploadsDir + path.sep)) {
    res.status(400).end();
    return;
  }
  try {
    const persisted = await getPersistedUploadedImage(rawName);
    if (!persisted) {
      res.status(404).end();
      return;
    }
    try {
      fs.writeFileSync(resolvedTarget, persisted.buffer);
    } catch {
      // ignore disk cache write failure on read-only fs
    }
    res.setHeader('Content-Type', persisted.mimeType);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(persisted.buffer);
  } catch {
    res.status(500).end();
  }
});

// Lightweight storefront runtime logs (orders/newsletter only for public checkout UX)
const storefrontOrders: Order[] = [];
const newsletterSubscribers: { email: string; subscribedAt: string }[] = [];

  // =========================================================================
  // PUBLIC STOREFRONT API ROUTES (Published & Visible Content Only)
  // =========================================================================

  app.get('/api/public/content', async (_req, res) => {
    try {
      const content = await getPublicContent();
      res.json(content);
    } catch (err) {
      console.error('Error loading public content:', err);
      res.status(500).json({ error: 'Unable to load storefront content.' });
    }
  });

  app.get('/api/products', async (_req, res) => {
    try {
      const content = await getPublicContent();
      res.json(content.products);
    } catch (err) {
      console.error('Error loading products:', err);
      res.status(500).json({ error: 'Unable to load products.' });
    }
  });

  app.post('/api/products/:id/reviews', async (req, res) => {
    try {
      const { id } = req.params;
      const { author, roleOrCity, rating, title, comment } = req.body || {};
      const created = await addProductReviewInDb(id, {
        author: String(author || ''),
        roleOrCity: String(roleOrCity || ''),
        rating: Number(rating || 5),
        title: String(title || ''),
        comment: String(comment || ''),
      });
      if (!created) {
        res.status(404).json({ error: 'Product not found' });
        return;
      }
      res.status(201).json(created);
    } catch (err) {
      console.error('Error saving product review:', err);
      res.status(500).json({ error: 'Unable to save review.' });
    }
  });

  app.post('/api/orders', (req, res) => {
    const body = req.body || {};
    const orderNumber = `CF-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerName: String(body.customerName || 'Private Client'),
      customerEmail: String(body.customerEmail || 'client@codfit.in'),
      customerPhone: String(body.customerPhone || '+91 98000 00000'),
      shippingAddress: body.shippingAddress || {
        line1: '',
        city: 'Kochi',
        state: 'Kerala',
        pinCode: '682031',
      },
      items: Array.isArray(body.items) ? body.items : [],
      subtotalINR: Number(body.subtotalINR || 0),
      discountINR: Number(body.discountINR || 0),
      shippingINR: Number(body.shippingINR || 0),
      totalINR: Number(body.totalINR || 0),
      couponCode: body.couponCode ? String(body.couponCode) : undefined,
      paymentMethod: body.paymentMethod || 'Razorpay',
      status: 'Confirmed',
      trackingNumber: `BLUEDART-CF-${Math.floor(1000000 + Math.random() * 8999999)}`,
      createdAt: new Date().toISOString().split('T')[0],
      estimatedDelivery: new Date(Date.now() + 4 * 86400000).toISOString().split('T')[0],
    };
    storefrontOrders.unshift(newOrder);
    res.status(201).json(newOrder);
  });

  app.post('/api/newsletter', (req, res) => {
    const { email } = req.body || {};
    if (!email || !String(email).includes('@')) {
      res.status(400).json({ error: 'Valid email address required' });
      return;
    }
    const cleanEmail = String(email).toLowerCase().trim();
    if (!newsletterSubscribers.some((s) => s.email === cleanEmail)) {
      newsletterSubscribers.unshift({
        email: cleanEmail,
        subscribedAt: new Date().toISOString().split('T')[0],
      });
    }
    res.status(201).json({ success: true });
  });

  app.get('/api/pincode/:pin', (req, res) => {
    const pin = req.params.pin.trim();
    if (!/^\d{6}$/.test(pin)) {
      res.status(400).json({ serviceable: false, message: 'Enter a valid 6-digit Indian PIN code.' });
      return;
    }
    const metroPrefixes = ['400', '110', '560', '500', '600', '700', '411', '380', '682'];
    const isMetro = metroPrefixes.some((p) => pin.startsWith(p));
    res.json({
      serviceable: true,
      pinCode: pin,
      deliveryTier: isMetro ? 'Express 24-48 Hr Air Courier' : 'Insured Priority 3-5 Day Delivery',
      codAvailable: true,
      estimatedDate: new Date(Date.now() + (isMetro ? 2 : 4) * 86400000).toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
      }),
    });
  });

  // =========================================================================
  // ADMIN AUTHENTICATION ROUTES
  // =========================================================================

  app.get('/api/admin/auth/status', async (req, res) => {
    try {
      const config = await getAdminAuthConfig();
      const token = extractBearerToken(req);
      const session = token ? verifySignedAdminToken(token) : null;
      res.json({
        mode: config.mode,
        configured: config.configured,
        claimed: config.claimed,
        authenticated: Boolean(session),
        email: session?.sub || undefined,
        database: getCurrentDatabaseStatus(),
      });
    } catch (err) {
      console.error('Error checking auth status:', err);
      res.status(500).json({ error: 'Unable to check authentication status.' });
    }
  });

  app.post('/api/admin/auth/setup', async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (typeof password !== 'string' || password.length < 8) {
        res.status(400).json({ error: 'Password must be at least 8 characters long.' });
        return;
      }
      const result = await claimInitialAdminPassword(String(email || 'admin@codfit.in'), password);
      if (result.ok === false) {
        res.status(403).json({ error: result.error });
        return;
      }
      const token = createSignedAdminToken(result.email);
      res.status(201).json({ token, email: result.email });
    } catch (err) {
      console.error('Error claiming admin setup:', err);
      res.status(500).json({ error: 'Unable to complete administrator setup.' });
    }
  });

  app.post('/api/admin/auth/login', async (req, res) => {
    try {
      const ip = req.ip || 'unknown';
      const now = Date.now();
      const record = loginAttemptsByIp.get(ip);
      if (record && record.resetAt > now && record.count >= 15) {
        res.status(429).json({ error: 'Too many login attempts. Please wait a few minutes.' });
        return;
      }

      const { password } = req.body || {};
      if (typeof password !== 'string' || !password.length) {
        res.status(400).json({ error: 'Password is required.' });
        return;
      }

      const verification = await verifyAdminCredentials(password);
      if (verification.ok === false) {
        const nextCount = record && record.resetAt > now ? record.count + 1 : 1;
        loginAttemptsByIp.set(ip, { count: nextCount, resetAt: now + 15 * 60 * 1000 });
        res.status(401).json({ error: verification.error });
        return;
      }

      loginAttemptsByIp.delete(ip);
      const token = createSignedAdminToken(verification.email);
      res.json({ token, email: verification.email });
    } catch (err) {
      console.error('Error during admin login:', err);
      res.status(500).json({ error: 'Unable to verify administrator credentials.' });
    }
  });

  app.post('/api/admin/auth/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const session = verifySignedAdminToken(token);
      if (session) revokedTokenIds.add(session.jti);
    }
    res.json({ success: true });
  });

  app.put('/api/admin/auth/password', requireAdminAuth, async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (typeof password !== 'string' || password.length < 8) {
        res.status(400).json({ error: 'Fixed admin password must be at least 8 characters long.' });
        return;
      }
      const adminSession = (req as Request & { adminSession?: SessionTokenPayload }).adminSession;
      const targetEmail =
        typeof email === 'string' && email.trim()
          ? email.trim()
          : adminSession?.sub || 'admin@codfit.in';
      const result = await updateFixedAdminPassword(targetEmail, password);
      if (result.ok === false) {
        res.status(400).json({ error: result.error });
        return;
      }
      res.json({ success: true, email: result.email });
    } catch (err) {
      console.error('Error updating fixed admin password:', err);
      res.status(500).json({ error: 'Unable to update administrator password.' });
    }
  });

  // =========================================================================
  // PROTECTED ADMIN CMS ROUTES (5 Content Sections + Image Upload Only)
  // =========================================================================

  app.get('/api/health/database', async (req, res) => {
    try {
      const status = await initializeDatabaseEngine();
      const { createOrGetPgPool } = await import('./src/db/postgres.ts');
      const pool = createOrGetPgPool();
      if (!pool || !status.connected) {
        res.json({ status, postgresCounts: null });
        return;
      }

      let crudAndMediaVerification: Record<string, unknown> | undefined;
      if (req.query.verify === 'true') {
        // 1. Test persistent image storage in PostgreSQL media_uploads
        const testFilename = 'codfit-audit-pixel.png';
        const pngBuffer = Buffer.from(
          'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
          'base64'
        );
        await persistUploadedImage(testFilename, 'image/png', pngBuffer);
        const fetchedImage = await getPersistedUploadedImage(testFilename);

        // 2. Test Create, Update, Publish, and Delete in PostgreSQL
        const testId = 'camp-pg-audit-verify';
        const createdDraft = await upsertSectionItem(
          'campaigns',
          {
            id: testId,
            title: 'CODFIT NEON AUDIT CAMPAIGN',
            eyebrow: 'POSTGRESQL CRUD VERIFIED',
            description: 'Temporary audit record created in Neon PostgreSQL.',
            bannerImage: `/uploads/${testFilename}`,
            ctaText: 'EXPLORE',
            targetSection: 'catalog',
            displayOrder: 99,
            visible: false,
            status: 'draft',
          },
          'draft'
        );

        const editedDraft = await upsertSectionItem(
          'campaigns',
          {
            ...createdDraft,
            title: 'CODFIT NEON AUDIT CAMPAIGN (EDITED)',
          },
          'draft'
        );

        const publishedItem = (await publishSingleSectionItem('campaigns', testId)) as {
          status?: string;
        } | null;
        const deleted = await deleteSectionItem('campaigns', testId);

        crudAndMediaVerification = {
          imageUploadPersistedInPostgres: Boolean(fetchedImage && fetchedImage.buffer.length === pngBuffer.length),
          imagePersistentUrl: `/uploads/${testFilename}`,
          createDraftStatus: createdDraft.status,
          editDraftTitle: editedDraft.title,
          publishStatus: publishedItem?.status,
          deleteCleanedUp: deleted,
        };
      }

      const client = await pool.connect();
      try {
        const countQuery = await client.query(`
          SELECT
            (SELECT COUNT(*)::int FROM campaigns) AS campaigns,
            (SELECT COUNT(*)::int FROM products) AS products,
            (SELECT COUNT(*)::int FROM product_images) AS product_images,
            (SELECT COUNT(*)::int FROM collections) AS collections,
            (SELECT COUNT(*)::int FROM lookbook) AS lookbook,
            (SELECT COUNT(*)::int FROM lookbook_images) AS lookbook_images,
            (SELECT COUNT(*)::int FROM about_content) AS about_content,
            (SELECT COUNT(*)::int FROM admin_users) AS admin_users,
            (SELECT COUNT(*)::int FROM media_uploads) AS media_uploads
        `);
        const fkQuery = await client.query(`
          SELECT conname FROM pg_constraint WHERE contype = 'f' ORDER BY conname
        `);
        const idxQuery = await client.query(`
          SELECT indexname FROM pg_indexes WHERE schemaname = 'public' ORDER BY indexname
        `);
        res.json({
          status,
          poolMetrics: {
            totalCount: pool.totalCount,
            idleCount: pool.idleCount,
            waitingCount: pool.waitingCount,
          },
          postgresCounts: countQuery.rows[0],
          foreignKeys: fkQuery.rows.map((r: { conname: string }) => r.conname),
          indexes: idxQuery.rows.map((r: { indexname: string }) => r.indexname),
          ...(crudAndMediaVerification ? { crudAndMediaVerification } : {}),
        });
      } finally {
        client.release();
      }
    } catch (err) {
      console.error('Error checking database health:', err);
      res.status(500).json({ error: 'Database health check failed.' });
    }
  });

  app.get('/api/admin/database/status', requireAdminAuth, async (_req, res) => {
    const status = await initializeDatabaseEngine();
    res.json(status);
  });

  app.post('/api/admin/upload', requireAdminAuth, async (req, res) => {
    try {
      const { dataBase64 } = req.body || {};
      if (typeof dataBase64 !== 'string' || !dataBase64.trim()) {
        res.status(400).json({ error: 'No image data provided.' });
        return;
      }

      // Strip optional Data URL header
      const cleanedBase64 = dataBase64.replace(/^data:image\/[a-zA-Z0-9+.-]+;base64,/, '');
      let buffer: Buffer;
      try {
        buffer = Buffer.from(cleanedBase64, 'base64');
      } catch {
        res.status(400).json({ error: 'Invalid base64 image payload.' });
        return;
      }

      if (buffer.length === 0 || buffer.length > 6 * 1024 * 1024) {
        res.status(400).json({ error: 'Image size must be between 1 byte and 6 MB.' });
        return;
      }

      const detected = detectImageExtension(buffer);
      if (!detected) {
        res.status(400).json({ error: 'Unsupported image format. Upload JPG, PNG, WEBP, or GIF.' });
        return;
      }

      const safeFilename = `codfit-${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${detected.ext}`;
      const resolvedTarget = path.resolve(uploadsDir, safeFilename);
      if (!resolvedTarget.startsWith(uploadsDir + path.sep)) {
        res.status(400).json({ error: 'Invalid upload destination.' });
        return;
      }

      try {
        fs.writeFileSync(resolvedTarget, buffer);
      } catch {
        // ignore disk cache write failure on read-only fs; image is persisted in database
      }
      await persistUploadedImage(safeFilename, detected.mime, buffer);
      res.status(201).json({ url: `/uploads/${safeFilename}`, mimeType: detected.mime });
    } catch (err) {
      console.error('Error uploading image:', err);
      res.status(500).json({ error: 'Image upload failed.' });
    }
  });

  app.get('/api/admin/cms', requireAdminAuth, async (_req, res) => {
    try {
      res.json(await getAdminCmsState());
    } catch (err) {
      console.error('Error fetching admin CMS state:', err);
      res.status(500).json({ error: 'Failed to load CMS content.' });
    }
  });

  app.post('/api/admin/cms/publish-all', requireAdminAuth, async (_req, res) => {
    try {
      await publishAllDrafts();
      res.json(await getAdminCmsState());
    } catch (err) {
      console.error('Error publishing all drafts:', err);
      res.status(500).json({ error: 'Failed to publish drafts.' });
    }
  });

  app.put('/api/admin/cms/about', requireAdminAuth, async (req, res) => {
    try {
      const { about, mode } = req.body || {};
      if (!about || typeof about.heading !== 'string' || !about.heading.trim()) {
        res.status(400).json({ error: 'About heading is required.' });
        return;
      }
      const cleanImages = Array.isArray(about.images)
        ? about.images.filter((img: { url?: unknown }) => isSafeImageUrl(img?.url))
        : [];
      const saveMode = mode === 'draft' ? 'draft' : 'publish';
      const saved = await updateAboutCms(
        {
          ...(about as CmsAbout),
          images: cleanImages,
        },
        saveMode
      );
      res.json(saved);
    } catch (err) {
      console.error('Error updating about section:', err);
      res.status(500).json({ error: 'Failed to save About section.' });
    }
  });

  app.put('/api/admin/cms/:section/reorder', requireAdminAuth, async (req, res) => {
    try {
      const section = req.params.section as CmsSectionName;
      if (!VALID_SECTIONS.has(section)) {
        res.status(404).json({ error: 'Unknown CMS section.' });
        return;
      }
      const { orderedIds } = req.body || {};
      if (!Array.isArray(orderedIds)) {
        res.status(400).json({ error: 'orderedIds array is required.' });
        return;
      }
      await reorderSectionItems(
        section,
        orderedIds.filter((id): id is string => typeof id === 'string')
      );
      res.json(await getAdminCmsState());
    } catch (err) {
      console.error('Error reordering section items:', err);
      res.status(500).json({ error: 'Failed to reorder items.' });
    }
  });

  app.post('/api/admin/cms/:section', requireAdminAuth, async (req, res) => {
    try {
      const section = req.params.section as CmsSectionName;
      if (!VALID_SECTIONS.has(section)) {
        res.status(404).json({ error: 'Unknown CMS section.' });
        return;
      }
      const { item, mode } = req.body || {};
      if (!item || typeof item !== 'object') {
        res.status(400).json({ error: 'Item payload is required.' });
        return;
      }
      const saveMode = mode === 'draft' ? 'draft' : 'publish';

      if (section === 'campaigns' && item.bannerImage && !isSafeImageUrl(item.bannerImage)) {
        res.status(400).json({ error: 'Invalid campaign banner image URL.' });
        return;
      }
      if (section === 'collections') {
        if (item.coverImage && !isSafeImageUrl(item.coverImage)) {
          res.status(400).json({ error: 'Invalid collection cover image URL.' });
          return;
        }
        if (Array.isArray(item.images)) {
          item.images = item.images.filter((u: unknown) => isSafeImageUrl(u));
        }
      }
      if (section === 'lookbook' && Array.isArray(item.images)) {
        item.images = item.images.filter((u: unknown) => isSafeImageUrl(u));
      }
      if (section === 'products') {
        if (Array.isArray(item.gallery)) {
          item.gallery = item.gallery.filter((u: unknown) => isSafeImageUrl(u));
        }
        if (item.primaryImage && !isSafeImageUrl(item.primaryImage)) {
          res.status(400).json({ error: 'Invalid product image URL.' });
          return;
        }
        if (item.secondaryImage && !isSafeImageUrl(item.secondaryImage)) {
          item.secondaryImage = item.primaryImage;
        }
        item.is3DShowcaseAvailable = false;
      }

      const saved = await upsertSectionItem(section, item, saveMode);
      res.status(201).json(saved);
    } catch (err) {
      console.error('Error creating section item:', err);
      res.status(500).json({ error: 'Failed to create item.' });
    }
  });

  app.put('/api/admin/cms/:section/:id', requireAdminAuth, async (req, res) => {
    try {
      const section = req.params.section as CmsSectionName;
      const { id } = req.params;
      if (!VALID_SECTIONS.has(section)) {
        res.status(404).json({ error: 'Unknown CMS section.' });
        return;
      }
      const { item, mode } = req.body || {};
      if (!item || typeof item !== 'object') {
        res.status(400).json({ error: 'Item payload is required.' });
        return;
      }
      const saveMode = mode === 'draft' ? 'draft' : 'publish';

      if (section === 'campaigns' && item.bannerImage && !isSafeImageUrl(item.bannerImage)) {
        res.status(400).json({ error: 'Invalid campaign banner image URL.' });
        return;
      }
      if (section === 'collections') {
        if (item.coverImage && !isSafeImageUrl(item.coverImage)) {
          res.status(400).json({ error: 'Invalid collection cover image URL.' });
          return;
        }
        if (Array.isArray(item.images)) {
          item.images = item.images.filter((u: unknown) => isSafeImageUrl(u));
        }
      }
      if (section === 'lookbook' && Array.isArray(item.images)) {
        item.images = item.images.filter((u: unknown) => isSafeImageUrl(u));
      }
      if (section === 'products') {
        if (Array.isArray(item.gallery)) {
          item.gallery = item.gallery.filter((u: unknown) => isSafeImageUrl(u));
        }
        if (item.primaryImage && !isSafeImageUrl(item.primaryImage)) {
          res.status(400).json({ error: 'Invalid product image URL.' });
          return;
        }
        if (item.secondaryImage && !isSafeImageUrl(item.secondaryImage)) {
          item.secondaryImage = item.primaryImage;
        }
        item.is3DShowcaseAvailable = false;
      }

      const saved = await upsertSectionItem(section, { ...item, id }, saveMode);
      res.json(saved);
    } catch (err) {
      console.error('Error updating section item:', err);
      res.status(500).json({ error: 'Failed to update item.' });
    }
  });

  app.post('/api/admin/cms/:section/:id/publish', requireAdminAuth, async (req, res) => {
    try {
      const section = req.params.section as CmsSectionName;
      if (!VALID_SECTIONS.has(section)) {
        res.status(404).json({ error: 'Unknown CMS section.' });
        return;
      }
      const published = await publishSingleSectionItem(section, req.params.id);
      if (!published) {
        res.status(404).json({ error: 'Item not found.' });
        return;
      }
      res.json(published);
    } catch (err) {
      console.error('Error publishing section item:', err);
      res.status(500).json({ error: 'Failed to publish item.' });
    }
  });

  app.delete('/api/admin/cms/:section/:id', requireAdminAuth, async (req, res) => {
    try {
      const section = req.params.section as CmsSectionName;
      if (!VALID_SECTIONS.has(section)) {
        res.status(404).json({ error: 'Unknown CMS section.' });
        return;
      }
      const deleted = await deleteSectionItem(section, req.params.id);
      if (!deleted) {
        res.status(404).json({ error: 'Item not found.' });
        return;
      }
      res.json({ success: true });
    } catch (err) {
      console.error('Error deleting section item:', err);
      res.status(500).json({ error: 'Failed to delete item.' });
    }
  });

async function startServer() {
  await ensureDatabaseReady();

  // Vite middleware for development or static serving for production
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CODFIT Server listening on http://localhost:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  void startServer();
}

export default app;
