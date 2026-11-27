import "dotenv/config";
import { v2 as cloudinary } from "cloudinary";

const configuration = {
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
};

export const isCloudinaryConfigured = Boolean(
  configuration.cloud_name && configuration.api_key && configuration.api_secret,
);

export const ensureCloudinaryConfigured = () => {
  if (!isCloudinaryConfigured) {
    throw new Error(
      "Cloudinary credentials are missing from server environment",
    );
  }

  cloudinary.config(configuration);
};

export default cloudinary;
