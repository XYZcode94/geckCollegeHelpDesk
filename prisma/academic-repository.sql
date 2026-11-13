-- CreateEnum
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'AcademicDocumentCategory') THEN
        CREATE TYPE "AcademicDocumentCategory" AS ENUM ('SYLLABUS', 'PYQ', 'MIDSEM');
    END IF;
END
$$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "AcademicDocument" (
    "id" TEXT NOT NULL,
    "sourceKey" TEXT,
    "departmentId" TEXT NOT NULL,
    "category" "AcademicDocumentCategory" NOT NULL,
    "courseCode" TEXT,
    "title" TEXT NOT NULL,
    "admissionBatch" TEXT,
    "examYear" INTEGER,
    "academicYear" TEXT,
    "examType" TEXT,
    "fileUrl" TEXT,
    "fileName" TEXT,
    "fileType" TEXT,
    "fileSizeBytes" INTEGER,
    "fileSizeDisplay" TEXT,
    "legacyYear" INTEGER,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isPublished" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AcademicDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "AcademicDocumentSemester" (
    "documentId" TEXT NOT NULL,
    "semester" INTEGER NOT NULL,

    CONSTRAINT "AcademicDocumentSemester_pkey" PRIMARY KEY ("documentId","semester")
);

-- CreateIndex
CREATE UNIQUE INDEX IF NOT EXISTS "AcademicDocument_sourceKey_key" ON "AcademicDocument"("sourceKey");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AcademicDocument_category_isPublished_idx" ON "AcademicDocument"("category", "isPublished");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AcademicDocument_departmentId_category_isPublished_idx" ON "AcademicDocument"("departmentId", "category", "isPublished");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AcademicDocument_examYear_idx" ON "AcademicDocument"("examYear");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AcademicDocument_admissionBatch_idx" ON "AcademicDocument"("admissionBatch");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AcademicDocument_academicYear_idx" ON "AcademicDocument"("academicYear");

-- CreateIndex
CREATE INDEX IF NOT EXISTS "AcademicDocumentSemester_semester_idx" ON "AcademicDocumentSemester"("semester");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'AcademicDocument_departmentId_fkey'
          AND conrelid = '"AcademicDocument"'::regclass
    ) THEN
        ALTER TABLE "AcademicDocument"
        ADD CONSTRAINT "AcademicDocument_departmentId_fkey"
        FOREIGN KEY ("departmentId") REFERENCES "Department"("id")
        ON DELETE RESTRICT ON UPDATE CASCADE;
    END IF;
END
$$;

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conname = 'AcademicDocumentSemester_documentId_fkey'
          AND conrelid = '"AcademicDocumentSemester"'::regclass
    ) THEN
        ALTER TABLE "AcademicDocumentSemester"
        ADD CONSTRAINT "AcademicDocumentSemester_documentId_fkey"
        FOREIGN KEY ("documentId") REFERENCES "AcademicDocument"("id")
        ON DELETE CASCADE ON UPDATE CASCADE;
    END IF;
END
$$;
