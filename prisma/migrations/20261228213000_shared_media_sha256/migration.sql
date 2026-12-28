-- DropIndex
DROP INDEX IF EXISTS "media_assets_scope_created_at_idx";

-- AlterTable
ALTER TABLE "media_assets" DROP COLUMN "scope",
ADD COLUMN "sha256_hash" TEXT NOT NULL DEFAULT '';

-- DropEnum
DROP TYPE "MediaScope";

-- CreateIndex
CREATE INDEX "media_assets_sha256_hash_idx" ON "media_assets"("sha256_hash");

-- CreateIndex
CREATE INDEX "media_assets_created_at_idx" ON "media_assets"("created_at");
