import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import {
  CmsAbout,
  CmsAboutImage,
  CmsCampaign,
  CmsCollection,
  CmsLookbookEntry,
  CmsPublishStatus,
  Product,
  ProductReview,
  ProductSpecs,
} from '../types.ts';

// 1. admin_users
export const adminUsers = pgTable(
  'admin_users',
  {
    id: serial('id').primaryKey(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').notNull().default('admin'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('admin_users_email_idx').on(table.email)]
);

// 2. campaigns
export const campaigns = pgTable(
  'campaigns',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    eyebrow: text('eyebrow').notNull().default(''),
    description: text('description').notNull().default(''),
    bannerImage: text('banner_image').notNull(),
    ctaText: text('cta_text').notNull().default('EXPLORE DROP'),
    targetSection: text('target_section').notNull().default('catalog'),
    displayOrder: integer('display_order').notNull().default(0),
    visible: boolean('visible').notNull().default(true),
    status: text('status').$type<CmsPublishStatus>().notNull().default('published'),
    draftJson: jsonb('draft_json').$type<CmsCampaign>().notNull(),
    publishedJson: jsonb('published_json').$type<CmsCampaign | null>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('campaigns_display_order_idx').on(table.displayOrder),
    index('campaigns_visible_status_idx').on(table.visible, table.status),
  ]
);

// 3. products
export const products = pgTable(
  'products',
  {
    id: text('id').primaryKey(),
    sku: text('sku').notNull(),
    name: text('name').notNull(),
    subtitle: text('subtitle').notNull().default(''),
    department: text('department').notNull().default('Clothing'),
    category: text('category').notNull().default('Shirts'),
    collection: text('collection').notNull().default('New Arrivals'),
    priceINR: integer('price_inr').notNull().default(0),
    discountPriceINR: integer('discount_price_inr'),
    description: text('description').notNull().default(''),
    editorialNote: text('editorial_note').notNull().default(''),
    primaryImage: text('primary_image').notNull().default(''),
    secondaryImage: text('secondary_image').notNull().default(''),
    colorsJson: jsonb('colors_json').$type<{ name: string; hex: string }[]>().notNull().default([]),
    sizesJson: jsonb('sizes_json').$type<string[]>().notNull().default([]),
    specsJson: jsonb('specs_json').$type<ProductSpecs>().notNull(),
    reviewsJson: jsonb('reviews_json').$type<ProductReview[]>().notNull().default([]),
    displayOrder: integer('display_order').notNull().default(0),
    visible: boolean('visible').notNull().default(true),
    status: text('status').$type<CmsPublishStatus>().notNull().default('published'),
    draftJson: jsonb('draft_json').$type<Product>().notNull(),
    publishedJson: jsonb('published_json').$type<Product | null>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('products_sku_idx').on(table.sku),
    index('products_department_category_idx').on(table.department, table.category),
    index('products_collection_idx').on(table.collection),
    index('products_display_order_idx').on(table.displayOrder),
    index('products_visible_status_idx').on(table.visible, table.status),
  ]
);

// 4. product_images
export const productImages = pgTable(
  'product_images',
  {
    id: serial('id').primaryKey(),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'cascade' }),
    imageUrl: text('image_url').notNull(),
    isPrimary: boolean('is_primary').notNull().default(false),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('product_images_product_id_idx').on(table.productId),
    index('product_images_order_idx').on(table.productId, table.displayOrder),
  ]
);

// 5. collections
export const collections = pgTable(
  'collections',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    eyebrow: text('eyebrow').notNull().default(''),
    description: text('description').notNull().default(''),
    coverImage: text('cover_image').notNull().default(''),
    imagesJson: jsonb('images_json').$type<string[]>().notNull().default([]),
    departmentLink: text('department_link').notNull().default('All'),
    categoryLink: text('category_link'),
    displayOrder: integer('display_order').notNull().default(0),
    visible: boolean('visible').notNull().default(true),
    status: text('status').$type<CmsPublishStatus>().notNull().default('published'),
    draftJson: jsonb('draft_json').$type<CmsCollection>().notNull(),
    publishedJson: jsonb('published_json').$type<CmsCollection | null>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('collections_display_order_idx').on(table.displayOrder),
    index('collections_department_idx').on(table.departmentLink),
    index('collections_visible_status_idx').on(table.visible, table.status),
  ]
);

// 6. lookbook
export const lookbook = pgTable(
  'lookbook',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    tag: text('tag').notNull().default('LOOKBOOK'),
    linkedProductId: text('linked_product_id').references(() => products.id, {
      onDelete: 'set null',
    }),
    displayOrder: integer('display_order').notNull().default(0),
    visible: boolean('visible').notNull().default(true),
    status: text('status').$type<CmsPublishStatus>().notNull().default('published'),
    draftJson: jsonb('draft_json').$type<CmsLookbookEntry>().notNull(),
    publishedJson: jsonb('published_json').$type<CmsLookbookEntry | null>(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('lookbook_display_order_idx').on(table.displayOrder),
    index('lookbook_linked_product_id_idx').on(table.linkedProductId),
    index('lookbook_visible_status_idx').on(table.visible, table.status),
  ]
);

// 7. lookbook_images
export const lookbookImages = pgTable(
  'lookbook_images',
  {
    id: serial('id').primaryKey(),
    lookbookId: text('lookbook_id')
      .notNull()
      .references(() => lookbook.id, { onDelete: 'cascade' }),
    imageUrl: text('image_url').notNull(),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('lookbook_images_lookbook_id_idx').on(table.lookbookId),
    index('lookbook_images_order_idx').on(table.lookbookId, table.displayOrder),
  ]
);

// 8. about_content
export const aboutContent = pgTable('about_content', {
  id: text('id').primaryKey(),
  eyebrow: text('eyebrow').notNull().default(''),
  heading: text('heading').notNull(),
  paragraphsJson: jsonb('paragraphs_json').$type<string[]>().notNull().default([]),
  metaItemsJson: jsonb('meta_items_json')
    .$type<{ label: string; value: string }[]>()
    .notNull()
    .default([]),
  ctaText: text('cta_text').notNull().default('INSPECT LOOK'),
  caption: text('caption').notNull().default(''),
  imagesJson: jsonb('images_json').$type<CmsAboutImage[]>().notNull().default([]),
  status: text('status').$type<CmsPublishStatus>().notNull().default('published'),
  draftJson: jsonb('draft_json').$type<CmsAbout>().notNull(),
  publishedJson: jsonb('published_json').$type<CmsAbout | null>(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

// Persistent uploaded media table (so images survive container restarts even when stored in PostgreSQL)
export const mediaUploads = pgTable('media_uploads', {
  filename: text('filename').primaryKey(),
  mimeType: text('mime_type').notNull(),
  dataBase64: text('data_base64').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

// Relations
export const productsRelations = relations(products, ({ many }) => ({
  images: many(productImages),
  lookbookReferences: many(lookbook),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const lookbookRelations = relations(lookbook, ({ many, one }) => ({
  images: many(lookbookImages),
  linkedProduct: one(products, {
    fields: [lookbook.linkedProductId],
    references: [products.id],
  }),
}));

export const lookbookImagesRelations = relations(lookbookImages, ({ one }) => ({
  entry: one(lookbook, {
    fields: [lookbookImages.lookbookId],
    references: [lookbook.id],
  }),
}));
