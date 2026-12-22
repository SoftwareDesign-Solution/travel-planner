CREATE TABLE "destinations" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"country" text NOT NULL,
	"season" text NOT NULL,
	"tags" text[] NOT NULL,
	"price" integer NOT NULL,
	"duration" integer NOT NULL,
	"duration_max" integer,
	"image_url" text NOT NULL,
	"details" jsonb NOT NULL,
	CONSTRAINT "destinations_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"password_hash" text NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "wishlist" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"destination_id" integer,
	"slug" text,
	"title" text NOT NULL,
	"description" text NOT NULL,
	"country" text NOT NULL,
	"season" text NOT NULL,
	"tags" text[] NOT NULL,
	"price" integer NOT NULL,
	"duration" integer NOT NULL,
	"duration_max" integer,
	"image_url" text NOT NULL,
	"details" jsonb,
	CONSTRAINT "wishlist_userId_destinationId_unique" UNIQUE("user_id","destination_id")
);
--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlist" ADD CONSTRAINT "wishlist_destination_id_destinations_id_fk" FOREIGN KEY ("destination_id") REFERENCES "public"."destinations"("id") ON DELETE set null ON UPDATE no action;