import { NextResponse } from "next/server";
import {
  destroyAdminSession,
  destroyStaffSession,
  destroyStudentSession,
  getStaffSession,
  getStudentSession,
  getUnifiedAdminSession,
} from "@/lib/auth";
import {
  listActiveSessions,
  parseDeviceInfo,
  revokeAllUserSessions,
  revokeSingleSession,
  type ActiveSessionDTO,
  type SessionActorType,
} from "@/lib/sessionDevices";

export const dynamic = "force-dynamic";

async function resolveCurrentUser(request: Request): Promise<{
  userId: string;
  actorType: SessionActorType;
  sid?: string;
} | null> {
  const admin = await getUnifiedAdminSession(request);
  if (admin) {
    return {
      userId: admin.id,
      actorType: "ADMIN",
      sid: admin.sid,
    };
  }

  const student = await getStudentSession(request);
  if (student) {
    return {
      userId: student.studentId,
      actorType: "STUDENT",
      sid: student.sid,
    };
  }

  const staff = await getStaffSession(request);
  if (staff) {
    return {
      userId: staff.staffId,
      actorType: "STAFF",
      sid: staff.sid,
    };
  }

  return null;
}

async function clearCurrentCookie(actorType: SessionActorType) {
  if (actorType === "ADMIN") await destroyAdminSession();
  else if (actorType === "STUDENT") await destroyStudentSession();
  else await destroyStaffSession();
}

/**
 * GET /api/auth/sessions
 * Returns all active logged-in devices for the current authenticated user.
 */
export async function GET(request: Request) {
  try {
    const current = await resolveCurrentUser(request);
    if (!current) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    let sessions: ActiveSessionDTO[] = [];
    try {
      sessions = await listActiveSessions(current.userId, current.actorType, current.sid);
    } catch {
      // Fallback when UserSession migration hasn't been applied yet
      const info = parseDeviceInfo(request);
      sessions = [
        {
          id: current.sid || "current",
          deviceName: info.deviceName,
          platform: info.platform,
          ipAddress: info.ipAddress,
          createdAt: new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
          isCurrent: true,
        },
      ];
    }

    // Always include current device if user holds a legacy JWT created before sid tracking
    if (sessions.length === 0) {
      const info = parseDeviceInfo(request);
      sessions = [
        {
          id: current.sid || "current",
          deviceName: info.deviceName,
          platform: info.platform,
          ipAddress: info.ipAddress,
          createdAt: new Date().toISOString(),
          lastActiveAt: new Date().toISOString(),
          isCurrent: true,
        },
      ];
    }

    return NextResponse.json({
      success: true,
      sessions,
      totalActive: sessions.length,
    });
  } catch (error) {
    console.error("GET /api/auth/sessions error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load active devices." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/auth/sessions
 *   - No ?id query param: logs out from ALL active devices (revokes every UserSession).
 *   - With ?id=<sessionId>: revokes a single specific device session.
 */
export async function DELETE(request: Request) {
  try {
    const current = await resolveCurrentUser(request);
    if (!current) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const url = new URL(request.url);
    const targetId = url.searchParams.get("id")?.trim();

    if (targetId) {
      if (targetId === "current") {
        await clearCurrentCookie(current.actorType);
        return NextResponse.json({
          success: true,
          revokedCount: 1,
          loggedOutCurrent: true,
          message: "Signed out of this device.",
        });
      }

      let revokedCount = 0;
      try {
        revokedCount = await revokeSingleSession(targetId, current.userId, current.actorType);
      } catch {
        revokedCount = 0;
      }

      const loggedOutCurrent = Boolean(current.sid && current.sid === targetId);
      if (loggedOutCurrent) {
        await clearCurrentCookie(current.actorType);
      }

      return NextResponse.json({
        success: true,
        revokedCount,
        loggedOutCurrent,
        message: loggedOutCurrent
          ? "Signed out of this device."
          : "Device session revoked.",
      });
    }

    // Revoke ALL active sessions for this user
    let revokedCount = 0;
    try {
      revokedCount = await revokeAllUserSessions(current.userId, current.actorType);
    } catch {
      revokedCount = 0;
    }

    await clearCurrentCookie(current.actorType);

    return NextResponse.json({
      success: true,
      revokedCount,
      loggedOutCurrent: true,
      message: "Signed out from all devices.",
    });
  } catch (error) {
    console.error("DELETE /api/auth/sessions error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to log out devices." },
      { status: 500 }
    );
  }
}
