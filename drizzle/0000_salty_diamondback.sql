CREATE TABLE "about_content" (
	"id" text PRIMARY KEY NOT NULL,
	"eyebrow" text DEFAULT '' NOT NULL,
	"heading" text NOT NULL,
	"paragraphs_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"meta_items_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"cta_text" text DEFAULT 'INSPECT LOOK' NOT NULL,
	"caption" text DEFAULT '' NOT NULL,
	"images_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"draft_json" jsonb NOT NULL,
	"published_json" jsonb,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" text DEFAULT 'admin' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "campaigns" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"eyebrow" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"banner_image" text NOT NULL,
	"cta_text" text DEFAULT 'EXPLORE DROP' NOT NULL,
	"target_section" text DEFAULT 'catalog' NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"draft_json" jsonb NOT NULL,
	"published_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collections" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"eyebrow" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"cover_image" text DEFAULT '' NOT NULL,
	"images_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"department_link" text DEFAULT 'All' NOT NULL,
	"category_link" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"draft_json" jsonb NOT NULL,
	"published_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lookbook" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"tag" text DEFAULT 'LOOKBOOK' NOT NULL,
	"linked_product_id" text,
	"display_order" integer DEFAULT 0 NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"draft_json" jsonb NOT NULL,
	"published_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "lookbook_images" (
	"id" serial PRIMARY KEY NOT NULL,
	"lookbook_id" text NOT NULL,
	"image_url" text NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_uploads" (
	"filename" text PRIMARY KEY NOT NULL,
	"mime_type" text NOT NULL,
	"data_base64" text NOT NULL,
	"size_bytes" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_images" (
	"id" serial PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"image_url" text NOT NULL,
	"is_primary" boolean DEFAULT false NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"sku" text NOT NULL,
	"name" text NOT NULL,
	"subtitle" text DEFAULT '' NOT NULL,
	"department" text DEFAULT 'Clothing' NOT NULL,
	"category" text DEFAULT 'Shirts' NOT NULL,
	"collection" text DEFAULT 'New Arrivals' NOT NULL,
	"price_inr" integer DEFAULT 0 NOT NULL,
	"discount_price_inr" integer,
	"description" text DEFAULT '' NOT NULL,
	"editorial_note" text DEFAULT '' NOT NULL,
	"primary_image" text DEFAULT '' NOT NULL,
	"secondary_image" text DEFAULT '' NOT NULL,
	"colors_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sizes_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"specs_json" jsonb NOT NULL,
	"reviews_json" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"display_order" integer DEFAULT 0 NOT NULL,
	"visible" boolean DEFAULT true NOT NULL,
	"status" text DEFAULT 'published' NOT NULL,
	"draft_json" jsonb NOT NULL,
	"published_json" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lookbook_images" ADD CONSTRAINT "lookbook_images_lookbook_id_lookbook_id_fk" FOREIGN KEY ("lookbook_id") REFERENCES "public"."lookbook"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;