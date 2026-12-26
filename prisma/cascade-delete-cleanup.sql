-- Ensure deleting a Student cascades to their GrievanceTickets (and GrievanceHistory)
-- and clean up any orphaned rows from previously deleted users.

ALTER TABLE "GrievanceTicket"
    DROP CONSTRAINT IF EXISTS "GrievanceTicket_studentId_fkey";

ALTER TABLE "GrievanceTicket"
    ADD CONSTRAINT "GrievanceTicket_studentId_fkey"
    FOREIGN KEY ("studentId") REFERENCES "Student"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

-- Clean up previously orphaned tickets & auth rows
DELETE FROM "GrievanceTicket"
    WHERE "studentId" IS NOT NULL
      AND "studentId" NOT IN (SELECT "id" FROM "Student");

DELETE FROM "GrievanceTicket"
    WHERE "studentId" IS NULL;

DELETE FROM "UserSession"
    WHERE "actorType" = 'STUDENT'
      AND "userId" NOT IN (SELECT "id" FROM "Student");

DELETE FROM "UserSession"
    WHERE "actorType" = 'STAFF'
      AND "userId" NOT IN (SELECT "id" FROM "Staff");

DELETE FROM "EmailChangeRequest"
    WHERE "studentId" NOT IN (SELECT "id" FROM "Student");
