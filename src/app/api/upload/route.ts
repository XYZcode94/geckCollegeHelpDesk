import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getAuthorizedStaff } from "@/lib/authorization";
import { getStudentSession } from "@/lib/auth";
import { getDirectoryActor } from "@/lib/faculty-authorization";
import { optimizeUploadedMedia } from "@/lib/mediaOptimizer";
import { enforceRateLimit, getClientIp, rateLimitResponse } from "@/lib/rateLimit";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

const ALLOWED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/jpg",
];

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const MAX_FACULTY_AVATAR_BYTES = 5 * 1024 * 1024;
const MAX_REGISTRATION_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_REGISTRATION_DOC_MIMES = [
  ...ALLOWED_IMAGE_MIMES,
  "application/pdf",
];
const PROJECT_ROOT_FOLDER = "college-portal";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = typeof formData.get("folder") === "string" ? String(formData.get("folder")) : "avatars";

    // Normalize BEFORE checking authorization so crafted values like "gallery/"
    // cannot bypass per-folder permission gates.
    const uploadFolder = rawFolder.toLowerCase().replace(/[^a-z0-9_-]/g, "") || "avatars";

    if (uploadFolder === "academic-repository") {
      const auth = await getAuthorizedStaff();
      if (!auth || !["WEBMASTER", "ADMIN", "SUPER_ADMIN"].includes(auth.session.role)) {
        return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
      }
    } else if (uploadFolder === "timetables") {
      const auth = await getAuthorizedStaff();
      if (!auth?.permissions.includes("timetable.manage")) {
        return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
      }
      if (file && file.type !== "application/pdf") {
        return NextResponse.json(
          { success: false, message: "Timetables must be uploaded as PDF files." },
          { status: 400 }
        );
      }
    } else if (uploadFolder === "academic-calendar") {
      const auth = await getAuthorizedStaff();
      if (!auth?.permissions.includes("academic-calendar.manage")) {
        return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
      }
      if (file && (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf"))) {
        return NextResponse.json(
          { success: false, message: "Academic calendar documents must be uploaded as PDF files." },
          { status: 400 }
        );
      }
    } else if (uploadFolder === "sports-rosters") {
      const auth = await getAuthorizedStaff();
      if (!auth?.permissions.includes("sports-society.manage")) {
        return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
      }
      if (file && (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf"))) {
        return NextResponse.json(
          { success: false, message: "House rosters must be uploaded as PDF files." },
          { status: 400 }
        );
      }
    } else if (uploadFolder === "gallery") {
      const auth = await getAuthorizedStaff();
      if (!auth?.permissions.includes("gallery.manage")) {
        return NextResponse.json({ success: false, message: "Unauthorized." }, { status: 403 });
      }
      if (file && !file.type.startsWith("image/")) {
        return NextResponse.json(
          { success: false, message: "Gallery covers must be uploaded as image files." },
          { status: 400 }
        );
      }
    } else if (uploadFolder === "grievances") {
      const [staffAuth, studentSession] = await Promise.all([
        getAuthorizedStaff(),
        getStudentSession(request),
      ]);
      if (!staffAuth && !studentSession) {
        return NextResponse.json({ success: false, message: "Authentication required." }, { status: 401 });
      }
    } else if (uploadFolder === "faculty-avatars") {
      const actor = await getDirectoryActor(request);
      if (!actor) {
        return NextResponse.json(
          { success: false, message: "Administrative or Webmaster authorization required." },
          { status: 403 }
        );
      }
      if (file && !ALLOWED_IMAGE_MIMES.includes(file.type)) {
        return NextResponse.json(
          { success: false, message: "Faculty photos must be JPEG, PNG, or WebP images." },
          { status: 400 }
        );
      }
      if (file && file.size > MAX_FACULTY_AVATAR_BYTES) {
        return NextResponse.json(
          { success: false, message: "Faculty photo exceeds the 5MB size limit." },
          { status: 400 }
        );
      }
    } else if (uploadFolder === "registration-photos") {
      const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(request));
      if (!ipLimit.success) {
        return rateLimitResponse(ipLimit, "Too many upload attempts. Please try again shortly.");
      }
      if (file && !ALLOWED_IMAGE_MIMES.includes(file.type)) {
        return NextResponse.json(
          { success: false, message: "Profile photo must be a JPEG, PNG, or WebP image." },
          { status: 400 }
        );
      }
      if (file && file.size > MAX_REGISTRATION_UPLOAD_BYTES) {
        return NextResponse.json(
          { success: false, message: "Profile photo exceeds the 5MB size limit." },
          { status: 400 }
        );
      }
    } else if (uploadFolder === "registration-docs") {
      const ipLimit = await enforceRateLimit("otpVerifyIp", getClientIp(request));
      if (!ipLimit.success) {
        return rateLimitResponse(ipLimit, "Too many upload attempts. Please try again shortly.");
      }
      if (file && !ALLOWED_REGISTRATION_DOC_MIMES.includes(file.type)) {
        return NextResponse.json(
          { success: false, message: "Registration documents must be JPEG, PNG, WebP, or PDF files." },
          { status: 400 }
        );
      }
      if (file && file.size > MAX_REGISTRATION_UPLOAD_BYTES) {
        return NextResponse.json(
          { success: false, message: "Document exceeds the 5MB size limit." },
          { status: 400 }
        );
      }
    } else if (uploadFolder === "avatars") {
      const [staffAuth, studentSession] = await Promise.all([
        getAuthorizedStaff(),
        getStudentSession(request),
      ]);
      if (!staffAuth && !studentSession) {
        return NextResponse.json({ success: false, message: "Authentication required." }, { status: 401 });
      }
      if (file && !file.type.startsWith("image/")) {
        return NextResponse.json(
          { success: false, message: "Avatar uploads must be image files." },
          { status: 400 }
        );
      }
    } else {
      const auth = await getAuthorizedStaff();
      if (!auth) {
        return NextResponse.json({ success: false, message: "Authentication required." }, { status: 401 });
      }
    }

    if (!file) {
      return NextResponse.json({ success: false, message: "No file was uploaded." }, { status: 400 });
    }

    if (!ALLOWED_MIMES.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: `Unsupported format: ${file.type}` },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, message: "File exceeds 10MB limit." },
        { status: 400 }
      );
    }

    const cloudFolderPath = `${PROJECT_ROOT_FOLDER}/${uploadFolder}`;

    const bytes = await file.arrayBuffer();
    const rawBuffer = Buffer.from(bytes);

    // Centralized backend optimization (images -> sharp resize+WebP, PDFs -> pdf-lib object streams)
    const optimized = await optimizeUploadedMedia(
      rawBuffer,
      file.type,
      uploadFolder,
      file.name
    );
    const buffer = optimized.buffer;

    const isImage = optimized.mimeType.startsWith("image/");
    const isDoc =
      optimized.mimeType === "application/pdf" ||
      optimized.mimeType === "application/msword" ||
      optimized.mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      optimized.mimeType === "text/plain";

    const resourceType: "raw" | "image" = isDoc ? "raw" : "image";
    const extension = optimized.extension || (isDoc ? "pdf" : "jpg");
    const safeBaseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");

    // For raw files, explicitly preserve the filename with extension
    const publicId = isDoc
      ? `${cloudFolderPath}/${Date.now()}_${safeBaseName}.${extension}`
      : `${cloudFolderPath}/${Date.now()}_${safeBaseName}`;

    const uploadResult = await new Promise<{ secure_url: string }>((resolve, reject) => {
      const options: Record<string, unknown> = {
        resource_type: resourceType,
        public_id: publicId,
      };

      if (isImage) {
        options.quality = "auto";
        options.fetch_format = "auto";
      }

      const uploadStream = cloudinary.uploader.upload_stream(options, (err, res) => {
        if (err) return reject(err);
        if (res) resolve(res);
        else reject(new Error("Upload failed without response."));
      });

      uploadStream.end(buffer);
    });

    return NextResponse.json({
      success: true,
      url: uploadResult.secure_url,
      fileUrl: uploadResult.secure_url,
      fileType: extension.toUpperCase(),
      sizeKB: Math.round(optimized.optimizedBytes / 1024),
      originalSizeKB: Math.round(optimized.originalBytes / 1024),
      savedPercent: optimized.savedPercent,
      optimized: optimized.optimized,
    });
  } catch (error) {
    console.error("Cloudinary upload failed:", error);
    return NextResponse.json(
      { success: false, message: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}
