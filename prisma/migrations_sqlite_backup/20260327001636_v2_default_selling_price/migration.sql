-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Perfume" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT,
    "gender" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "costPrice" INTEGER NOT NULL DEFAULT 2500,
    "defaultSellingPrice" INTEGER NOT NULL DEFAULT 3500,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT INTO "new_Perfume" ("code", "costPrice", "createdAt", "gender", "id", "name", "quantity") SELECT "code", "costPrice", "createdAt", "gender", "id", "name", "quantity" FROM "Perfume";
DROP TABLE "Perfume";
ALTER TABLE "new_Perfume" RENAME TO "Perfume";
CREATE UNIQUE INDEX "Perfume_code_key" ON "Perfume"("code");
CREATE INDEX "Perfume_gender_idx" ON "Perfume"("gender");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
