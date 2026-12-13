import { v2 as cloudinary } from "cloudinary";
import { env } from "./env.js";

const isCloudinaryConfigured = Boolean(
  env.CLOUDINARY_CLOUD_NAME && env.CLOUDINARY_API_KEY && env.CLOUDINARY_API_SECRET,
);

if (isCloudinaryConfigured) {
  cloudinary.config({
    cloud_name: env.CLOUDINARY_CLOUD_NAME,
    api_key: env.CLOUDINARY_API_KEY,
    api_secret: env.CLOUDINARY_API_SECRET,
  });
}

export async function uploadBufferToCloudinary(buffer, folder) {
  if (!isCloudinaryConfigured) {
    // Fallback data URL when Cloudinary credentials are not yet configured
    const base64 = buffer.toString("base64");
    return {
      url: `data:image/png;base64,${base64}`,
      publicId: `local_${Date.now()}`,
    };
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `throwback-fitness/${folder}`, resource_type: "image" },
      (error, result) => {
        if (error) return reject(error);
        resolve({ url: result.secure_url, publicId: result.public_id });
      },
    );
    stream.end(buffer);
  });
}
