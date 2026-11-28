-- CreateTable
CREATE TABLE "Area" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Area_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Area_name_key" ON "Area"("name");

-- Chuyển mỗi tầng hiện có thành một khu vực "Tầng N"
INSERT INTO "Area" ("name", "sortOrder", "updatedAt")
SELECT DISTINCT 'Tầng ' || "floor", "floor", CURRENT_TIMESTAMP FROM "DiningTable";

-- AlterTable
ALTER TABLE "DiningTable" ADD COLUMN "areaId" INTEGER;

UPDATE "DiningTable" t SET "areaId" = a."id" FROM "Area" a WHERE a."name" = 'Tầng ' || t."floor";

-- DropIndex
DROP INDEX "DiningTable_floor_idx";

-- AlterTable
ALTER TABLE "DiningTable" DROP COLUMN "floor";

-- CreateIndex
CREATE INDEX "DiningTable_areaId_idx" ON "DiningTable"("areaId");

-- AddForeignKey
ALTER TABLE "DiningTable" ADD CONSTRAINT "DiningTable_areaId_fkey" FOREIGN KEY ("areaId") REFERENCES "Area"("id") ON DELETE SET NULL ON UPDATE CASCADE;
