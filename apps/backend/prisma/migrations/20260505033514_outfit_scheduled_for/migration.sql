-- AlterTable
ALTER TABLE "outfits" ADD COLUMN     "scheduled_for" DATE;

-- CreateIndex
CREATE INDEX "outfits_user_id_scheduled_for_idx" ON "outfits"("user_id", "scheduled_for");
