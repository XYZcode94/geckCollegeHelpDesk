import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

// Configure Cloudinary credentials from environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_MIMES = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const PROJECT_ROOT_FOLDER = "college-portal"; // Your project name root folder in Cloudinary

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const rawFolder = (formData.get("folder") as string) || "avatars";

    if (!file) {
      return NextResponse.json(
        { success: false, message: "No file was uploaded." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIMES.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: "Invalid image format." },
        { status: 400 }
      );
    }

    // Sanitize subfolder name
    const subFolder = rawFolder.replace(/[^a-zA-Z0-9_-]/g, "");
    const cloudFolderPath = `${PROJECT_ROOT_FOLDER}/${subFolder}`;

    // Convert file to buffer stream for Cloudinary
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Upload using Cloudinary upload stream
    const secureUrl = await new Promise<string>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: cloudFolderPath,
          resource_type: "auto",
        },
        (error, result) => {
          if (error) return reject(error);
          if (result) resolve(result.secure_url);
          else reject(new Error("Cloudinary upload failed with no response."));
        }
      );

      uploadStream.end(buffer);
    });

    return NextResponse.json({
      success: true,
      url: secureUrl,
      fileUrl: secureUrl,
      fileType: file.type,
      sizeKB: Math.round(file.size / 1024),
    });
  } catch (error: any) {
    console.error("Cloudinary Upload error:", error);
    return NextResponse.json(
      { success: false, message: error.message || "Failed to upload file to cloud." },
      { status: 500 }
    );
  }
}