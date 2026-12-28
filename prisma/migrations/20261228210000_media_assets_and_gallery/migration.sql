-- CreateEnum
CREATE TYPE "MediaScope" AS ENUM ('GENERAL', 'SERVICE', 'PROJECT', 'BLOG');

-- AlterEnum
ALTER TYPE "AuditEntityType" ADD VALUE 'MEDIA';

-- AlterTable
ALTER TABLE "services" ADD COLUMN "gallery" JSONB NOT NULL DEFAULT '[]';

-- AlterTable
ALTER TABLE "projects" ADD COLUMN "gallery" JSONB NOT NULL DEFAULT '[]';

-- CreateTable
CREATE TABLE "media_assets" (
    "id" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "width" INTEGER NOT NULL DEFAULT 0,
    "height" INTEGER NOT NULL DEFAULT 0,
    "default_alt" TEXT NOT NULL DEFAULT '',
    "scope" "MediaScope" NOT NULL DEFAULT 'GENERAL',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    "deleted_at" TIMESTAMPTZ(3),
    "created_by" TEXT,
    "updated_by" TEXT,
    "deleted_by" TEXT,

    CONSTRAINT "media_assets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "media_assets_deleted_at_idx" ON "media_assets"("deleted_at");

-- CreateIndex
CREATE INDEX "media_assets_scope_created_at_idx" ON "media_assets"("scope", "created_at");

-- Partial Unique Index for soft-delete support
CREATE UNIQUE INDEX "media_assets_url_active_idx" ON "media_assets"("url") WHERE "deleted_at" IS NULL;
