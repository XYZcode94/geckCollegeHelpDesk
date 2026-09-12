import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { DEPARTMENTS } from "@/data/departments";
import * as bcrypt from "bcrypt";

export async function GET() {
  try {
    const client: any = prisma;

    if (client.staff) {
      let facultyCount = await client.staff.count();

      // Automatically seed from static DEPARTMENTS data if empty
      if (facultyCount === 0) {
        const defaultPassword = await bcrypt.hash("Gec@2026", 10);
        let counter = 1001;

        for (const deptKey of Object.keys(DEPARTMENTS)) {
          const deptData = DEPARTMENTS[deptKey];
          
          let dbDept = await client.department.findFirst({
            where: { OR: [{ code: deptData.code }, { slug: deptKey }] }
          });

          if (!dbDept) {
            dbDept = await client.department.create({
              data: {
                name: deptData.name,
                code: deptData.code,
                slug: deptKey,
                establishedYear: deptData.establishedYear || 2019,
                intakeCapacity: deptData.intakeCapacity || 60,
              }
            });
          }

          if (Array.isArray(deptData.faculty)) {
            for (const f of deptData.faculty) {
              const email = f.email || `${f.name.toLowerCase().replace(/[^a-z]/g, "")}@geckishanganj.ac.in`;
              const employeeId = `EMP-${counter++}`;

              await client.staff.create({
                data: {
                  fullName: f.name,
                  email: email,
                  employeeId: employeeId,
                  designation: f.role || "Assistant Professor",
                  role: "FACULTY",
                  status: "ACTIVE",
                  department: deptData.name,
                  primaryDepartmentId: dbDept.id,
                  passwordHash: defaultPassword,
                },
              }).catch(() => {}); // Ignore duplicate email / employeeId collisions
            }
          }
        }
      }

      const faculty = await client.staff.findMany({
        include: { primaryDepartment: true },
        orderBy: { fullName: "asc" },
      });

      // Fetch all departments for the frontend filter dropdown
      const departments = client.department ? await client.department.findMany({
        orderBy: { name: "asc" },
      }) : [];

      return NextResponse.json({ success: true, faculty, departments });
    }

    return NextResponse.json({ success: true, faculty: [], departments: [] });
  } catch (error: any) {
    console.error("Failed to fetch/sync faculty list:", error);
    return NextResponse.json({ success: false, faculty: [], departments: [], error: error.message }, { status: 500 });
  }
}