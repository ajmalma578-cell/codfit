ALTER TABLE "lookbook" ADD CONSTRAINT "lookbook_linked_product_id_products_id_fk" FOREIGN KEY ("linked_product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "admin_users_email_idx" ON "admin_users" USING btree ("email");--> statement-breakpoint
CREATE INDEX "campaigns_display_order_idx" ON "campaigns" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "campaigns_visible_status_idx" ON "campaigns" USING btree ("visible","status");--> statement-breakpoint
CREATE INDEX "collections_display_order_idx" ON "collections" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "collections_department_idx" ON "collections" USING btree ("department_link");--> statement-breakpoint
CREATE INDEX "collections_visible_status_idx" ON "collections" USING btree ("visible","status");--> statement-breakpoint
CREATE INDEX "lookbook_display_order_idx" ON "lookbook" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "lookbook_linked_product_id_idx" ON "lookbook" USING btree ("linked_product_id");--> statement-breakpoint
CREATE INDEX "lookbook_visible_status_idx" ON "lookbook" USING btree ("visible","status");--> statement-breakpoint
CREATE INDEX "lookbook_images_lookbook_id_idx" ON "lookbook_images" USING btree ("lookbook_id");--> statement-breakpoint
CREATE INDEX "lookbook_images_order_idx" ON "lookbook_images" USING btree ("lookbook_id","display_order");--> statement-breakpoint
CREATE INDEX "product_images_product_id_idx" ON "product_images" USING btree ("product_id");--> statement-breakpoint
CREATE INDEX "product_images_order_idx" ON "product_images" USING btree ("product_id","display_order");--> statement-breakpoint
CREATE INDEX "products_sku_idx" ON "products" USING btree ("sku");--> statement-breakpoint
CREATE INDEX "products_department_category_idx" ON "products" USING btree ("department","category");--> statement-breakpoint
CREATE INDEX "products_collection_idx" ON "products" USING btree ("collection");--> statement-breakpoint
CREATE INDEX "products_display_order_idx" ON "products" USING btree ("display_order");--> statement-breakpoint
CREATE INDEX "products_visible_status_idx" ON "products" USING btree ("visible","status");