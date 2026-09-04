import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const PROJECT_ROOT_FOLDER = "college-portal"; // Change this to your project name

export async function uploadToCloudinary(
  fileBuffer: Buffer,
  subFolder: string, // e.g., "profiles" or "staff"
  publicId?: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    const folderPath = `${PROJECT_ROOT_FOLDER}/${subFolder}`;

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: folderPath,
        public_id: publicId,
        resource_type: "auto",
      },
      (error, result) => {
        if (error) return reject(error);
        if (result) resolve(result.secure_url);
        else reject(new Error("Cloudinary upload failed with no response."));
      }
    );

    uploadStream.end(fileBuffer);
  });
}