import { NextResponse } from "next/server";

type DatabaseResource = "academic calendar" | "timetable" | "sports society";

const MIGRATIONS: Record<DatabaseResource, string> = {
  "academic calendar": "npm run migrate:academic-calendar",
  timetable: "npm run migrate:timetable",
  "sports society": "npm run migrate:sports-society",
};

function getPrismaCode(error: unknown) {
  if (
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof error.code === "string"
  ) {
    return error.code;
  }
  return null;
}

export function databaseErrorResponse(error: unknown, resource: DatabaseResource) {
  const code = getPrismaCode(error);

  if (code === "P2021" || code === "P2022") {
    return NextResponse.json(
      {
        success: false,
        message: `The ${resource} database schema is not initialized. Apply its migration with ${MIGRATIONS[resource]}.`,
      },
      { status: 503 }
    );
  }

  if (code && /^P10(00|01|02|17|24)$/.test(code)) {
    return NextResponse.json(
      {
        success: false,
        message: `The database is temporarily unavailable for the ${resource}. Please try again shortly.`,
      },
      { status: 503 }
    );
  }

  return NextResponse.json(
    { success: false, message: `Unable to load the ${resource}. Please try again later.` },
    { status: 500 }
  );
}
