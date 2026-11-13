import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { getAuthorizedStaff } from "@/lib/authorization";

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

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const PROJECT_ROOT_FOLDER = "college-portal";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = (formData.get("folder") as string) || "avatars";

    const uploadFolder = rawFolder.trim().toLowerCase();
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

    const subFolder = rawFolder.replace(/[^a-zA-Z0-9_-]/g, "");
    const cloudFolderPath = `${PROJECT_ROOT_FOLDER}/${subFolder}`;

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const isImage = file.type.startsWith("image/");
    const isDoc =
      file.type === "application/pdf" ||
      file.type === "application/msword" ||
      file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      file.type === "text/plain";

    const resourceType: "raw" | "image" = isDoc ? "raw" : "image";
    const extension = file.name.split(".").pop() || (isDoc ? "pdf" : "jpg");
    const safeBaseName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, "_");
    
    // For raw files, explicitly preserve the filename with extension
    const publicId = isDoc
      ? `${cloudFolderPath}/${Date.now()}_${safeBaseName}.${extension}`
      : `${cloudFolderPath}/${Date.now()}_${safeBaseName}`;

    const uploadResult = await new Promise<any>((resolve, reject) => {
      const options: Record<string, any> = {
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
      sizeKB: Math.round(file.size / 1024),
    });
  } catch (error: any) {
    console.error("Cloudinary upload failed:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Upload failed." },
      { status: 500 }
    );
  }
}